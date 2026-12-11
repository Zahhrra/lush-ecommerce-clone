import React, { useState } from 'react';
import { CgProfile } from 'react-icons/cg';
import { useSelector } from 'react-redux';
import { Outlet, useNavigate, Link, useLocation } from 'react-router';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const { user } = useSelector((state) => state.auth);

  return (
    <div
      className="min-h-screen text-slate-800 flex flex-col antialiased relative overflow-x-hidden pb-12"
      style={{
        backgroundImage: 'url("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR1giV6xiugBPlm7JYjaQxX0-Bip0vP2xGPzIroO1xCvS_mLHfn3I-zyMG0&s=10")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >

      <div className="absolute top-24 left-12 w-20 h-20 bg-white/20 backdrop-blur-sm border border-white/40 rounded-full animate-bounce duration-[6s] shadow-[inset_0_4px_12px_rgba(255,255,255,0.4)] pointer-events-none"></div>
      <div className="absolute bottom-32 right-16 w-32 h-32 bg-white/10 backdrop-blur-sm border border-white/30 rounded-full animate-pulse duration-[4s] shadow-[inset_0_6px_20px_rgba(255,255,255,0.3)] pointer-events-none"></div>
      <div className="absolute top-1/2 left-8 w-14 h-14 bg-white/25 border border-white/50 rounded-full animate-bounce duration-[8s] shadow-[inset_0_2px_8px_rgba(255,255,255,0.5)] pointer-events-none"></div>
      
      <div className="max-w-7xl w-full mx-auto px-4 md:px-8 flex flex-col gap-6">

        <nav className="bg-white/40 backdrop-blur-2xl border border-white/60 mt-6 p-5 md:p-6 rounded-[35px] shadow-lg shadow-purple-100/50 flex justify-between items-center transition-all duration-300 relative z-50">

          <div className="flex items-center gap-4">
            <Link to="/admin" className="group active:scale-95 transition-all duration-300 block">
              <div className="bg-gradient-to-tr from-[#cc7cfd] via-[#fc9de7] to-[#c4b7fc] p-1 rounded-[24px] shadow-lg shadow-slate-950/20 flex items-center justify-center border border-white/5 group-hover:bg-emerald-950 transition-colors duration-500 ease-out">
                <img
                  className="w-20 md:w-32 object-contain select-none"
                  src="https://www.lush.com/cdn-cgi/image/width=640,f=auto/https://res.cloudinary.com/lush/image/upload/f_auto,q_auto/v1675959042/lush_com/site_assets/commerce-site-logo_white.png"
                  alt="Lush Official"
                />
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-5">

            {location.pathname !== '/admin/add-product' && (
              <button
                onClick={() => navigate('/admin/add-product')}
                className="bg-gradient-to-r from-[#de97f3] via-[#e39dfc] to-[#cabffc] text-black md:px-6 md:py-3 p-2 rounded-full text-sm font-extrabold shadow-lg shadow-emerald-200/80 hover:shadow-xl hover:shadow-emerald-300/80 hover:-translate-y-1 active:scale-95 transition-all duration-300 flex items-center gap-2 border-t border-white/30 cursor-pointer"
              >
                <span className='hidden md:inline'>✨</span> New Product
              </button>
            )}

            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2.5 p-1 rounded-full bg-white/40 border border-white/60 hover:bg-white/80 active:scale-95 transition-all duration-300 shadow-sm outline-none group cursor-pointer"
              >
                <CgProfile className='size-10' />
              </button>

              {showProfileMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>

                  <div className="absolute right-0 mt-4 w-64 bg-[#f5e9fd] backdrop-blur-3xl rounded-[28px] border border-white/80 shadow-2xl shadow-purple-200/50 p-2.5 z-50 animate-in fade-in zoom-in-95 duration-300 ease-out">
                    <div className="px-4 py-3 border-b border-slate-100/80">
                      <span className="text-[10px] font-black text-purple-500 tracking-widest uppercase bg-purple-50 px-2 py-1 rounded-full">Active Admin</span>
                      <p className="text-base font-black text-slate-800 mt-2">{user?.name || "Admin"}</p>
                    </div>

                    <div className="border-t border-slate-100/80 p-1 mt-1">
                      <button
                        onClick={() => { if (window.confirm("Are you sure you want to leave the admin panel?")) navigate('/'); }}
                        className="w-full text-left px-4 py-2.5 text-xs font-black text-rose-600 hover:bg-rose-50 rounded-2xl transition-all duration-200"
                      >
                        Leave
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </nav>

        <main className="w-full relative z-10">
          <div className="bg-white/40 backdrop-blur-3xl border border-white/60 rounded-[40px] p-6 md:p-10 shadow-xl shadow-purple-100/30 min-h-[75vh] transition-all duration-500">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
};

export default AdminLayout;