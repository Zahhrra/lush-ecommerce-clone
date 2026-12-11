import React from 'react'
import { Link, useOutletContext } from 'react-router';

const Home = () => {
  const { news } = useOutletContext();
  const categories = news?.categories;
  const toSlug = (str) =>
    str.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');


  return (
    <div className='mt-18'>
      {categories?.map((item, ind) => (

        <div key={ind} className="relative w-full h-[95vh] overflow-hidden">

          <img
            src={item.img[0]}
            alt={item.name}
            className="w-full h-full object-cover"
          />

          <div className="absolute bottom-0 left-0 w-full overflow-hidden" style={{ height: '500px' }}>
            <svg
              className="w-full h-full"
              viewBox="0 0 1920 150"
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="
                  M0,90
                  C480,80 960,120 1840,95
                  S1920,110 1920,100
                  L1920,150
                  L0,150
                  Z
                "
                fill="black"
                opacity="0.75"
              />
            </svg>
          </div>

          <div className="md:px-18 py-5 absolute bottom-6 left-6 text-white z-10">
            <div className='py-3 font-thin' style={{ fontFamily: "'Permanent Marker', cursive" }}>

              <Link to={`/category/${toSlug(item.name)}`}
                key={item.id}
                className="text-2xl md:text-4xl hover:underline">{item.name}
              </Link>

            </div>

            <div
              className='flex gap-2 items-center overflow-x-auto custom-scrollbar'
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

              {item.subcategories?.map((cat, index) => (
                <Link
                  to={`/category/${toSlug(item.name)}/${toSlug(cat.name)}`}
                  key={index}
                  className='pr-3 py-2 text-[12px] md:text-[18px] font-bold text-white flex-shrink-0 leading-none underline capitalize cursor-pointer hover:no-underline transition'
                >
                  {cat.name}
                </Link>
              ))}
            </div>

          </div>

        </div>
      ))}
    </div>
  );
};

export default Home;
