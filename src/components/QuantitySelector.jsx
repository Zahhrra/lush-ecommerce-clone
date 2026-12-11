import React from "react";

const QuantitySelector = ({ value, setValue, min = 1, max = 99 }) => {
  const dec = () => setValue(prev => Math.max(min, prev - 1));
  const inc = () => setValue(prev => Math.min(max, prev + 1));

  return (
    <div className="flex items-center justify-between gap-10 px-10">
      <button
        onClick={dec}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className="w-20 h-10 flex items-center justify-center bg-[#FAFBFC] cursor-pointer disabled:bg-none disabled:opacity-30 disabled:cursor-not-allowed"
      >
        −
      </button>

      <div
        className="min-w-[40px] text-center px-10 py-2 border rounded-xl"
        aria-live="polite"
      >
        {value}
      </div>

      <button
        onClick={inc}
        disabled={value >= max}
        aria-label="Increase quantity"
        className="w-20 h-10 flex items-center justify-center bg-[#FAFBFC] cursor-pointer disabled:bg-none disabled:opacity-30 disabled:cursor-not-allowed"
      >
        +
      </button>
    </div>
  );
};


export default QuantitySelector;
