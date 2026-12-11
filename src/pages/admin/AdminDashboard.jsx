import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebase.config';

const AdminDashboard = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const newsRef = doc(db, "siteData", "news");
                const newsSnap = await getDoc(newsRef);
                if (newsSnap.exists()) {
                    setCategories(newsSnap.data().categories || []);
                }
            } catch (error) {
                console.error("Error fetching categories:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    if (loading) return <div className="p-6 text-center font-bold text-slate-600 animate-pulse">Loading...</div>;

    return (
        <div className="space-y-6 p-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">📊 Dashboard</h2>
                <p className="text-sm text-slate-00 mt-1">Select a category to edit or manage products.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                {categories.map((cat) => (
                    <div
                        key={cat.id}
                        onClick={() => navigate(`/admin/category/${cat.id}`)}
                        className="group bg-white/40 p-4 rounded-2xl border border-slate-200 cursor-pointer shadow-sm hover:shadow-md hover:border-emerald-600 transition-all duration-300 flex flex-col justify-between"
                    >
                        <div>
                            <div className="overflow-hidden rounded-xl mb-3 bg-slate-100">
                                <img
                                    src={Array.isArray(cat.img) ? cat.img[0] : cat.img}
                                    alt={cat.name}
                                    className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <h3 className="font-bold text-slate-800 capitalize group-hover:text-emerald-700 transition-colors text-base">{cat.name}</h3>
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2">{cat.desc}</p>
                        </div>

                        <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-50 text-xs">
                            <span className="font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                                {cat.subcategories?.length || 0} Sub category
                            </span>
                            <span className="text-emerald-600 font-bold group-hover:translate-x-1 transition-transform">Manage →</span>
                        </div>
                    </div>
                ))}

                <div
                    onClick={() => navigate('/admin/add-category')}
                    className="group border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer p-6 flex flex-col items-center justify-center min-h-[250px] hover:border-emerald-600 hover:bg-emerald-50/20 transition-all duration-300"
                >
                    <div className="w-12 h-12 rounded-full bg-slate-100 group-hover:bg-emerald-100 text-slate-500 group-hover:text-emerald-600 flex items-center justify-center mb-3 transition-colors duration-300">
                        <span className="text-2xl font-bold">+</span>
                    </div>
                    <h3 className="font-bold text-slate-700 group-hover:text-emerald-700 transition-colors text-base">Create a new category</h3>
                    <p className="text-xs text-slate-400 text-center mt-1 px-4">Integrate new categories and subcategories into the system."</p>
                </div>

            </div>
        </div>
    );
};

export default AdminDashboard;