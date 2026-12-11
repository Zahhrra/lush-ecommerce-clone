import React from "react";
import { Outlet, Link } from "react-router";

const LoginRegister = () => {
  return (
    <>
      <div className="bg-black text-white h-[5vh] flex items-center">
        <Link to="/" className="uppercase text-[15px] ml-5">
          ↞ Continue shopping
        </Link>
      </div>

      <div
        className="h-[95vh] bg-center bg-cover flex items-center justify-center"
        style={{
          backgroundImage:
            'url("https://res.cloudinary.com/lush/image/upload/f_auto,q_auto,w_1920,c_limit/v1740050300/auth/images/lovestruck_bathbomb_portrait.jpg")',
        }}
      >
        <div className="bg-white opacity-80 px-9 py-14 rounded-2xl flex flex-col justify-between w-[400px]">
          <Outlet />
        </div>
      </div>
    </>
  );
};

export default LoginRegister;