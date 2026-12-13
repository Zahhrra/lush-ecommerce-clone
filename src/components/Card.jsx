import React, { useState, useRef, useEffect } from 'react';
import { LiaShoppingBagSolid } from 'react-icons/lia';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router';
import { addToBasket } from '../store/basket.slice';
import { useToast } from './ToastContext';

const Card = ({ item, itemDetails, setBasketOpen, onClose, columns }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [openSizeForId, setOpenSizeForId] = useState(null);
  const [imgError, setImgError] = useState(false);
  const popupRef = useRef(null);
  const { showToast } = useToast();

  const productDetails = itemDetails.find((d) => d.id === item.id);

  const handleAddToBag = () => {
    if (productDetails?.sizes?.length === 1) {
      handleAddWithSize(productDetails.sizes[0]);
    } else if (productDetails?.sizes?.length > 1) {
      setOpenSizeForId(openSizeForId === item.id ? null : item.id);
    } else {
      handleAddWithSize({ size: 'One Size', price: item.price });
    }
  };

  const handleAddWithSize = (size) => {
    const productData = {
      id: item.id,
      name: item.name,
      price: size.price,
      size: size.size || 'Default',
      img: item.img,
      quantity: 1,
      availableSizes: productDetails?.sizes || [],
      userUid: user?.uid,
    };

    dispatch(addToBasket(productData));
    showToast(productData);
    setOpenSizeForId(null);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        setOpenSizeForId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div
      className="relative my-8 bg-[#F4F2F4] rounded-xl p-4 md:pt-23 pt-15 pb-10 flex flex-col gap-5 font-semibold shadow-sm hover:shadow-md transition"
      onClick={onClose}
    >
      <Link to={`/product/${item.id}`} className="flex flex-col gap-7">
        <div
          className={`w-full flex justify-center absolute ${
            columns === 1 ? '-top-27' : '-top-23'
          } md:-top-20 left-1/2 -translate-x-1/2`}
        >
          {!item.img || imgError ? (
            <div
              className={`${
                columns === 1 ? 'h-[150px] w-[150px]' : 'h-[130px] w-[130px]'
              } md:h-40 md:w-40 rounded-full bg-black text-white flex flex-col items-center justify-center shadow-md select-none px-3 text-center`}
            >
              <span className="font-black tracking-widest text-lg md:text-xl">
                LUSH
              </span>
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider mt-1">
                Handmade
              </span>
            </div>
          ) : (
            <img
              src={item.img}
              alt={item.name}
              onError={() => setImgError(true)}
              className={`${
                columns === 1 ? 'h-[200px]' : 'h-[170px]'
              } md:h-55 object-contain`}
            />
          )}
        </div>

        <h3
          className="text-[20px] uppercase font-semibold md:mt-12"
          style={{ fontFamily: "'Permanent Marker', cursive" }}
        >
          {item.name}
        </h3>

        <p className="text-[13px] mt-1 tracking-wide uppercase text-gray-700">
          {item.filters.types}
        </p>

        <p className="text-[13px] text-gray-600 mt-1 capitalize">
          {item.description}
        </p>

        <p className="text-[14px] font-semibold mt-2">
          {productDetails?.sizes
            ? productDetails.sizes.length === 1
              ? `£${item.price.toFixed(2)}`
              : `From £${item.price.toFixed(2)}`
            : `£${item.price.toFixed(2)}`}
        </p>

        <div className="flex items-center gap-1 text-green-800 font-semibold mt-1 text-[15px]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
          Online delivery
        </div>
      </Link>

      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white hover:border rounded-full shadow-sm p-2">
        <button
          className="flex items-center gap-2"
          onClick={(e) => {
            e.stopPropagation();
            handleAddToBag();
          }}
        >
          <LiaShoppingBagSolid />
          <span className="hidden md:inline text-[12px] cursor-pointer">
            Add to bag
          </span>
          <span className="md:hidden text-[12px]">Add</span>
        </button>
      </div>

      {openSizeForId === item.id && productDetails?.sizes?.length > 1 && (
        <div
          ref={popupRef}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 w-40 md:w-60 bg-white border rounded-lg shadow-lg max-h-48 overflow-y-auto z-50"
          onClick={(e) => e.stopPropagation()}
        >
          {productDetails.sizes.map((size) => (
            <button
              key={size.size}
              onClick={() => handleAddWithSize(size)}
              className="w-full flex justify-between px-4 py-2 hover:bg-gray-100"
            >
              <span>{size.size}</span>
              <span>-</span>
              <span>£{size.price}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Card;