import React, { useState, useEffect } from "react";
import { FaMinus, FaPlus } from "react-icons/fa6";
import { IoMdClose } from "react-icons/io";
import { motion, AnimatePresence } from "framer-motion";

const FilterModal = ({
  open,
  onClose,
  filters = {},
  tempFilters = {},
  setTempFilters,
  applyFilters,
  clearFilters
}) => {
  const [openSections, setOpenSections] = useState({});

  // Modal açıldıqda bütün bölmələri açıq et
  useEffect(() => {
    if (open && filters) {
      const allOpen = Object.keys(filters).reduce((acc, key) => {
        acc[key] = true;
        return acc;
      }, {});
      setOpenSections(allOpen);
    }
  }, [open, filters]);

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleCheckboxChange = (section, value) => {
    const prevValues = tempFilters[section] || [];
    if (prevValues.includes(value)) {
      setTempFilters({
        ...tempFilters,
        [section]: prevValues.filter(v => v !== value)
      });
    } else {
      setTempFilters({
        ...tempFilters,
        [section]: [...prevValues, value]
      });
    }
  };

  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black opacity-30 z-50"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div className="fixed top-0 right-0 h-full w-[90%] md:w-[400px] bg-white shadow-lg z-60 flex flex-col">
        {/* Header */}
        <div className="p-8 flex justify-between items-center text-black text-3xl">
          <h2 className="font-bold">Filter</h2>
          <button onClick={onClose} className="cursor-pointer">
            <IoMdClose />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {Object.entries(filters).map(([section, values]) => (
            <div key={section} className="mb-6">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-700 mb-2 uppercase text-sm">
                  {section}
                </h3>
                <button
                  onClick={() => toggleSection(section)}
                  className="cursor-pointer text-black"
                >
                  {openSections[section] ? <FaMinus /> : <FaPlus />}
                </button>
              </div>

              <AnimatePresence>
                {openSections[section] && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    {values.map((value) => (
                      <label
                        key={value}
                        className="flex items-center gap-2 mb-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={tempFilters[section]?.includes(value) || false}
                          onChange={() => handleCheckboxChange(section, value)}
                        />
                        <span className="text-black text-[16px]">{value}</span>
                      </label>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Footer buttons */}
        <div className="p-4 bg-white font-bold sticky bottom-0 border-t flex justify-between items-center gap-1">
          <button
            className="w-full py-3 bg-white text-black border rounded-full cursor-pointer"
            onClick={clearFilters}
          >
            Clear
          </button>
          <button
            className="w-full py-3 bg-black text-white rounded-full cursor-pointer"
            onClick={applyFilters}
          >
            Show Results
          </button>
        </div>
      </div>
    </>
  );
};

export default FilterModal;
