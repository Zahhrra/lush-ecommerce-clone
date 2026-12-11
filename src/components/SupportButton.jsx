import React from "react";
import { useLocation } from "react-router";

const SupportButton = () => {
    const location = useLocation();

    if (location.pathname === "/login" || location.pathname === "/register") {
        return null;
    }

    return (
        <button
            className="fixed bottom-10 right-5 md:right-15 cursor-pointer"
        >
            <svg width="4em" height="4em" viewBox="0 0 70 70" focusable="false" role="presentation" name="" aria-hidden="true" className="box__Box-sc-c474b735-0 _icon-constructor__Svg-sc-ea494df0-0 eAJORp coIHRL"><circle cx="39" cy="35" r="27" stroke="white" strokeWidth="2"></circle><path d="M47.3835 25C49.3979 25 51 27.1808 51 29.3615V43.9259C51 44.7048 51 46.3404 48.815 44.3933C47.1575 42.9135 45.4999 41.4336 44.3698 40.5769H31.034C28.4723 40.4211 27.1161 38.7856 27.1161 36.2933V29.3615C27.1161 26.9471 28.6983 25 30.7326 25H41.6574H47.3835Z" fill="white" stroke="white" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"></path><path d="M36.8119 35.9459C37.0214 36.2668 37.3203 36.5328 37.6791 36.7177C38.0378 36.9025 38.444 36.9998 38.8573 36.9998C39.2707 36.9998 39.6768 36.9025 40.0356 36.7177C40.3944 36.5328 40.6933 36.2668 40.9028 35.9459" stroke="black" strokeLinecap="round" strokeLinejoin="round"></path><path d="M36.6357 32.0536C36.6357 32.421 36.3498 32.6978 36.0227 32.6978C35.6956 32.6978 35.4097 32.421 35.4097 32.0536C35.4097 31.6862 35.6956 31.4094 36.0227 31.4094C36.3498 31.4094 36.6357 31.6862 36.6357 32.0536Z" fill="black" stroke="black" strokeWidth="0.819363"></path><path d="M42.3046 32.0536C42.3046 32.421 42.0186 32.6978 41.6916 32.6978C41.3645 32.6978 41.0785 32.421 41.0785 32.0536C41.0785 31.6862 41.3645 31.4094 41.6916 31.4094C42.0186 31.4094 42.3046 31.6862 42.3046 32.0536Z" fill="black" stroke="black" strokeWidth="0.819363"></path><defs><filter id="filter0_dd_518_23814" x="0" y="0" width="78" height="78" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feOffset dy="1"></feOffset><feGaussianBlur stdDeviation="1.5"></feGaussianBlur><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.3 0"></feColorMatrix><feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_518_23814"></feBlend><feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix><feMorphology radius="3" operator="dilate" in="SourceAlpha" result="effect2_dropShadow_518_23814"></feMorphology><feOffset dy="4"></feOffset><feGaussianBlur stdDeviation="4"></feGaussianBlur><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.15 0"></feColorMatrix><feBlend mode="normal" in2="effect1_dropShadow_518_23814" result="effect2_dropShadow_518_23814"></feBlend><feBlend mode="normal" in="SourceGraphic" in2="effect2_dropShadow_518_23814" result="shape"></feBlend></filter></defs></svg>
        </button>
    );
};

export default SupportButton;
