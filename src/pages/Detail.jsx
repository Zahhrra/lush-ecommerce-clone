import React, { useEffect, useRef, useState } from 'react';
import { useOutletContext, useParams, useNavigate } from 'react-router';
import QuantitySelector from '../components/QuantitySelector';
import { LiaShoppingBagSolid } from 'react-icons/lia';
import { useDispatch, useSelector } from 'react-redux';
import { addToBasket } from '../store/basket.slice';
import { useToast } from '../components/ToastContext';
import Card from '../components/Card';

const Detail = () => {
    const { news, itemDetails } = useOutletContext();
    const { id } = useParams();
    const navigate = useNavigate();
    const detailsArray = Array.isArray(itemDetails) ? itemDetails : (itemDetails?.list || []);

    const item = detailsArray.find((p) => String(p.id) === String(id));

    const product = (news?.categories || [])
        .flatMap(cat => cat.subcategories || [])
        .flatMap(subcat => subcat.items || [])
        .find(item => String(item.id) === String(id));

    let relatedItems = [];
    if (news?.categories) {
        for (const cat of news.categories) {
            for (const subcat of cat.subcategories || []) {
                const items = subcat.items || [];
                if (items.some(i => String(i.id) === String(id))) {
                    relatedItems = items;
                    break;
                }
            }
            if (relatedItems.length > 0) break;
        }
    }

    const recommendedProducts = relatedItems
        .filter(rec => String(rec.id) !== String(id))
        .slice(0, 4);

    if (!news || !itemDetails) {
        return <div className="p-6 text-center text-gray-500">Məlumatlar Firebase-dən yüklənir...</div>;
    }

    if (!item || !product) {
        return (
            <div className="p-6 text-center text-red-500">
                <p className="font-bold text-xl">Məhsul tapılmadı!</p>
                <p className="text-sm text-gray-500 mt-2">ID: {id} üçün əsas məlumat və ya detal bazada yoxdur.</p>
            </div>
        );
    }

    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { showToast } = useToast();

    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedSize, setSelectedSize] = useState(null);
    const [qty, setQty] = useState(1);

    const [showIngredients, setShowIngredients] = useState(true);
    const [showExplore, setShowExplore] = useState(true);

    const sliderRef = useRef(null);
    const isDragging = useRef(false);
    const startX = useRef(0);
    const scrollLeft = useRef(0);

    const onMouseDown = (e) => {
        isDragging.current = true;
        startX.current = e.pageX - sliderRef.current.offsetLeft;
        scrollLeft.current = sliderRef.current.scrollLeft;
    };

    const onMouseLeave = () => {
        isDragging.current = false;
    };

    const onMouseUp = () => {
        isDragging.current = false;
    };

    const onMouseMove = (e) => {
        if (!isDragging.current) return;
        e.preventDefault();
        const x = e.pageX - sliderRef.current.offsetLeft;
        const walk = (x - startX.current) * 1;
        sliderRef.current.scrollLeft = scrollLeft.current - walk;
    };
    const onTouchStart = (e) => {
        isDragging.current = true;
        startX.current = e.touches[0].pageX - sliderRef.current.offsetLeft;
        scrollLeft.current = sliderRef.current.scrollLeft;
    };

    const onTouchEnd = () => {
        isDragging.current = false;
    };

    const onTouchMove = (e) => {
        if (!isDragging.current) return;
        const x = e.touches[0].pageX - sliderRef.current.offsetLeft;
        const walk = (x - startX.current) * 1;
        sliderRef.current.scrollLeft = scrollLeft.current - walk;
    };

    if (!itemDetails) {
        return <div className="p-6">Yüklənir...</div>;
    }

    useEffect(() => {
        if (item?.sizes?.length) {
            setSelectedSize(item.sizes[0]);
        }
        window.scrollTo(0, 0);
    }, [item, id]);

    const handleAddToBag = () => {
        if (!selectedSize) return;

        const productData = {
            id: item.id,
            name: product.name,
            price: selectedSize.price,
            size: selectedSize.size,
            img: product.img,
            quantity: qty,
            availableSizes: item?.sizes || [],
            userUid: user?.uid,
        };

        dispatch(addToBasket(productData));
        showToast(productData);
    };

    if (!item) {
        return <div className="p-6 text-red-500">Məhsul tapılmadı.</div>;
    }

    return (
        <div className="md:px-18 p-5 mt-35 md:mt-40 overflow-hidden">
            <div className='md:flex justify-between'>
                <div className='flex gap-6'>

                    <div className="hidden md:flex flex-col gap-3">
                        {item?.img?.map((src, i) => (
                            <img
                                key={i}
                                src={src}
                                alt=""
                                onClick={() => {
                                    setCurrentIndex(i);
                                    const targetSlide = document.getElementById(`slide-${i}`);
                                    if (targetSlide) {
                                        targetSlide.scrollIntoView({
                                            behavior: 'smooth',
                                            block: 'nearest',
                                            inline: 'start'
                                        });
                                    }
                                }}
                                className={`w-30 h-20 rounded-full object-cover cursor-pointer`}
                            />
                        ))}
                    </div>

                    <div className="">
                        <div className="w-full md:w-[750px] overflow-hidden relative">
                            <div
                                ref={sliderRef}
                                className="flex md:gap-5 gap-3 overflow-x-scroll scrollbar-hide cursor-grab"
                                onMouseDown={onMouseDown}
                                onMouseLeave={onMouseLeave}
                                onMouseUp={onMouseUp}
                                onMouseMove={onMouseMove}
                                onTouchStart={onTouchStart}
                                onTouchEnd={onTouchEnd}
                                onTouchMove={onTouchMove}
                                style={{ scrollSnapType: "x mandatory" }}
                            >
                                {item?.img?.map((src, i) => (
                                    <img
                                        key={i}
                                        id={`slide-${i}`}
                                        src={src}
                                        alt=""
                                        className="md:w-[360px] md:h-[600px] h-[550px] object-cover flex-shrink-0 scroll-snap-align-start"
                                    />
                                ))}
                            </div>
                        </div>

                    </div>
                </div>

                <div className='md:ml-5 py-5 flex flex-col justify-between relative'>

                    <div className='flex items-center'>
                        <div className='flex flex-col gap-3 w-full'>
                            <h2 className='text-3xl w-2/3 md:w-2/3' style={{ fontFamily: "'Permanent Marker', cursive" }}>{product.name}</h2>
                            <p className='uppercase mb-3'>{product.filters?.types[0]}</p>
                            <p>{product.description}</p>
                        </div>
                        <div className='bg-white p-1 md:p-0 rounded-full absolute right-0 -top-3'>
                            <img className='w-24 sm:w-30 md:w-40' src={product.img} alt={product.name} />
                        </div>
                    </div>
                    <div className='flex flex-col gap-3'>
                        <span className='text-[#757575] uppercase py-5'>Select size</span>
                        <div className="flex flex-wrap gap-3">

                            {item.sizes?.map((s, i) => (
                                <button
                                    key={i}
                                    onClick={() => setSelectedSize(s)}
                                    className={`px-4 py-1 rounded-full border cursor-pointer ${selectedSize?.size === s.size
                                        ? "bg-black text-white"
                                        : "bg-white text-black"
                                        }`}
                                >
                                    {s.size}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className='py-10 md:py-0'>
                        <div className="w-full">
                            <QuantitySelector value={qty} setValue={setQty} min={1} max={10} />
                        </div>
                    </div>
                    <div className="bg-black text-white rounded-full p-4 flex font-bold cursor-pointer transition-transform active:scale-95" onClick={handleAddToBag}>
                        <button className="flex items-center gap-3 mx-auto cursor-pointer">
                            <LiaShoppingBagSolid size={24} />
                            <span className="">Add to bag  -</span>
                            <span>₤{(selectedSize?.price * qty).toFixed(2)}</span>
                        </button>
                    </div>
                </div>
            </div>
            <div className='border-b border-[#8F8F8F]'>
                <div className="flex flex-col gap-4 mt-10 text-[16px] py-5">
                    <div>
                        <p className='font-bold'>How to use:</p>
                        <p>{item.howToUse}</p>
                    </div>
                    <div>
                        <p className='font-bold'>What's in it for you?</p>
                        <p>{item.whatsInItForYou}</p>
                    </div>
                    <div>
                        <p className='font-bold'>Leaving the world lusher:</p>
                        <p>{item.leavingTheWorldLusher}</p>
                    </div>
                </div>
            </div>
            {/* 1 */}
            <div className='my-2 py-3 border-b border-[#8F8F8F]'>
                <div className="w-full md:w-[700px] overflow-hidden relative">
                    <div className="flex justify-between items-center">
                        <p className="text-[30px] py-5 font-bold">Ingredients</p>
                        <button
                            onClick={() => setShowIngredients(!showIngredients)}
                            className="text-3xl font-bold px-3 cursor-pointer"
                        >
                            {showIngredients ? "−" : "+"}
                        </button>
                    </div>
                    {showIngredients && (
                        <div
                            ref={sliderRef}
                            className="flex gap-8 px-1 h-full overflow-x-scroll custom-scroll pb-4"
                            onMouseDown={onMouseDown}
                            onMouseLeave={onMouseLeave}
                            onMouseUp={onMouseUp}
                            onMouseMove={onMouseMove}
                            onTouchStart={onTouchStart}
                            onTouchEnd={onTouchEnd}
                            onTouchMove={onTouchMove}
                            style={{ scrollSnapType: "x mandatory" }}
                        >
                            {item.ingredients?.map((ing, i) => (
                                <div
                                    key={i}
                                    className="bg-white rounded-lg cursor-pointer border border-[#8f8f8f] shadow-sm hover:shadow-lg transition-shadow overflow-hidden flex-shrink-0 scroll-snap-align-start w-[270px] flex flex-col"
                                >
                                    {/* Şəkil */}
                                    <div className='w-full h-[300px] flex items-center'>
                                        <img
                                            src={ing.img}
                                            alt={ing.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    <div className="flex flex-col flex-1 bg-[#EDEBED]">
                                        <div className="flex-1 p-4 flex flex-col justify-center">
                                            <h3 className="text-2xl font-bold text-gray-900">{ing.name}</h3>
                                        </div>

                                        <div className="p-5 flex justify-center">
                                            <button className="w-full px-1 py-3 rounded-full text-black border border-black font-semibold cursor-pointer hover:bg-black hover:text-white transition-colors">
                                                Read more
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
            {/* 2 */}
            <div>
                <div className="flex justify-between items-center">
                    <p className="text-[30px] py-5 font-bold">Explore</p>
                    <button
                        onClick={() => setShowExplore(!showExplore)}
                        className="text-3xl font-bold px-3 cursor-pointer"
                    >
                        {showExplore ? "−" : "+"}
                    </button>
                </div>
                {showExplore && (
                    <div className='p-8 bg-[#F4F2F4] w-full md:w-[60vw] rounded-2xl'>
                        <div className='flex gap-3 py-3'>
                            <img src="/assets/fight-animal-testing.svg" alt="animal" className='w-6' />
                            <p className='uppercase font-bold'>Fighting animal testing</p>
                        </div>
                        <p>We have been fighting against animal testing since before we opened our first shop, and the fight continues today. We test products on humans and promote, fund and use human biology relevant testing methods entirely animal and animal-product free</p>
                    </div>
                )}
            </div>

            {/* 🌟 3 - TÖVSİYƏ OLUNAN MƏHSULLAR BÖLMƏSİ */}
            {recommendedProducts.length > 0 && (
                <div className="mt-16 pt-10 border-t border-[#8F8F8F]">
                    <h3 className="text-[30px] font-bold mb-4">You may also like</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 pt-16"> {/* Kartların yuxarıdan dizaynının sıxışmaması üçün pt-16 əlavə etdim */}
                        {recommendedProducts.map((rec) => (
                            <Card
                                key={rec.id}
                                item={rec}
                                itemDetails={detailsArray}
                            />
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
}

export default Detail;