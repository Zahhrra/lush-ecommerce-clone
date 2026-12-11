import React, { createContext, useContext, useState } from 'react';
import { IoMdCheckmarkCircle, IoMdCloseCircle } from "react-icons/io";
import { AiFillInfoCircle } from "react-icons/ai";

const AdminToastContext = createContext();

export const AdminToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  // message: görünəcək mətn, type: 'success' | 'error' | 'info'
  const showAdminToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Tipə uyğun vizual tənzimləmələr
  const getStyles = () => {
    switch (toast?.type) {
      case 'error':
        return {
          icon: <IoMdCloseCircle className="h-5 w-5 text-rose-600" />,
          bgColor: 'bg-rose-50/95 border-rose-200',
          textColor: 'text-rose-800'
        };
      case 'info':
        return {
          icon: <AiFillInfoCircle className="h-5 w-5 text-blue-600" />,
          bgColor: 'bg-blue-50/95 border-blue-200',
          textColor: 'text-blue-800'
        };
      default: // success
        return {
          icon: <IoMdCheckmarkCircle className="h-5 w-5 text-emerald-600" />,
          bgColor: 'bg-emerald-50/95 border-emerald-200',
          textColor: 'text-emerald-800'
        };
    }
  };

  const styles = toast ? getStyles() : {};

  return (
    <AdminToastContext.Provider value={{ showAdminToast }}>
      {children}
      
      {toast && (
        <div className={`fixed bottom-6 right-6 ${styles.bgColor} border shadow-xl rounded-2xl p-4 w-72 z-[9999] animate-fade-in-up flex items-center gap-3 backdrop-blur-md`}>
          {styles.icon}
          <span className={`text-xs font-black tracking-tight ${styles.textColor}`}>
            {toast.message}
          </span>
        </div>
      )}
    </AdminToastContext.Provider>
  );
};

export const useAdminToast = () => useContext(AdminToastContext);