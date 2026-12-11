import React, { useEffect } from "react";
import { BsEnvelope } from "react-icons/bs";
import { CgProfile } from "react-icons/cg";
import { FaRegAddressBook } from "react-icons/fa6";
import { MdOutlineLogin, MdOutlinePayment } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import { logoutUser } from "../store/auth.slice";

const Profile = () => {
    const { user, isLoggedIn, loading } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && !isLoggedIn) {
            navigate("/auth");
        }
    }, [isLoggedIn, loading, navigate]);

    if (loading) {
        return <div className="h-screen w-full flex items-center justify-center font-bold text-xl">Loading...</div>;
    }

    const username = user?.email ? user.email.split("@")[0] : "";

    return (
        <div className="md:mt-39 mt-37 md:px-18 p-5 bg-[#FBF9EF]">
            <div className="md:flex justify-between items-center">
                <h1 className="text-[20px] md:text-[30px] font-bold">Hi, {user?.name || username} !</h1>
                <button className="bg-black p-3 text-white font-bold rounded-full flex gap-3 items-center my-3 cursor-pointer"
                    onClick={() => {
                        dispatch(logoutUser());
                        navigate("/");
                    }}
                >
                    <MdOutlineLogin />
                    Sign out
                </button>
            </div>
            <div>
                <h2 className="my-5 font-semibold">You</h2>
                <div className="flex gap-5 flex-wrap">
                    <Link to="/me/personal" className="bg-white p-3 rounded-2xl border border-[#d5d0b8] w-[170px] md:w-[200px] cursor-pointer">
                        <CgProfile className="text-2xl" />
                        <h3 className="py-3 text-[14px] font-bold">Personal Details</h3>
                        <p className="text-[12px]">Manage your personal data</p>
                    </Link>
                    <div className="bg-white p-3 rounded-2xl border border-[#d5d0b8] w-[170px] md:w-[200px] cursor-pointer">
                        <FaRegAddressBook className="text-2xl" />
                        <h3 className="py-3 text-[14px] font-bold">Address Book</h3>
                        <p className="text-[12px]">Your delivery and billing addresses</p>
                    </div>
                    <div className="bg-white p-3 rounded-2xl border border-[#d5d0b8] w-[170px] md:w-[200px] cursor-pointer">
                        <MdOutlinePayment className="text-2xl" />
                        <h3 className="py-3 text-[14px] font-bold">Payment Methods</h3>
                        <p className="text-[12px]">Saved payment methods for a faster checkout</p>
                    </div>
                    <div className="bg-white p-3 rounded-2xl border border-[#d5d0b8] w-[170px] md:w-[200px] cursor-pointer">
                        <BsEnvelope className="text-2xl" />
                        <h3 className="py-3 text-[14px] font-bold">Communication</h3>
                        <p className="text-[12px]">Choose how we contact you, and what about</p>
                    </div>
                </div>
            </div>
            <div>
                <h2 className="my-5 font-semibold">Shop</h2>
                <div className="flex gap-5 flex-wrap">
                    <div className="bg-white p-3 rounded-2xl border border-[#d5d0b8] w-[170px] md:w-[200px] cursor-pointer">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" width="24" height="24" role="presentation" focusable="false"><path stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" d="M4.5 10.086V20.25h15V10.086"></path><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.313 3.75h15.375a.75.75 0 0 1 .72.544L21 10.5H3l.594-6.206a.75.75 0 0 1 .719-.544"></path><path fill="currentColor" d="M7.902 7.917v.953H5.25V5.332h1.094v2.585zM8.242 7.534V5.332h1.094v2.202q0 .564.531.566.533-.002.531-.566V5.332h1.09v2.202c0 .949-.554 1.454-1.62 1.454s-1.626-.505-1.626-1.454M11.956 7.697h1.098c.024.281.192.407.532.407s.431-.09.431-.268c0-.18-.108-.233-.308-.277l-.726-.163c-.556-.126-.94-.407-.94-1.03s.4-1.116 1.467-1.116c.914 0 1.402.362 1.442 1.1h-1.059c-.028-.184-.14-.273-.4-.273-.259 0-.359.065-.359.207 0 .143.072.175.264.22l.73.163c.688.155.991.554.991 1.112 0 .777-.607 1.221-1.577 1.221s-1.502-.456-1.586-1.303M18.75 5.332V8.87h-1.09V7.49h-.983v1.38h-1.09V5.332h1.09v1.2h.983v-1.2z"></path><path stroke="currentColor" strokeWidth="1.5" d="M15.114 9.75v5.57m0 5.7v-5.699m-11.364 0h11.364"></path></svg>
                        <h3 className="py-3 text-[14px] font-bold">My shop</h3>
                        <p className="text-[12px]">Your shop for content and Click and Collect</p>
                    </div>
                    <div className="bg-white p-3 rounded-2xl border border-[#d5d0b8] w-[170px] md:w-[200px] cursor-pointer">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 256 256" role="presentation" focusable="false"><path d="M72,104a8,8,0,0,1,8-8h96a8,8,0,0,1,0,16H80A8,8,0,0,1,72,104Zm8,40h96a8,8,0,0,0,0-16H80a8,8,0,0,0,0,16ZM232,56V208a8,8,0,0,1-11.58,7.15L192,200.94l-28.42,14.21a8,8,0,0,1-7.16,0L128,200.94,99.58,215.15a8,8,0,0,1-7.16,0L64,200.94,35.58,215.15A8,8,0,0,1,24,208V56A16,16,0,0,1,40,40H216A16,16,0,0,1,232,56Zm-16,0H40V195.06l20.42-10.22a8,8,0,0,1,7.16,0L96,199.06l28.42-14.22a8,8,0,0,1,7.16,0L160,199.06l28.42-14.22a8,8,0,0,1,7.16,0L216,195.06Z"></path></svg>
                        <h3 className="py-3 text-[14px] font-bold">Order History</h3>
                        <p className="text-[12px]">View and track your Lush orders</p>
                    </div>
                    <div className="bg-white p-3 rounded-2xl border border-[#d5d0b8] w-[170px] md:w-[200px] cursor-pointer">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 256 256" role="presentation" focusable="false"><path d="M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z"></path></svg>
                        <h3 className="py-3 text-[14px] font-bold">Subscriptions</h3>
                        <p className="text-[12px]">Manage your product subscriptions</p>
                    </div>
                    <div className="bg-white p-3 rounded-2xl border border-[#d5d0b8] w-[170px] md:w-[200px] cursor-pointer">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" width="24" height="24" role="presentation" focusable="false"><g stroke="currentColor" strokeWidth="1.5" clipPath="url(#delivery-pass_svg__a)"><path strokeLinecap="round" d="m17.658 16.141-3.01 3.707M4.4 8.4l4.18-3.665a.67.67 0 0 1 .442-.166l9.503.045c.367.001.663.3.663.666v1.213"></path><path strokeLinejoin="round" d="M4.325 9.089c0-.368.299-.667.667-.667h9.171c.368 0 .667.299.667.667v10.244a.667.667 0 0 1-.667.667H4.992a.667.667 0 0 1-.667-.667z"></path><path d="M0-.75h5.644" transform="matrix(.64593 -.7634 .63417 .7732 14.83 9.836)"></path><path d="M17.102 13.168c.805-2.363 1.998 1.087 2.932 1.675.934.587 2.424-.483 1.796-2.034-.186-.824-.957-.415-.935-.407.037.013.884.272 1.563-.593.68-.866.421-2.26-1.037-1.972-.514.1-.42-.003-.42-.003.481-.427 2.063-1.01 2.265-2.227.203-1.218-.808-2.413-2.828-1.448-3.984 1.903-3.883 9.133-3.336 7.009ZM5.682 8.262c-.405-1.163-1.068-2.283-2.118-3.037C1.699 3.885.54 4.87.578 6.11s1.696 2.15 1.936 2.633c0 0 .08.12-.414-.078C.699 8.103.256 9.43.81 10.414c.555.984 1.426.89 1.464.885.023-.004-.684-.555-.978.222-.828 1.411.499 2.753 1.5 2.352.434-.174 1-.097 1.53-.627"></path></g><defs><clipPath id="delivery-pass_svg__a"><path d="M0 0h24v24H0z"></path></clipPath></defs></svg>
                        <h3 className="py-3 text-[14px] font-bold">Delivery Pass</h3>
                        <p className="text-[12px]">Unlock unlimited delivery for a year for only £10</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;