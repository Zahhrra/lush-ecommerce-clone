import React, { useState } from "react";
import { useNavigate, Link } from "react-router";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase.config";

const Auth = () => {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleNext = async () => {
    if (!email) return;

    try {
      // Users kolleksiyasında bu emailin olub-olmadığını yoxlayırıq
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email.trim()));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // İstifadəçi tapıldı -> Login-ə yönləndir
        navigate("/auth/login", { state: { email } });
      } else {
        // İstifadəçi tapılmadı -> Register-ə yönləndir
        navigate("/auth/register", { state: { email } });
      }
    } catch (err) {
      console.error("Email yoxlanarkən xəta:", err);
    }
  };

  return (
    <>
      <Link to="/" className="pb-[30px]">
        <button className="cursor-pointer">
          {/* Lush logo */}
          <svg
            className="w-20"
            viewBox="0 0 86 23"
            width="1em"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
          >
            <title>Lush</title>
            <path d="M78.4,0.5v7.6h-6.3V0.5h-6.7v21.9h6.7v-8.7h6.3v8.7h6.7V0.5H78.4z M55.6,9.1c-3.1-0.9-6.2-1.2-6.3-2.8 c0-1.2,1.5-1.5,2.4-1.5c0.7,0,1.4,0.2,2,0.6c0.5,0.4,0.9,0.9,0.8,1.7h6.3C60.6,1.8,56.4,0,51.7,0C47.3,0,43,2.2,43,7.2 c0,4.4,3.9,5.4,7.4,6.3c3.7,1.1,4.7,1.4,4.7,2.5c0,1.6-1.7,2-2.8,2c-1.2,0-2.7-0.3-3.2-1.6c-0.2-0.4-0.2-0.9-0.2-1.4h-6.7 c0.1,7,7.1,7.9,9.5,7.9c4.8,0,10-1.8,10-7.5C61.7,11.4,58.7,9.9,55.6,9.1L55.6,9.1z M6.7,0.5H0v21.9h16.3v-5.6H6.7V0.5z M32,12.4 c0,2.2,0,5-3.2,5c-3.3,0-3.3-2.8-3.3-5V0.5h-6.7v13.4c0,6.1,3.3,9,9.9,9c6.6,0,9.9-2.9,9.9-9V0.5H32V12.4z"></path>
          </svg>
        </button>
      </Link>

      <p className="text-[28px] font-bold py-3">Log in or Sign up</p>

      <label htmlFor="email">Email</label>
      <input
        name="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="block w-full rounded-xl bg-white border border-[#757575] px-4 py-2 my-1"
        placeholder="Enter email address"
        type="email"
      />

      <button
        onClick={handleNext}
        className="bg-black text-white w-full py-3 px-6 rounded-full font-semibold my-3 cursor-pointer"
      >
        Next
      </button>
    </>
  );
};

export default Auth;
