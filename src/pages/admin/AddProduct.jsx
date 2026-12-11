import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebase.config';

const AddProduct = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [dbCategories, setDbCategories] = useState([]);

    const [formData, setFormData] = useState({
        id: '',
        name: '',
        mainImg: '',
        price: '',
        categoryName: '',
        subcategoryName: '',
        description: '',
        howToUse: 'Run the bath and drop in this product, enjoy and relax.',
        whatsInItForYou: '- Rich and velvety aroma...\n- Comforting touch...',
        leavingTheWorldLusher: 'This product needs no packaging and no introduction.',
        productType: '',
        productMood: '',
        productScent: '',
        productBenefit: '',
        productColor: ''
    });

    const [sizes, setSizes] = useState([{ size: '100ml', price: '' }]);
    const [detailImages, setDetailImages] = useState(['']);
    const [ingredients, setIngredients] = useState([{ name: '', img: '' }]);

    // 🔄 KATEQORİYALARI YÜKLƏMƏK
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const newsRef = doc(db, "siteData", "news");
                const newsSnap = await getDoc(newsRef);

                if (!newsSnap.exists()) return;

                const categoriesData = newsSnap.data().categories || [];
                setDbCategories(categoriesData);

                if (categoriesData.length > 0) {
                    const firstCat = categoriesData[0];
                    const firstSub = firstCat.subcategories?.[0];
                    setFormData(prev => ({
                        ...prev,
                        categoryName: firstCat.name,
                        subcategoryName: firstSub ? firstSub.name : ''
                    }));
                }
            } catch (error) {
                console.error("Error fetching categories:", error);
            }
        };
        fetchCategories();
    }, []);

    // 🎛️ INPUT HANDLING (IMMUTABLE YANAŞMA)
    const handleCategoryChange = (e) => {
        const selectedCatName = e.target.value;
        const targetCat = dbCategories.find(cat => cat.name === selectedCatName);
        const nextSubcatName = targetCat?.subcategories?.[0]?.name || '';
        setFormData(prev => ({ ...prev, categoryName: selectedCatName, subcategoryName: nextSubcatName }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleDynamicChange = (index, field, value, state, setState) => {
        setState(state.map((item, i) => i === index ? { ...item, [field]: value } : item));
    };

    // 📏 ÖLÇÜ FUNKSİYALARI
    const addSizeField = () => setSizes([...sizes, { size: '', price: '' }]);
    const removeSizeField = (index) => {
        if (sizes.length > 1) setSizes(sizes.filter((_, i) => i !== index));
    };

    // 📸 DETAL ŞƏKİLLƏRİ HANDLER
    const handleImageChange = (index, value) => {
        setDetailImages(detailImages.map((img, i) => i === index ? value : img));
    };

    // 🚀 FORM SUBMIT
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const productId = formData.id.trim() || String(Date.now());
        const validIngredients = ingredients.filter(ing => ing.name.trim() !== '');
        const ingNamesForFilters = validIngredients.map(ing => ing.name.trim());
        const validDetailImages = detailImages.filter(img => img.trim() !== '');
        const finalDetailImages = validDetailImages.length > 0 ? validDetailImages : [formData.mainImg];

        // 📦 DATA STRUKTURLARININ HAZIRLANMASI
        const newProduct = {
            id: productId,
            name: formData.name.trim(),
            img: formData.mainImg.trim(),
            description: formData.description.trim(),
            price: Number(formData.price),
            availability: "Online delivery",
            filters: {
                attributes: ["Limited Edition"],
                types: [formData.productType.trim()],
                mood: [formData.productMood.trim()],
                scent: [formData.productScent.trim()],
                benefit: [formData.productBenefit.trim()],
                keyIngredients: ingNamesForFilters.slice(0, 2),
                color: [formData.productColor.trim()]
            }
        };

        const newProductDetails = {
            id: productId,
            sizes: sizes.map(s => ({ size: s.size.trim(), price: Number(s.price) })),
            ingredients: validIngredients,
            howToUse: formData.howToUse.trim(),
            whatsInItForYou: formData.whatsInItForYou.trim(),
            leavingTheWorldLusher: formData.leavingTheWorldLusher.trim(),
            img: finalDetailImages
        };

        try {
            const newsRef = doc(db, "siteData", "news");
            const detailsRef = doc(db, "siteData", "itemDetails");

            const detailsSnap = await getDoc(detailsRef);
            if (detailsSnap.exists()) {
                const existingDetails = detailsSnap.data().list || [];
                await updateDoc(detailsRef, {
                    list: [...existingDetails, newProductDetails]
                });
            }

            const newsSnap = await getDoc(newsRef);
            if (!newsSnap.exists()) throw new Error("Data don't finded!");

            const newsData = newsSnap.data();
            let categoryFound = false;
            let subcategoryFound = false;

            const updatedCategories = (newsData.categories || []).map(cat => {
                if (cat.name.trim().toLowerCase() !== formData.categoryName.trim().toLowerCase()) return cat;
                categoryFound = true;

                const updatedSubcategories = (cat.subcategories || []).map(sub => {
                    if (sub.name.trim().toLowerCase() !== formData.subcategoryName.trim().toLowerCase()) return sub;
                    subcategoryFound = true;

                    return {
                        ...sub,
                        items: [...(sub.items || []), newProduct]
                    };
                });

                return { ...cat, subcategories: updatedSubcategories };
            });

            if (!categoryFound || !subcategoryFound) {
                console.error("Category or subcategory structure not found in the database!");
                setLoading(false);
                return;
            }

            await updateDoc(newsRef, { categories: updatedCategories });
            navigate('/admin');

        } catch (error) {
            console.error("Firebase error:", error);
        } finally {
            setLoading(false);
        }
    };

    const currentSubcategories = dbCategories.find(cat => cat.name === formData.categoryName)?.subcategories || [];

    return (
        <div className="max-w-4xl mx-auto p-8 bg-[#e9d3fd] backdrop-blur-md shadow-lg rounded-3xl border border-gray-100 mt-6 mb-12">
            <h2 className="text-3xl font-black text-slate-900 mb-8 border-b pb-4 tracking-tight">➕ Add Product</h2>

            <form onSubmit={handleSubmit} className="space-y-8">

                {/* 1. TƏMƏL MƏLUMATLAR */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Product ID</label>
                        <input type="text" name="id" value={formData.id} onChange={handleInputChange} placeholder="e.g., 155" className="w-full border-gray-200 border p-3 rounded-xl outline-none transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 bg-slate-50/50" required />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Product Name</label>
                        <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="e.g., Mooncake" className="w-full border-gray-200 border p-3 rounded-xl outline-none transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 bg-slate-50/50" required />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Main Price (€)</label>
                        <input type="number" step="0.01" name="price" value={formData.price} onChange={handleInputChange} placeholder="13.99" className="w-full border-gray-200 border p-3 rounded-xl outline-none transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 bg-slate-50/50" required />
                    </div>
                </div>

                {/* 2. ŞƏKİL VƏ CANLI PREVIEW */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="md:col-span-3">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Main Product Image (URL)</label>
                        <input type="text" name="mainImg" value={formData.mainImg} onChange={handleInputChange} placeholder="https://..." className="w-full border-gray-200 border p-3 rounded-xl outline-none transition focus:border-slate-900 focus:ring-1 focus:ring-slate-900 bg-slate-50/50" required />
                    </div>
                    <div className="h-14 w-14 rounded-xl border bg-slate-50 flex items-center justify-center overflow-hidden mx-auto shadow-inner">
                        {formData.mainImg ? <img src={formData.mainImg} alt="Preview" className="h-full w-full object-cover" onError={(e) => e.target.style.display = 'none'} /> : <span className="text-[10px] text-gray-400">No Img</span>}
                    </div>
                </div>

                {/* 3. SLAYDER ŞƏKİLLƏRİ */}
                <div className="p-5 rounded-2xl bg-slate-50/40 space-y-4">
                    <div className="flex justify-between items-center pb-2">
                        <span className="text-sm font-bold text-slate-800">📸 Detail Slider Images</span>
                        <button type="button" onClick={() => setDetailImages([...detailImages, ''])} className="text-xs bg-slate-900 text-white px-3 py-2 rounded-xl font-medium hover:bg-slate-800 transition cursor-pointer">
                            + Image URL Add
                        </button>
                    </div>
                    {detailImages.map((imgUrl, index) => (
                        <div key={index} className="flex gap-3 items-center">
                            <input type="text" placeholder={`Image URL ${index + 1}`} value={imgUrl} onChange={(e) => handleImageChange(index, e.target.value)} className="flex-grow border-gray-200 border p-2.5 rounded-xl bg-white text-sm outline-none transition focus:border-slate-900" required />
                            <div className="h-10 w-10 rounded-lg border bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                                {imgUrl ? <img src={imgUrl} alt="slider-preview" className="h-full w-full object-cover" /> : <span className="text-[9px] text-gray-400">Empty</span>}
                            </div>
                            {detailImages.length > 1 && (
                                <button type="button" onClick={() => setDetailImages(detailImages.filter((_, i) => i !== index))} className="text-red-500 hover:text-red-700 p-2 text-lg">✕</button>
                            )}
                        </div>
                    ))}
                </div>

                {/* 4. KATEQORİYALAR */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Main Category</label>
                        <select name="categoryName" value={formData.categoryName} onChange={handleCategoryChange} className="w-full border-gray-200 border p-3 rounded-xl bg-slate-50/50 outline-none focus:border-slate-900">
                            {dbCategories.map((cat, idx) => <option key={idx} value={cat.name}>{cat.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Subcategory</label>
                        <select name="subcategoryName" value={formData.subcategoryName} onChange={handleInputChange} className="w-full border-gray-200 border p-3 rounded-xl bg-slate-50/50 outline-none focus:border-slate-900">
                            {currentSubcategories.map((sub, idx) => <option key={idx} value={sub.name}>{sub.name}</option>)}
                        </select>
                    </div>
                </div>

                {/* 5. LUSH EXCLUSIVE FILTERS (DYNAMIC INPUTS WITH DATALISTS) */}
                <div className="bg-slate-50/40 text-white p-6 rounded-2xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 shadow-sm">

                    {/* Type Input */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-800 mb-1.5">Type</label>
                        <input
                            type="text"
                            name="productType"
                            list="type-options"
                            value={formData.productType}
                            onChange={handleInputChange}
                            placeholder="Məs: Bath Bomb"
                            className="w-full border border-slate-800 p-2.5 rounded-xl bg-slate-200 text-sm outline-none text-slate-700 focus:border-emerald-500 placeholder:text-slate-600"
                            required
                        />
                        <datalist id="type-options">
                            <option value="Bath Bomb" />
                            <option value="Shower Gel" />
                            <option value="Bubble Bar" />
                            <option value="Lush Melt" />
                            <option value="Body Lotion" />
                        </datalist>
                    </div>

                    {/* Mood Input */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-800 mb-1.5">Mood</label>
                        <input
                            type="text"
                            name="productMood"
                            list="mood-options"
                            value={formData.productMood}
                            onChange={handleInputChange}
                            placeholder="Məs: Cheerful"
                            className="w-full border border-slate-800 p-2.5 rounded-xl bg-slate-200 text-sm outline-none text-slate-700 focus:border-emerald-500 placeholder:text-slate-600"
                            required
                        />
                        <datalist id="mood-options">
                            <option value="Cheerful" />
                            <option value="Relaxed" />
                            <option value="Energetic" />
                            <option value="Grounded" />
                        </datalist>
                    </div>

                    {/* Scent Input */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-800 mb-1.5">Scent</label>
                        <input
                            type="text"
                            name="productScent"
                            list="scent-options"
                            value={formData.productScent}
                            onChange={handleInputChange}
                            placeholder="Məs: Sweet"
                            className="w-full border border-slate-800 p-2.5 rounded-xl bg-slate-200 text-sm outline-none text-slate-700 focus:border-emerald-500 placeholder:text-slate-600"
                            required
                        />
                        <datalist id="scent-options">
                            <option value="Sweet" />
                            <option value="Fresh" />
                            <option value="Floral" />
                            <option value="Citrusy" />
                            <option value="Herbal" />
                        </datalist>
                    </div>

                    {/* Benefit Input */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-800 mb-1.5">Benefit</label>
                        <input
                            type="text"
                            name="productBenefit"
                            list="benefit-options"
                            value={formData.productBenefit}
                            onChange={handleInputChange}
                            placeholder="Məs: Relaxing"
                            className="w-full border border-slate-800 p-2.5 rounded-xl bg-slate-200 text-sm outline-none text-slate-700 focus:border-emerald-500 placeholder:text-slate-600"
                            required
                        />
                        <datalist id="benefit-options">
                            <option value="Relaxing" />
                            <option value="Softening" />
                            <option value="Hydrating" />
                            <option value="Refreshing" />
                        </datalist>
                    </div>

                    {/* Color Input */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-800 mb-1.5">Color</label>
                        <input
                            type="text"
                            name="productColor"
                            list="color-options"
                            value={formData.productColor}
                            onChange={handleInputChange}
                            placeholder="Məs: Pink"
                            className="w-full border border-slate-800 p-2.5 rounded-xl bg-slate-200 text-sm outline-none text-slate-700 focus:border-emerald-500 placeholder:text-slate-600"
                            required
                        />
                        <datalist id="color-options">
                            <option value="Pink" />
                            <option value="Golden" />
                            <option value="Yellow" />
                            <option value="Blue" />
                            <option value="Green" />
                            <option value="Purple" />
                        </datalist>
                    </div>

                </div>

                {/* 6. TƏSVİRLƏR HİSSƏSİ */}
                <div className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Description</label>
                        <input type="text" name="description" value={formData.description} onChange={handleInputChange} placeholder="Let nothing dim your sparkle" className="w-full border-gray-200 border p-3 rounded-xl outline-none transition focus:border-slate-900 bg-slate-50/50" required />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">How To Use</label>
                            <textarea name="howToUse" value={formData.howToUse} onChange={handleInputChange} rows="3" className="w-full border-gray-200 border p-3 rounded-xl outline-none bg-slate-50/50 text-sm"></textarea>
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">What's In It For You</label>
                            <textarea name="whatsInItForYou" value={formData.whatsInItForYou} onChange={handleInputChange} rows="3" className="w-full border-gray-200 border p-3 rounded-xl outline-none bg-slate-50/50 text-sm"></textarea>
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Leaving The World Lusher</label>
                            <textarea name="leavingTheWorldLusher" value={formData.leavingTheWorldLusher} onChange={handleInputChange} rows="3" className="w-full border-gray-200 border p-3 rounded-xl outline-none bg-slate-50/50 text-sm"></textarea>
                        </div>
                    </div>
                </div>

                {/* 7. İNQREDİYENTLƏR */}
                <div className="border p-5 rounded-2xl bg-emerald-50/20 border-emerald-100 space-y-4">
                    <div className="flex justify-between items-center border-b border-emerald-100 pb-2">
                        <span className="text-sm font-bold text-emerald-900">🌿 Ingredients (Name and Image)</span>
                        <button type="button" onClick={() => setIngredients([...ingredients, { name: '', img: '' }])} className="text-xs bg-slate-900 text-white px-3 py-2 rounded-xl font-medium hover:bg-emerald-700 transition cursor-pointer">
                            + Ingredient Add
                        </button>
                    </div>
                    {ingredients.map((ing, index) => (
                        <div key={index} className="flex flex-col sm:flex-row gap-3 items-center bg-white p-3 rounded-xl border border-gray-100 shadow-sm w-full">
                            <input type="text" placeholder="Ingredient Name (e.g., Sandalwood)" value={ing.name} onChange={(e) => handleDynamicChange(index, 'name', e.target.value, ingredients, setIngredients)} className="w-full sm:w-1/3 border-gray-200 border p-2 rounded-xl text-sm outline-none focus:border-emerald-700" required />
                            <input type="text" placeholder="Ingredient Image URL" value={ing.img} onChange={(e) => handleDynamicChange(index, 'img', e.target.value, ingredients, setIngredients)} className="flex-grow border-gray-200 border p-2 rounded-xl text-sm outline-none focus:border-emerald-700 w-full" required />

                            <div className="h-9 w-9 rounded-lg border bg-slate-50 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-inner">
                                {ing.img ? <img src={ing.img} alt="ing-preview" className="h-full w-full object-cover" /> : <span className="text-[8px] text-gray-400">No img</span>}
                            </div>

                            {ingredients.length > 1 && (
                                <button type="button" onClick={() => setIngredients(ingredients.filter((_, i) => i !== index))} className="text-red-500 hover:text-red-700 font-bold p-1">✕</button>
                            )}
                        </div>
                    ))}
                </div>

                {/* 8. ÖLÇÜLƏR VƏ QİYMƏTLƏR */}
                <div className="p-5 rounded-2xl bg-slate-50/40 space-y-4">
                    <div className="flex justify-between items-center pb-2">
                        <span className="text-sm font-bold text-slate-800">📏 Size and price</span>
                        <button type="button" onClick={addSizeField} className="text-xs bg-slate-900 text-white px-3 py-2 rounded-xl font-medium hover:bg-slate-800 transition cursor-pointer">
                            + Size Add
                        </button>
                    </div>
                    {sizes.map((s, index) => (
                        <div key={index} className="flex gap-4 items-center">
                            <input type="text" placeholder="Size (e.g., 100ml / 200g)" value={s.size} onChange={(e) => handleDynamicChange(index, 'size', e.target.value, sizes, setSizes)} className="flex-grow border-gray-200 border p-2.5 rounded-xl bg-white outline-none focus:border-slate-900 text-sm" required />
                            <input type="number" step="0.01" placeholder="Price" value={s.price} onChange={(e) => handleDynamicChange(index, 'price', e.target.value, sizes, setSizes)} className="w-32 border-gray-200 border p-2.5 rounded-xl bg-white outline-none focus:border-slate-900 text-sm" required />
                            {sizes.length > 1 && (
                                <button type="button" onClick={() => removeSizeField(index)} className="text-red-500 hover:text-red-700 text-lg p-1">✕</button>
                            )}
                        </div>
                    ))}
                </div>

                {/* SUBMIT BUTTON */}
                <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white p-4 rounded-xl font-bold hover:bg-slate-800 transition duration-300 disabled:bg-slate-300 flex items-center justify-center gap-2 shadow-md cursor-pointer">
                    {loading ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Adding...</span>
                        </>
                    ) : (
                        <span>
                            Add Product
                        </span>
                    )}
                </button>
            </form>
        </div>
    );
};

export default AddProduct;