import React from 'react';
import { Link } from 'react-router';

const Categories = ({ categories, textColor, borderColor, hoverBorderColor, onClose }) => {
    const toSlug = (str) =>
  str.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');

  return (
    <div
      className='flex py-2 gap-2 items-center overflow-x-auto custom-scrollbar capitalize'
    >
      <style>
        {`
          .custom-scrollbar::-webkit-scrollbar-button {
            display: none;
            width: 0;
            height: 0;
          }

          .custom-scrollbar::-webkit-scrollbar {
            height: 6px;
            background: #757575;
            border-radius: 10px;
          }

          .custom-scrollbar::-webkit-scrollbar-thumb {
            background-color: #CBCBCB;
            border-radius: 10px;
          }

        `}
      </style>

      {categories?.map(cat => (
        <Link
          to={`/category/${toSlug(cat.name)}`}
          key={cat.id}
          onClick={onClose}
          className={`p-3 text-[15px] flex-shrink-0 leading-none border border-[#757575] rounded-full cursor-pointer transition ${textColor || 'text-white'} 
                      ${borderColor || 'border-[#757575]'} 
                      ${hoverBorderColor ? 'hover:border-black' : 'hover:border-white'} 
                      hover:bg-[#1A1A1A']`}
        >
          {cat.name}
        </Link>
        
      ))}
      {categories?.map(cat => (
        cat.subcategories?.map((subc,index) => (
          <Link
          to={`/category/${toSlug(cat.name)}/${toSlug(subc.name)}`}
          key={index}
          onClick={onClose}
          className={`p-3 text-[15px] flex-shrink-0 leading-none border border-[#757575] rounded-full cursor-pointer transition ${textColor || 'text-white'} 
                      ${borderColor || 'border-[#757575]'} 
                      ${hoverBorderColor ? 'hover:border-black' : 'hover:border-white'} 
                      hover:bg-[#1A1A1A']`}
        >
          {subc.name}
        </Link>
        ))
        
        
      ))}
    </div>
  );
};

export default Categories;
