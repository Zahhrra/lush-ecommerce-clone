import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../../firebase/firebase.config';

const AddCategory = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [categoryData, setCategoryData] = useState({
    id: '',
    name: '',
    img1: '', // First image shown on Home
    img2: '', // Second image for Carousel
    desc: ''
  });

  // State for dynamic subcategories
  const [subcategories, setSubcategories] = useState([
    { name: '', desc: '', img: '', items: [] }
  ]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCategoryData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubcatChange = (index, field, value) => {
    const updated = [...subcategories];
    updated[index][field] = value;
    setSubcategories(updated);
  };

  const addSubcatField = () => {
    setSubcategories([...subcategories, { name: '', desc: '', img: '', items: [] }]);
  };

  const removeSubcatField = (index) => {
    if (subcategories.length > 1) {
      setSubcategories(subcategories.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    loading(true);

    const newCategory = {
      id: Number(categoryData.id) || Date.now(),
      name: categoryData.name.trim(),
      img: [categoryData.img1.trim(), categoryData.img2.trim()].filter(Boolean),
      desc: categoryData.desc.trim(),
      subcategories: subcategories.filter(sub => sub.name.trim() !== '') // Filtering out empty ones
    };

    try {
      const newsRef = doc(db, "siteData", "news");
      
      // Directly adding to the existing categories array using `arrayUnion`
      await updateDoc(newsRef, {
        categories: arrayUnion(newCategory)
      });

      alert("New Main Category and Subcategories successfully added to the database! 📂🎉");
      navigate('/admin');
    } catch (error) {
      console.error("Error adding category:", error);
      alert("An error occurred, please check the console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-5 bg-white/80 shadow-sm rounded-3xl border mt-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-3">📁 Create New Category</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ID and Name */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category ID (Number)</label>
            <input type="number" name="id" value={categoryData.id} onChange={handleInputChange} placeholder="E.g., 5" className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
            <input type="text" name="name" value={categoryData.name} onChange={handleInputChange} placeholder="E.g., Bath Gifts" className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500" required />
          </div>
        </div>

        {/* Category Images */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Home Page Image (URL)</label>
            <input type="text" name="img1" value={categoryData.img1} onChange={handleInputChange} placeholder="https://..." className="w-full border p-2.5 rounded-lg outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Carousel Secondary Image (URL)</label>
            <input type="text" name="img2" value={categoryData.img2} onChange={handleInputChange} placeholder="https://..." className="w-full border p-2.5 rounded-lg outline-none" />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category Short Description</label>
          <textarea name="desc" value={categoryData.desc} onChange={handleInputChange} rows="3" placeholder="Welcome to the home of..." className="w-full border p-2.5 rounded-lg outline-none" required></textarea>
        </div>

        {/* 🗂️ Dynamic Subcategories Section */}
        <div className="border p-4 rounded-xl bg-slate-50 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-gray-700">📂 Subcategories Belonging to This Category</span>
            <button type="button" onClick={addSubcatField} className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded hover:bg-emerald-700 transition cursor-pointer">
              + Add Subcategory
            </button>
          </div>

          {subcategories.map((sub, index) => (
            <div key={index} className="bg-white p-4 rounded-lg border space-y-3 shadow-sm relative">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-400">Subcategory #{index + 1}</span>
                {subcategories.length > 1 && (
                  <button type="button" onClick={() => removeSubcatField(index)} className="text-red-500 hover:text-red-700 text-sm font-bold">❌ Delete</button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input type="text" placeholder="Subcategory Name (E.g., Mid-Autumn Festival)" value={sub.name} onChange={(e) => handleSubcatChange(index, 'name', e.target.value)} className="border p-2 rounded text-sm outline-none bg-white focus:border-emerald-500" required />
                <input type="text" placeholder="Subcategory Image URL" value={sub.img} onChange={(e) => handleSubcatChange(index, 'img', e.target.value)} className="border p-2 rounded text-sm outline-none bg-white focus:border-emerald-500" required />
              </div>
              <input type="text" placeholder="Subcategory Short Description" value={sub.desc} onChange={(e) => handleSubcatChange(index, 'desc', e.target.value)} className="w-full border p-2 rounded text-sm outline-none bg-white focus:border-emerald-500" required />
            </div>
          ))}
        </div>

        <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white p-3 rounded-lg font-bold hover:bg-slate-800 transition disabled:bg-gray-400 cursor-pointer">
          {loading ? "Updating Database..." : "Add Category to System"}
        </button>
      </form>
    </div>
  );
};

export default AddCategory;