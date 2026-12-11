import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router';
import Card from '../components/Card';
import { LuSearch } from 'react-icons/lu';
import { FaFaceSmile } from 'react-icons/fa6';
import { BsBag } from 'react-icons/bs';
import { useSelector } from 'react-redux';
import { IoIosArrowDown } from 'react-icons/io';
import { MdOutlineFilterVintage } from 'react-icons/md';
import FilterModal from '../components/FilterModal';

const Products = () => {
    const {
        news,
        itemDetails,
        searchTerm,
        filteredItems,
        searchModalOpen,
        setSearchModalOpen,
        setBasketOpen,
    } = useOutletContext();

    const { isLoggedIn } = useSelector(state => state.auth);

    const categories = news?.categories;

    const toSlug = (text) =>
        text.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]+/g, "");

    const { categorySlug, subcategorySlug } = useParams();
    const category = categories?.find(
        (cat) => toSlug(cat.name) === categorySlug
    );

    const subcategory = subcategorySlug
        ? category?.subcategories?.find(
            (sub) => toSlug(sub.name) === subcategorySlug
        )
        : null;

    const itemsToShow = subcategory
        ? subcategory.items
        : category?.subcategories?.flatMap((sub) => sub.items);

    const [isMobile, setIsMobile] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [columns, setColumns] = useState(2);
    const [showButton, setShowButton] = useState(false);
    const textRef = useRef(null);

    useEffect(() => {
        if (textRef.current && isMobile) {
            const lineHeight = parseInt(window.getComputedStyle(textRef.current).lineHeight, 10);
            const maxHeight = lineHeight * 3;

            if (textRef.current.scrollHeight > maxHeight) {
                setShowButton(true);
            }
        }
    }, [subcategory, category, isMobile]);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const markerRef = useRef(null);
    const [scrolledToCards, setScrolledToCards] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => setScrolledToCards(entry.boundingClientRect.top <= 0),
            { threshold: 0 }
        );
        if (markerRef.current) observer.observe(markerRef.current);
        return () => {
            if (markerRef.current) observer.unobserve(markerRef.current);
        };
    }, []);

    const filters = useMemo(() => {
        const allFilters = {};
        itemsToShow?.forEach((item) => {
            if (item.filters) {
                Object.entries(item.filters).forEach(([key, values]) => {
                    if (!allFilters[key]) allFilters[key] = new Set();

                    //  Əgər values massivdirsə forEach et, 
                    // əgər massiv deyilsə (sadəcə stringdirsə) birbaşa Set-ə əlavə et!
                    if (Array.isArray(values)) {
                        values.forEach((v) => allFilters[key].add(v));
                    } else if (values) {
                        allFilters[key].add(values);
                    }
                });
            }
        });
        Object.keys(allFilters).forEach((key) => {
            allFilters[key] = Array.from(allFilters[key]);
        });
        return allFilters;
    }, [itemsToShow]);

    const [activeFilters, setActiveFilters] = useState({});
    const [tempFilters, setTempFilters] = useState({});

    useEffect(() => {
        const saved = localStorage.getItem("activeFilters");
        if (saved) setActiveFilters(JSON.parse(saved));
    }, []);

    const [filterOpen, setFilterOpen] = useState(false);
    useEffect(() => {
        if (filterOpen) setTempFilters(activeFilters);
    }, [activeFilters, filterOpen]);

    const applyFilters = () => {
        setActiveFilters(tempFilters);
        localStorage.setItem("activeFilters", JSON.stringify(tempFilters));
        setFilterOpen(false);
    };

    const clearFilters = () => {
        setTempFilters({});
        setActiveFilters({});
        localStorage.removeItem("activeFilters");
        setFilterOpen(false);
    };

    const filteredItemsByFilter = useMemo(() => {
        if (!activeFilters || Object.keys(activeFilters).length === 0)
            return itemsToShow;
        return itemsToShow.filter((item) =>
            Object.entries(activeFilters).every(([key, values]) => {
                if (!values.length) return true;
                return values.some((v) => item.filters[key]?.includes(v));
            })
        );
    }, [activeFilters, itemsToShow]);

    const displayItems = useMemo(() => {
        const baseItems =
            searchTerm?.trim() !== ""
                ? filteredItems.filter((item) =>
                    filteredItemsByFilter?.some((i) => i.id === item.id)
                )
                : filteredItemsByFilter || [];
        return baseItems;
    }, [searchTerm, filteredItems, filteredItemsByFilter]);

    // 🔹 Sorting
    const [openSort, setOpenSort] = useState(false);
    const [selectedSort, setSelectedSort] = useState("Relevance");
    const sortedItems = useMemo(() => {
        if (selectedSort === "low-high")
            return [...displayItems].sort((a, b) => a.price - b.price);
        if (selectedSort === "high-low")
            return [...displayItems].sort((a, b) => b.price - a.price);
        return displayItems;
        setOpenSort(false);
    }, [displayItems, selectedSort]);

    const handleSort = (type) => {
        if (type === "low-high") setSelectedSort("low-high");
        else if (type === "high-low") setSelectedSort("high-low");
        else setSelectedSort("Relevance");
    };

    //  Sort modal
    const sortRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (sortRef.current && !sortRef.current.contains(event.target)) {
                setOpenSort(false);
            }
        };
        if (openSort) document.addEventListener("mousedown", handleClickOutside);
        else document.removeEventListener("mousedown", handleClickOutside);

        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [openSort]);

    useEffect(() => {
        if (!scrolledToCards) setOpenSort(false);
    }, [scrolledToCards]);

    //  Filter modal
    useEffect(() => {
        document.body.style.overflow = filterOpen ? "hidden" : "auto";
        return () => {
            document.body.style.overflow = "auto";
        };
    }, [filterOpen]);

    const basket = useSelector((state) => state.basket);
    const totalCount = basket.length;


    return (
        <div className='relative'>
            <div className='relative capitalize opacity-80'>
                <img
                    className='h-[60vh] md:h-[100vh] w-full object-cover'
                    src={subcategory ? subcategory.img : category?.img[1]}
                    alt={category?.name}
                />
                <h2 className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white w-full md:w-1/2 text-5xl md:text-[110px] font-bold text-center'>
                    {subcategory ? subcategory.name : category?.name}
                </h2>
            </div>

            <div ref={markerRef}></div>

            {scrolledToCards && (
                <div className="fixed top-0 left-0 w-full z-40 bg-black text-white flex justify-between items-center p-5 md:px-20 shadow-md">
                    <div className="hidden md:flex items-center gap-5">
                        <img
                            className="w-30 md:w-40"
                            src="https://www.lush.com/cdn-cgi/image/width=640,f=auto/https://res.cloudinary.com/lush/image/upload/f_auto,q_auto/v1675959042/lush_com/site_assets/commerce-site-logo_white.png"
                            alt="LUSH"
                        />
                        <span className="hidden text-xl md:inline font-semibold capitalize">
                            {subcategory ? subcategory.name : category?.name}
                        </span>
                    </div>

                    <div className="flex gap-10 md:gap-3 items-center">
                        <div className='md:hidden'>
                            <div className="flex items-center bg-gray-200 rounded px-2 py-3 w-20 justify-between">
                                <button onClick={() => setColumns(2)} className="flex items-center gap-1">
                                    <span className={`w-3 h-3 rounded-full ${columns === 2 ? "bg-black" : "bg-gray-400"}`}></span>
                                    <span className={`w-3 h-3 rounded-full ${columns === 2 ? "bg-black" : "bg-gray-400"}`}></span>
                                </button>
                                <button onClick={() => setColumns(1)} className={`w-3 h-3 rounded-full ${columns === 1 ? "bg-black" : "bg-gray-400"}`}></button>
                            </div>
                        </div>

                        <div className="relative inline-block" ref={sortRef}>
                            <button
                                onClick={() => setOpenSort(!openSort)}
                                className={`px-4 py-2 text-black ${openSort ? "bg-[#464646] text-white" : "bg-white text-black"} rounded-full text-[11px] tracking-[1.5px] uppercase flex items-center gap-1`}
                            >
                                Sort By <IoIosArrowDown className='inline text-xl' />
                            </button>

                            {openSort && (
                                <div className="absolute top-full mt-2 bg-white text-black shadow-lg rounded-xl w-[180px] text-sm">
                                    <p
                                        onClick={() => handleSort("relevance")}
                                        className="px-4 py-2 cursor-pointer hover:bg-gray-100"
                                    >
                                        Relevance
                                    </p>
                                    <p
                                        onClick={() => handleSort("low-high")}
                                        className="px-4 py-2 cursor-pointer hover:bg-gray-100"
                                    >
                                        Price: Low - High
                                    </p>
                                    <p
                                        onClick={() => handleSort("high-low")}
                                        className="px-4 py-2 cursor-pointer hover:bg-gray-100"
                                    >
                                        Price: High - Low
                                    </p>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => setFilterOpen(true)}
                            className="px-4 py-2 bg-white text-black rounded-full text-[11px] cursor-pointer tracking-[1.5px] uppercase"
                        >
                            <MdOutlineFilterVintage className='inline mb-1 mr-1 text-xl' />
                            Filters
                        </button>
                        {filterOpen && (
                            <FilterModal
                                open={filterOpen}
                                onClose={() => setFilterOpen(false)}
                                filters={filters || {}}
                                tempFilters={tempFilters}
                                setTempFilters={setTempFilters}
                                applyFilters={() => {
                                    setActiveFilters(tempFilters); // Show Results kliklənəndə tətbiq et
                                    setFilterOpen(false);
                                }}
                                clearFilters={() => {
                                    setTempFilters({});
                                    setActiveFilters({});
                                    localStorage.removeItem("activeFilters");
                                }}
                            />



                        )}

                        <div className='text-white hidden md:flex items-center gap-5'>
                            {!searchModalOpen && (
                                <div className='flex border-white cursor-pointer' onClick={() => setSearchModalOpen(true)}>
                                    <input type="text" className='placeholder-white focus:outline-none hidden cursor-pointer' placeholder='Search & Shop' readOnly />
                                    <div className='text-white text-2xl'><LuSearch /></div>
                                </div>
                            )}
                            <Link to={isLoggedIn ? "/me" : "/auth"} className={`text-xl cursor-pointer ${isLoggedIn ? "text-yellow-400" : ""}`}><FaFaceSmile /></Link>
                            <div className='text-xl'>
                                <img className='w-7' src="https://res.cloudinary.com/lush/image/upload/f_auto,q_auto,fl_lossy,w_36/v1590069065/lush_com/site_assets/flags/flag_square/uk.svg" alt="asd" />
                            </div>
                            <div className='text-xl relative cursor-pointer' onClick={() => setBasketOpen(true)}>
                                <BsBag />
                                {totalCount > 0 && (
                                    <span className="absolute -top-2 -right-3 bg-yellow-300 text-black text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                                        {totalCount}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="md:px-18 p-5 py-5">
                <div>
                    <p
                        ref={textRef}
                        className={`md:py-5 text-[16px] ${isMobile && !expanded ? "line-clamp-3" : ""}`}
                    >
                        {subcategory?.desc || category?.desc}
                    </p>

                    {isMobile && showButton && (
                        <button
                            onClick={() => setExpanded(!expanded)}
                            className="mt-2 underline"
                        >
                            {expanded ? "- Show Less" : "+ Show More"}
                        </button>
                    )}
                </div>

                {/* 🔹 Cards */}
                <div className={`grid ${columns === 1 ? "grid-cols-1" : "grid-cols-2"} md:grid-cols-3 lg:grid-cols-4 gap-y-30 md:gap-x-15 gap-5 py-8 mt-8`}>
                    {sortedItems?.map((item) => {
                        let subcategoryName = "";
                        if (subcategory) {
                            subcategoryName = subcategory.name;
                        } else {
                            const foundSub = category?.subcategories?.find(sub =>
                                sub.items.some(i => i.id === item.id)
                            );
                            subcategoryName = foundSub ? foundSub.name : "";
                        }
                        return (
                            <Card
                                key={item.id}
                                item={item}
                                itemDetails={itemDetails}
                                subcategoryName={subcategoryName}
                                columns={columns}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Products;
