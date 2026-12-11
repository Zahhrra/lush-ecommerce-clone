import React, { useEffect, useState } from 'react'
import { LuSearch } from "react-icons/lu";
import { FaFaceSmile } from "react-icons/fa6";
import { BsBag } from "react-icons/bs";
import Categories from './Categories';
import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router';

const Header = ({ news, setBasketOpen, searchTerm, setSearchTerm, searchModalOpen, setSearchModalOpen }) => {

  const { isLoggedIn } = useSelector(state => state.auth);
  const [showHeader, setShowHeader] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showSearchModal, setShowSearchModal] = useState(false);

  const location = useLocation();
  const isProductsPage = location.pathname.startsWith("/category");

  const categories = news.categories;

  useEffect(() => {
    if (isProductsPage) return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowHeader(false);
      } else {
        setShowHeader(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY, isProductsPage]);


  const basket = useSelector((state) => state.basket);
  const totalCount = basket.length


  return (
    <header
      className={`${isProductsPage ? "relative" : "fixed top-0 left-0 w-full z-50"} w-full bg-black shadow-md ${!isProductsPage ? (showHeader ? "translate-y-0" : "-translate-y-full") : ""} transition-transform duration-300`}

    >
      <div className="p-5 md:py-4 md:px-20 bg-black">
        <div className='flex justify-between items-center'>
          <Link to="/" className="cursor-pointer flex items-center">
            <div>
              <img
                className='w-30 md:w-40 transition-transform active:scale-95'
                src="https://www.lush.com/cdn-cgi/image/width=640,f=auto/https://res.cloudinary.com/lush/image/upload/f_auto,q_auto/v1675959042/lush_com/site_assets/commerce-site-logo_white.png"
                alt="Lush Logo"
              />
            </div>
          </Link>
          <div className='text-white flex items-center gap-5'>
            {!searchModalOpen && (
              <div
                className='flex md:border-b border-white cursor-pointer'
                onClick={() => setSearchModalOpen(true)}
              >
                <input
                  type="text"
                  className='placeholder-white focus:outline-none hidden md:block cursor-pointer'
                  placeholder='Search & Shop'
                  readOnly
                />
                <div className='text-white text-2xl'>
                  <LuSearch />
                </div>
              </div>

            )}
            <Link to={isLoggedIn ? "/me" : "/auth"} className={`text-xl cursor-pointer ${isLoggedIn ? "text-yellow-400" : ""}`}><FaFaceSmile /></Link>
            <div className='text-xl'>
              <img
                className='w-7'
                src="https://res.cloudinary.com/lush/image/upload/f_auto,q_auto,fl_lossy,w_36/v1590069065/lush_com/site_assets/flags/flag_square/uk.svg"
                alt=""
              />
            </div>
            <div className='text-xl relative cursor-pointer' onClick={() => { setBasketOpen(true) }}>
              <button className='cursor-pointer'>
                <BsBag />
              </button>
              {totalCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-yellow-300 text-black text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                  {totalCount}
                </span>
              )}
            </div>
          </div>
        </div>
        <div>
          <Categories categories={categories} />
        </div>
      </div>
    </header >
  )
}

export default Header
