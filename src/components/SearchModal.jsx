import React, { useEffect } from "react";
import { FaChevronUp } from "react-icons/fa6";
import { LuSearch } from "react-icons/lu";
import Categories from "./Categories";
import Card from "./Card";

const SearchModal = ({ news, itemDetails, setBasketOpen, searchTerm, setSearchTerm, filteredItems, onClose }) => {

    const categories = news.categories
    const showResults = searchTerm.trim().length > 0;


    useEffect(() => {
        // modal açıqdırsa body scroll-u bağla
        document.body.style.overflow = "hidden";
        return () => {
            // modal bağlananda scroll-u geri qaytar
            document.body.style.overflow = "auto";
        };
    }, []);


    return (
        <div className="fixed md:top-[80px] top-[65px] md:px-18 p-5 left-0 w-full bg-white shadow-lg z-60 max-h-[100vh] overflow-y-auto">
            {/* Search input */}
            <div className="p-3 flex md:w-1/2 border-b">
                <input
                    type="text"
                    className="focus:outline-none w-full"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    autoFocus
                />
                <div className='text-black text-2xl'><LuSearch /></div>
            </div>

            <div className="py-3">
                <Categories
                    categories={categories}
                    textColor="text-black"
                    borderColor="border-[#CBCBCB]"
                    hoverBorderColor="black"
                    onClose={() => {
                        setSearchTerm("");
                        onClose();
                    }}
                />
            </div>

            {/* Close button */}
            <div className="text-center py-3 text-[11px] w-full">
                <button className="uppercase flex gap-2 items-center mx-auto cursor-pointer"
                    onClick={() => {
                        setSearchTerm(""); // ✅ axtarışı sıfırla
                        onClose();
                    }}>
                    <span>Close</span>
                    <span><FaChevronUp /></span>
                </button>
            </div>
            {/* Search results */}
            {showResults && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-y-30 md:gap-x-15 gap-5 py-25 mt-5">
                    {filteredItems.length === 0 ? (
                        <p>No results found</p>
                    ) : (
                        filteredItems.map(item => (
                            <div key={item.id}>

                                <Card
                                    item={item}
                                    itemDetails={itemDetails}
                                    setBasketOpen={setBasketOpen}
                                    onClose={() => {
                                        setSearchTerm("");
                                        onClose();
                                    }}
                                />
                            </div>
                        ))
                    )}
                </div>

            )}
        </div>
    );
};

export default SearchModal;
