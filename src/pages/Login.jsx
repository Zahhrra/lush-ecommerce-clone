import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { useDispatch } from "react-redux";
import { loginUser } from "../store/auth.slice";
// 🔐 Firebase-dən şifrə sıfırlama funksiyasını və öz auth obyektini import edirik
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase/firebase.config";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  // 💡 Şifrə sıfırlama linkinin uğurla göndərildiyini bildirmək üçün yeni state
  const [successMessage, setSuccessMessage] = useState(""); 

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    } else {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        setEmail(parsed.email || "");
      }
    }
  }, [location.state]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage(""); // Hər dəfə yeni giriş cəhdində köhnə mesajı silirik

    try {
      const resultAction = await dispatch(loginUser({
        email: email.trim(),
        password: password
      }));

      if (loginUser.fulfilled.match(resultAction)) {
        const loggedInUser = resultAction.payload;

        if (loggedInUser.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/");
        }
      } else {
        setError(resultAction.payload || "Email və ya şifrə yanlışdır!");
      }
    } catch (err) {
      console.error("Giriş xətası:", err);
      setError("Giriş zamanı xəta baş verdi.");
    }
  };

  // 🔮 Şifrəni Unutma Funksiyası
  const handleForgotPassword = async () => {
    setError("");
    setSuccessMessage("");

    if (!email.trim()) {
      setError("Please enter your email address first to reset your password.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSuccessMessage("Password reset email sent! Please check your inbox.");
    } catch (err) {
      console.error("Reset xətası:", err.code);
      if (err.code === "auth/user-not-found") {
        setError("No user found with this email address.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError("Error sending reset email. Please try again.");
      }
    }
  };

  return (
    <>
      <div className="pb-[30px]">
        <button onClick={() => navigate("/")} className="cursor-pointer">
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
      </div>

      <p className="text-[28px] font-bold py-3">Log in</p>

      <form onSubmit={handleLogin}>
        <label className="text-sm font-medium">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          readOnly={!!location.state?.email}
          className="block w-full rounded-xl bg-gray-100 border px-4 py-2 my-2 focus:outline-black"
          required
        />

        <div className="flex justify-between items-center mt-3">
          <label className="text-sm font-medium">Password</label>
          {/* ✨ Forgot Password düyməsi */}
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-xs font-semibold text-gray-500 hover:text-black underline cursor-pointer transition-colors"
          >
            Forgot Password?
          </button>
        </div>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          className="block w-full rounded-xl border px-4 py-2 my-2 focus:outline-black"
          required
        />

        {/* ❌ Xəta mesajı */}
        {error && <p className="text-red-500 text-xs font-semibold mt-1">{error}</p>}
        
        {/* Uğur mesajı (Sıfırlama linki göndəriləndə çıxır) */}
        {successMessage && <p className="text-emerald-600 text-xs font-bold mt-1">{successMessage}</p>}

        <button
          type="submit"
          className="w-full py-3 px-6 rounded-full font-semibold my-4 bg-black text-white cursor-pointer active:scale-[0.98] transition-transform"
        >
          Login
        </button>
      </form>
    </>
  );
};

export default Login;