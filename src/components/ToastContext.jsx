import React, { createContext, useContext, useState } from 'react';
import { IoMdCheckmarkCircle } from "react-icons/io";

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const showToast = (product) => {
    setToast(product);
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {toast && (
        <div className="fixed top-21 right-5 md:right-18 bg-white border border-gray-100 shadow-2xl rounded-xl p-4 w-80 z-[9999] animate-fade-in-down flex flex-col gap-3 transition-all animate-bounce">
          <div className="flex items-center gap-2 text-green-600 font-bold text-sm">
            <IoMdCheckmarkCircle className="h-5 w-5 text-green-600" />
            Added to basket!
          </div>
          
          <hr className="border-gray-100" />
          
          <div className="flex items-center gap-4">
            <img 
              src={Array.isArray(toast.img) ? toast.img[0] : toast.img} 
              alt={toast.name} 
              className="w-16 h-16 object-contain bg-[#F4F2F4] rounded-lg p-1"
            />
            <div className="flex flex-col flex-1 min-w-0">
              <h4 className="font-bold text-sm uppercase text-black truncate" style={{ fontFamily: "'Permanent Marker', cursive" }}>
                {toast.name}
              </h4>
              <p className="text-xs text-gray-500 mt-0.5">Size: {toast.size}</p>
              <p className="font-bold text-sm text-black mt-1">£{Number(toast.price).toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);