import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebase.config';
import { IoMdCheckmarkCircle, IoMdCloseCircle } from "react-icons/io";
import { createPortal } from 'react-dom';

const CategoryDetailAdmin = () => {
    const { catId } = useParams();
    const navigate = useNavigate();

    const [allCategories, setAllCategories] = useState([]);
    const [category, setCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);

    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        type: '',
        subcatName: '',
        productId: null
    });

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => {
            setToast({ show: false, message: '', type: 'success' });
        }, 2000);
    };

    const [editName, setEditName] = useState('');
    const [editDesc, setEditDesc] = useState('');
    const [editImg, setEditImg] = useState('');
    const [saveLoading, setSaveLoading] = useState(false);

    const [isAddingSub, setIsAddingSub] = useState(false);
    const [newSubName, setNewSubName] = useState('');
    const [newSubDesc, setNewSubDesc] = useState('');
    const [newSubImg, setNewSubImg] = useState('');
    const [subLoading, setSubLoading] = useState(false);

    const [editingSubName, setEditingSubName] = useState(null);
    const [editSubNameInput, setEditSubNameInput] = useState('');
    const [editSubDescInput, setEditSubDescInput] = useState('');
    const [editSubImgInput, setEditSubImgInput] = useState('');
    const [subEditLoading, setSubEditLoading] = useState(false);

    const [editingProductId, setEditingProductId] = useState(null);
    const [editProdName, setEditProdName] = useState('');
    const [editProdPrice, setEditProdPrice] = useState('');
    const [editProdImg, setEditProdImg] = useState('');
    const [prodEditLoading, setProdEditLoading] = useState(false);

    const fetchCategoryData = async () => {
        try {
            const newsRef = doc(db, "siteData", "news");
            const newsSnap = await getDoc(newsRef);
            if (newsSnap.exists()) {
                const cats = newsSnap.data().categories || [];
                setAllCategories(cats);
                const targetCat = cats.find(c => String(c.id) === String(catId));

                if (targetCat) {
                    setCategory(targetCat);
                    setEditName(targetCat.name || '');
                    setEditDesc(targetCat.desc || '');
                    setEditImg(Array.isArray(targetCat.img) ? targetCat.img[0] : targetCat.img || '');
                }
            }
        } catch (error) {
            console.error("An error occurred:", error);
            showToast("Failed to fetch data", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategoryData();
    }, [catId]);

    const handleSave = async () => {
        if (!editName.trim() || !editDesc.trim() || !editImg.trim()) {
            showToast("Please fill in all fields!", "error");
            return;
        }

        setSaveLoading(true);
        try {
            const newsRef = doc(db, "siteData", "news");

            const updatedCategories = allCategories.map(cat => {
                if (String(cat.id) === String(catId)) {
                    return {
                        ...cat,
                        name: editName,
                        desc: editDesc,
                        img: Array.isArray(cat.img) ? [editImg] : editImg
                    };
                }
                return cat;
            });

            await updateDoc(newsRef, { categories: updatedCategories });

            setCategory(prev => ({
                ...prev,
                name: editName,
                desc: editDesc,
                img: Array.isArray(prev.img) ? [editImg] : editImg
            }));

            setIsEditing(false);
            showToast("Category successfully updated!", "success");
        } catch (error) {
            console.error("Error updating category:", error);
            showToast("An error occurred, please try again!", "error");
        } finally {
            setSaveLoading(false);
        }
    };

    const handleAddSubcategory = async (e) => {
        e.preventDefault();

        if (!newSubName.trim() || !newSubDesc.trim() || !newSubImg.trim()) {
            showToast("Please fill in all subcategory fields!", "error");
            return;
        }

        setSubLoading(true);
        try {
            const newsRef = doc(db, "siteData", "news");

            const newSubObj = {
                name: newSubName.trim(),
                desc: newSubDesc.trim(),
                img: newSubImg.trim(),
                items: []
            };

            let nameExists = false;
            const updatedCategories = allCategories.map(cat => {
                if (String(cat.id) === String(catId)) {
                    const existingSubs = cat.subcategories || [];

                    if (existingSubs.some(sub => sub.name.toLowerCase() === newSubName.toLowerCase())) {
                        nameExists = true;
                        return cat;
                    }

                    return {
                        ...cat,
                        subcategories: [...existingSubs, newSubObj]
                    };
                }
                return cat;
            });

            if (nameExists) {
                showToast("This subcategory name already exists!", "error");
                setSubLoading(false);
                return;
            }

            await updateDoc(newsRef, { categories: updatedCategories });

            setNewSubName('');
            setNewSubDesc('');
            setNewSubImg('');
            setIsAddingSub(false);

            showToast("New subcategory successfully added!", "success");
            fetchCategoryData();
        } catch (error) {
            console.error("Error adding subcategory:", error);
            showToast("An error occurred, please try again!", "error");
        } finally {
            setSubLoading(false);
        }
    };

    const handleUpdateSubcategory = async (oldSubName) => {
        if (!editSubNameInput.trim() || !editSubDescInput.trim() || !editSubImgInput.trim()) {
            showToast("Please fill in all fields!", "error");
            return;
        }

        setSubEditLoading(true);
        try {
            const newsRef = doc(db, "siteData", "news");

            const updatedCategories = allCategories.map(cat => {
                if (String(cat.id) === String(catId)) {
                    return {
                        ...cat,
                        subcategories: cat.subcategories.map(sub => {
                            if (sub.name === oldSubName) {
                                return {
                                    ...sub,
                                    name: editSubNameInput.trim(),
                                    desc: editSubDescInput.trim(),
                                    img: editSubImgInput.trim()
                                };
                            }
                            return sub;
                        })
                    };
                }
                return cat;
            });

            await updateDoc(newsRef, { categories: updatedCategories });

            setEditingSubName(null);
            showToast("Subcategory successfully updated!", "success");
            fetchCategoryData();
        } catch (error) {
            console.error("Error updating subcategory:", error);
            showToast("An error occurred during updating!", "error");
        } finally {
            setSubEditLoading(false);
        }
    };

    const handleUpdateProduct = async (subcatName, productId) => {
        if (!editProdName.trim() || !editProdPrice.toString().trim() || !editProdImg.trim()) {
            showToast("Please fill in all product fields!", "error");
            return;
        }

        setProdEditLoading(true);
        try {
            const newsRef = doc(db, "siteData", "news");
            const detailsRef = doc(db, "siteData", "itemDetails");

            const updatedCategories = allCategories.map(cat => {
                if (String(cat.id) === String(catId)) {
                    return {
                        ...cat,
                        subcategories: cat.subcategories.map(sub => {
                            if (sub.name === subcatName) {
                                return {
                                    ...sub,
                                    items: sub.items.map(item => {
                                        if (item.id === productId) {
                                            return {
                                                ...item,
                                                name: editProdName.trim(),
                                                price: Number(editProdPrice),
                                                img: editProdImg.trim()
                                            };
                                        }
                                        return item;
                                    })
                                };
                            }
                            return sub;
                        })
                    };
                }
                return cat;
            });

            await updateDoc(newsRef, { categories: updatedCategories });

            const detailsSnap = await getDoc(detailsRef);
            if (detailsSnap.exists()) {
                const detailsList = detailsSnap.data().list || [];
                const updatedDetailsList = detailsList.map(detail => {
                    if (detail.id === productId) {
                        return {
                            ...detail,
                            name: editProdName.trim(),
                            price: Number(editProdPrice),
                            img: editProdImg.trim()
                        };
                    }
                    return detail;
                });
                await updateDoc(detailsRef, { list: updatedDetailsList });
            }

            setEditingProductId(null);
            showToast("Product synchronized successfully!", "success");
            fetchCategoryData();
        } catch (error) {
            console.error("Error updating product:", error);
            showToast("Product could not be updated!", "error");
        } finally {
            setProdEditLoading(false);
        }
    };

    const handleDeleteProduct = async (subcatName, productId) => {
        try {
            const newsRef = doc(db, "siteData", "news");
            const detailsRef = doc(db, "siteData", "itemDetails");

            const updatedCategories = allCategories.map(cat => {
                if (String(cat.id) === String(catId)) {
                    return {
                        ...cat,
                        subcategories: cat.subcategories.map(sub => {
                            if (sub.name === subcatName) {
                                return { ...sub, items: sub.items.filter(item => item.id !== productId) };
                            }
                            return sub;
                        })
                    };
                }
                return cat;
            });

            await updateDoc(newsRef, { categories: updatedCategories });

            const detailsSnap = await getDoc(detailsRef);
            if (detailsSnap.exists()) {
                const detailsList = detailsSnap.data().list || [];
                const updatedDetailsList = detailsList.filter(detail => detail.id !== productId);
                await updateDoc(detailsRef, { list: updatedDetailsList });
            }

            showToast("Product removed successfully!", "success");
            fetchCategoryData();
        } catch (error) {
            console.error("Error deleting product:", error);
            showToast("Error deleting product", "error");
        } finally {
            setDeleteModal({ isOpen: false, type: '', subcatName: '', productId: null });
        }
    };

    const handleDeleteSubcategory = async (subcatName) => {
        try {
            const newsRef = doc(db, "siteData", "news");
            const updatedCategories = allCategories.map(cat => {
                if (String(cat.id) === String(catId)) {
                    return {
                        ...cat,
                        subcategories: cat.subcategories.filter(sub => sub.name !== subcatName)
                    };
                }
                return cat;
            });

            await updateDoc(newsRef, { categories: updatedCategories });
            showToast("Subcategory deleted successfully!", "success");
            fetchCategoryData();
        } catch (error) {
            console.error("Subcategory deletion error:", error);
            showToast("Error deleting subcategory", "error");
        } finally {
            setDeleteModal({ isOpen: false, type: '', subcatName: '', productId: null });
        }
    };

    if (loading) return <div className="p-6 text-center font-bold text-purple-600 animate-pulse">Loading data...</div>;
    if (!category) return <div className="p-6 text-center text-red-500 font-bold">Category not found!</div>;

    return (
        <div className="space-y-6 md:p-4 relative">

            {toast.show && createPortal(
                <div className={`fixed bottom-6 right-6 z-[99999] flex items-center gap-2.5 p-4 rounded-2xl shadow-2xl border backdrop-blur-md min-w-[280px] animate-in fade-in slide-in-from-bottom-4 duration-300 ${toast.type === 'error'
                    ? 'bg-rose-50/95 border-rose-200 text-rose-800'
                    : 'bg-emerald-50/95 border-emerald-200 text-emerald-800'
                    }`}>
                    {toast.type === 'error' ? (
                        <IoMdCloseCircle className="h-5 w-5 text-rose-600 shrink-0" />
                    ) : (
                        <IoMdCheckmarkCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                    )}
                    <span className="text-xs font-black tracking-tight">{toast.message}</span>
                </div>,
                document.body
            )}

            {deleteModal.isOpen && createPortal(
                <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white p-6 rounded-[28px] shadow-2xl border border-slate-100 max-w-sm w-full space-y-4 text-center animate-in zoom-in-95 duration-200">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600 border border-rose-100">
                            ⚠️
                        </div>
                        <div className="space-y-1.5">
                            <h3 className="text-base font-black text-slate-800 tracking-tight">Are you absolutely sure?</h3>
                            <p className="text-xs text-slate-500 font-medium leading-relaxed px-2">
                                This action cannot be undone. This {deleteModal.type === 'product' ? 'product' : 'subcategory'} will be permanently removed from the database.
                            </p>
                        </div>
                        <div className="flex gap-2.5 pt-2">
                            <button
                                type="button"
                                onClick={() => setDeleteModal({ isOpen: false, type: '', subcatName: '', productId: null })}
                                className="w-full bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 px-4 py-2.5 rounded-full text-xs font-bold active:scale-95 transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    if (deleteModal.type === 'product') {
                                        handleDeleteProduct(deleteModal.subcatName, deleteModal.productId);
                                    } else {
                                        handleDeleteSubcategory(deleteModal.subcatName);
                                    }
                                }}
                                className="w-full bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white px-4 py-2.5 rounded-full text-xs font-black shadow-md shadow-rose-100 active:scale-95 transition-all"
                            >
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            <div className="flex justify-between items-center">
                <button
                    onClick={() => navigate('/admin')}
                    className="text-xs font-black text-slate-600 hover:text-slate-900 bg-white/60 backdrop-blur-md border border-white px-5 py-2.5 rounded-full shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                    ← Back to Dashboard
                </button>
            </div>

            <div className="bg-[#f5e9fd] backdrop-blur-xl p-6 rounded-[35px] border border-white/80 shadow-xl shadow-purple-100/30 grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden transition-all duration-500">
                <div className="md:col-span-1 flex flex-col gap-3">
                    <img
                        src={isEditing ? editImg : (Array.isArray(category.img) ? category.img[0] : category.img)}
                        alt={category.name}
                        className="w-full h-44 object-cover rounded-[24px] border border-white/60 shadow-inner"
                    />
                    {isEditing && (
                        <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                            <label className="text-[10px] font-black text-purple-600 uppercase tracking-wider ml-2">Image URL:</label>
                            <input
                                type="text"
                                value={editImg}
                                onChange={(e) => setEditImg(e.target.value)}
                                className="w-full text-xs p-2.5 bg-white/80 border border-purple-200 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium"
                                placeholder="Paste image link here..."
                            />
                        </div>
                    )}
                </div>

                <div className="md:col-span-2 flex flex-col justify-between">
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-100/70 border border-emerald-200/30 px-3 py-1 rounded-full shadow-inner">
                                Main Category Details 🎈
                            </span>

                            {!isEditing ? (
                                <button
                                    onClick={() => {
                                        setEditName(category.name);
                                        setEditDesc(category.desc);
                                        setEditImg(Array.isArray(category.img) ? category.img[0] : category.img);
                                        setIsEditing(true);
                                    }}
                                    className="bg-white/80 hover:bg-white text-slate-700 border border-slate-200 px-4 py-1.5 rounded-full text-xs font-bold shadow-sm active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                                >
                                    ⚙️ Edit
                                </button>
                            ) : (
                                <div className="flex gap-2 animate-in fade-in zoom-in-95 duration-200">
                                    <button
                                        onClick={() => setIsEditing(false)}
                                        className="bg-rose-50 hover:bg-rose-100 text-rose-600 px-3 py-1.5 rounded-full text-xs font-bold active:scale-95 transition-all cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-4 py-1.5 rounded-full text-xs font-black shadow-md shadow-emerald-200 active:scale-95 transition-all min-w-[100px] flex items-center justify-center cursor-pointer"
                                    >
                                        {saveLoading ? (
                                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                        ) : (
                                            "Save Changes"
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>

                        {isEditing ? (
                            <div className="space-y-3 pt-2 animate-in fade-in slide-in-from-top-1 duration-200">
                                <div>
                                    <label className="text-[10px] font-black text-purple-600 uppercase tracking-wider ml-2">Category Name:</label>
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        className="w-full text-base font-bold p-3 bg-white/90 border border-purple-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-400 capitalize"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-purple-600 uppercase tracking-wider ml-2">Description:</label>
                                    <textarea
                                        value={editDesc}
                                        onChange={(e) => setEditDesc(e.target.value)}
                                        rows="3"
                                        className="w-full text-sm p-3 bg-white/90 border border-purple-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium resize-none"
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="animate-in fade-in duration-300">
                                <h2 className="text-2xl font-black text-slate-800 capitalize mt-2 tracking-tight">
                                    {category.name}
                                </h2>
                                <p className="text-sm text-slate-600 mt-2.5 bg-white/40 border border-white/80 p-4 rounded-[22px] shadow-inner font-medium leading-relaxed">
                                    {category.desc}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="text-[10px] font-bold text-slate-400 tracking-wider mt-4 bg-slate-100/50 px-2.5 py-1 rounded-full w-max border border-slate-200/30">
                        ID: {category.id}
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-3 bg-white/40 backdrop-blur-md p-4 rounded-[24px] border border-white/60 shadow-sm">
                <button
                    onClick={() => navigate('/admin/add-product', { state: { defaultCategory: category.name } })}
                    className="bg-emerald-700 text-white px-5 py-3 rounded-full text-xs font-extrabold hover:bg-emerald-600 shadow-md shadow-emerald-100 active:scale-95 transition-all cursor-pointer"
                >
                    ➕ Add Product to this Category
                </button>
                <button
                    onClick={() => setIsAddingSub(!isAddingSub)}
                    className="bg-white border border-purple-200 text-purple-700 px-5 py-3 rounded-full text-xs font-extrabold hover:bg-purple-50 shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                    {isAddingSub ? "❌ Close Form" : "📂 Add New Subcategory"}
                </button>
            </div>

            {isAddingSub && (
                <form
                    onSubmit={handleAddSubcategory}
                    className="bg-gradient-to-br from-purple-50/50 to-pink-50/30 backdrop-blur-xl p-6 rounded-[30px] border border-purple-100 shadow-lg space-y-4 animate-in fade-in slide-in-from-top-4 duration-300"
                >
                    <h4 className="text-sm font-black text-purple-800 tracking-tight ml-1">🔮 New Subcategory Details</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] font-black text-purple-600 uppercase tracking-wider ml-2">Subcategory Name:</label>
                            <input
                                type="text"
                                value={newSubName}
                                onChange={(e) => setNewSubName(e.target.value)}
                                placeholder="E.g., Shower Gels"
                                className="w-full text-xs p-3 bg-white/90 border border-purple-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-purple-600 uppercase tracking-wider ml-2">Image URL:</label>
                            <input
                                type="text"
                                value={newSubImg}
                                onChange={(e) => setNewSubImg(e.target.value)}
                                placeholder="https://images.unsplash.com/..."
                                className="w-full text-xs p-3 bg-white/90 border border-purple-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-purple-600 uppercase tracking-wider ml-2">Description:</label>
                        <textarea
                            value={newSubDesc}
                            onChange={(e) => setNewSubDesc(e.target.value)}
                            placeholder="Brief description about this subcategory..."
                            rows="2"
                            className="w-full text-xs p-3 bg-white/90 border border-purple-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium resize-none"
                        />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                        <button
                            type="button"
                            onClick={() => setIsAddingSub(false)}
                            className="bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 px-4 py-2 rounded-full text-xs font-bold active:scale-95 transition-all cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-2 rounded-full text-xs font-black shadow-md shadow-purple-200 active:scale-95 transition-all min-w-[120px] flex items-center justify-center cursor-pointer"
                        >
                            {subLoading ? (
                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                            ) : (
                                "Add Subcategory"
                            )}
                        </button>
                    </div>
                </form>
            )}

            <div className="space-y-6">
                <h3 className="text-base font-black text-slate-800 tracking-tight ml-2">📂 Subcategories ({category.subcategories?.length || 0})</h3>

                {category.subcategories?.map((sub, index) => (
                    <div key={index} className="bg-white/50 backdrop-blur-lg rounded-[30px] border border-white/80 shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl">

                        <div className="bg-gradient-to-r from-purple-50/70 to-pink-50/40 p-4 border-b border-purple-100/50">
                            {editingSubName === sub.name ? (
                                <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        <div>
                                            <label className="text-[9px] font-black text-purple-600 uppercase tracking-wider ml-1">Subcategory Name:</label>
                                            <input
                                                type="text"
                                                value={editSubNameInput}
                                                onChange={(e) => setEditSubNameInput(e.target.value)}
                                                className="w-full text-xs p-2 bg-white border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 font-bold"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-black text-purple-600 uppercase tracking-wider ml-1">Image URL:</label>
                                            <input
                                                type="text"
                                                value={editSubImgInput}
                                                onChange={(e) => setEditSubImgInput(e.target.value)}
                                                className="w-full text-xs p-2 bg-white border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-black text-purple-600 uppercase tracking-wider ml-1">Description:</label>
                                            <input
                                                type="text"
                                                value={editSubDescInput}
                                                onChange={(e) => setEditSubDescInput(e.target.value)}
                                                className="w-full text-xs p-2 bg-white border border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-400 font-medium"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <button
                                            onClick={() => setEditingSubName(null)}
                                            className="bg-white text-slate-500 border border-slate-200 text-[11px] font-bold px-3 py-1.5 rounded-full cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={() => handleUpdateSubcategory(sub.name)}
                                            className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white text-[11px] font-black px-4 py-1.5 rounded-full shadow-md shadow-emerald-100 flex items-center justify-center min-w-[90px] cursor-pointer"
                                        >
                                            {subEditLoading ? (
                                                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                            ) : (
                                                "Save"
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex justify-between items-center flex-wrap gap-4 animate-in fade-in duration-200">
                                    <div className="flex items-center gap-3">
                                        <img src={sub.img} alt={sub.name} className="w-12 h-12 object-cover rounded-full border border-white bg-white shadow-sm" />
                                        <div>
                                            <h4 className="font-black text-slate-800 text-base capitalize">{sub.name}</h4>
                                            <p className="text-xs text-slate-500 font-medium line-clamp-1">{sub.desc}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => {
                                                setEditingSubName(sub.name);
                                                setEditSubNameInput(sub.name);
                                                setEditSubDescInput(sub.desc || '');
                                                setEditSubImgInput(sub.img || '');
                                            }}
                                            className="bg-white border border-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-full transition shadow-sm active:scale-95 cursor-pointer"
                                        >
                                            ✏️ Edit
                                        </button>
                                        <button
                                            onClick={() => setDeleteModal({ isOpen: true, type: 'subcategory', subcatName: sub.name, productId: null })}
                                            className="bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold px-3 py-1.5 rounded-full transition active:scale-95 cursor-pointer"
                                        >
                                            🗑️ Delete
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-4">
                            <div className="overflow-x-auto rounded-[20px] border border-slate-100 bg-white/60">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-slate-400 text-[10px] font-black tracking-wider border-b bg-slate-50/50 uppercase">
                                            <th className="p-3 pl-5">Image</th>
                                            <th className="p-3">Product Name</th>
                                            <th className="p-3">ID</th>
                                            <th className="p-3">Price</th>
                                            <th className="p-3 pr-5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-xs divide-y divide-slate-100 font-medium text-slate-700">
                                        {sub.items && sub.items.length > 0 ? (
                                            sub.items.map((item) => (
                                                editingProductId === item.id ? (
                                                    <tr key={item.id} className="bg-purple-50/40 animate-in fade-in zoom-in-95 duration-150">
                                                        <td className="p-3 pl-5">
                                                            <div className="flex flex-col gap-1">
                                                                <img src={editProdImg || item.img} alt="Preview" className="w-10 h-10 object-cover rounded-xl border" />
                                                                <input
                                                                    type="text"
                                                                    value={editProdImg}
                                                                    onChange={(e) => setEditProdImg(e.target.value)}
                                                                    placeholder="Image URL"
                                                                    className="text-[10px] p-1 bg-white border border-purple-200 rounded-md w-24 focus:outline-none"
                                                                />
                                                            </div>
                                                        </td>
                                                        <td className="p-3">
                                                            <input
                                                                type="text"
                                                                value={editProdName}
                                                                onChange={(e) => setEditProdName(e.target.value)}
                                                                className="text-xs p-2 bg-white border border-purple-200 rounded-xl font-bold text-slate-800 w-full focus:outline-none focus:ring-2 focus:ring-purple-400"
                                                            />
                                                        </td>
                                                        <td className="p-3 text-slate-400 text-[11px] font-mono">{item.id}</td>
                                                        <td className="p-3">
                                                            <div className="flex items-center gap-1">
                                                                <span className="text-xs font-bold text-slate-500">€</span>
                                                                <input
                                                                    type="number"
                                                                    value={editProdPrice}
                                                                    onChange={(e) => setEditProdPrice(e.target.value)}
                                                                    className="text-xs p-2 bg-white border border-purple-200 rounded-xl font-black text-slate-900 w-20 focus:outline-none focus:ring-2 focus:ring-purple-400"
                                                                />
                                                            </div>
                                                        </td>
                                                        <td className="p-3 pr-5 text-right space-x-1.5">
                                                            <button
                                                                onClick={() => setEditingProductId(null)}
                                                                className="bg-white border border-slate-200 text-slate-500 px-3 py-1.5 rounded-full text-[11px] font-bold shadow-sm cursor-pointer"
                                                            >
                                                                Cancel
                                                            </button>
                                                            <button
                                                                onClick={() => handleUpdateProduct(sub.name, item.id)}
                                                                className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-4 py-1.5 rounded-full text-[11px] font-black shadow-md shadow-emerald-100 min-w-[70px] inline-flex items-center justify-center cursor-pointer"
                                                            >
                                                                {prodEditLoading ? (
                                                                    <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                                                                ) : (
                                                                    "Save"
                                                                )}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    <tr key={item.id} className="hover:bg-white/80 transition-colors animate-in fade-in duration-200">
                                                        <td className="p-3 pl-5">
                                                            <img src={item.img} alt={item.name} className="w-10 h-10 object-cover rounded-xl border border-slate-100 shadow-sm" />
                                                        </td>
                                                        <td className="p-3 font-bold text-slate-800 capitalize">{item.name}</td>
                                                        <td className="p-3 text-slate-400 text-[11px] font-mono">{item.id}</td>
                                                        <td className="p-3 font-black text-slate-900">€{item.price}</td>
                                                        <td className="p-3 pr-5 text-right space-x-1.5">
                                                            <button
                                                                onClick={() => {
                                                                    setEditingProductId(item.id);
                                                                    setEditProdName(item.name);
                                                                    setEditProdPrice(item.price);
                                                                    setEditProdImg(item.img || '');
                                                                }}
                                                                className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-full text-[11px] font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
                                                            >
                                                                ✏️ Edit
                                                            </button>
                                                            <button
                                                                onClick={() => setDeleteModal({ isOpen: true, type: 'product', subcatName: sub.name, productId: item.id })}
                                                                className="bg-rose-50 hover:bg-rose-100 text-rose-600 px-3 py-1.5 rounded-full text-[11px] font-bold active:scale-95 transition-all cursor-pointer"
                                                            >
                                                                🗑️ Delete
                                                            </button>
                                                        </td>
                                                    </tr>
                                                )
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="p-6 text-center text-slate-400 text-xs italic bg-white/30">No products have been added to this subcategory yet. 🌸</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                    </div>
                ))}
            </div>
        </div>
    );
};

export default CategoryDetailAdmin;