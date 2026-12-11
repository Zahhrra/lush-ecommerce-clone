import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { registerUser } from "../store/auth.slice";
import { useDispatch } from "react-redux";

const Register = () => {
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    }
  }, [location.state]);


  const handleNext = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!agreeTerms) newErrors.terms = "You must agree to the newsletter.";
    if (!agreePrivacy)
      newErrors.privacy = "You must agree to the terms and privacy notice.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setStep(2);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrors({});

    try {
      // 🚀 Yeni yaradılan registerUser Thunk-ını çağırırıq
      // Firebase-ə email, password və ad (opsional) göndəririk
      const resultAction = await dispatch(registerUser({
        email: email.trim(),
        password: password,
        name: email.split('@')[0] // Müvəqqəti olaraq emailin ön hissəsini ad qoyuruq
      }));

      // Thunk uğurla başa çatdısa (fulfilled)
      if (registerUser.fulfilled.match(resultAction)) {
        navigate("/"); // Müştərini ana səhifəyə yönləndiririk
      } else {
        // Əgər Firebase xəta qaytardısa (məsələn: şifrə zəifdir və ya email artıq var)
        setErrors({ password: resultAction.payload || "Qeydiyyat zamanı xəta baş verdi!" });
      }
    } catch (err) {
      console.error("Qeydiyyat xətası:", err);
      setErrors({ password: "Gözlənilməz xəta baş verdi, yenidən yoxlayın." });
    }
  };

  return (
    <>
      <div className="pb-[30px]">
        <button className="cursor-pointer">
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

      <p className="text-[28px] font-bold py-3">
        Sign up
      </p>

      <form onSubmit={step === 1 ? handleNext : handleRegister}>
        <label htmlFor="email">Email</label>
        <input
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="block w-full rounded-xl bg-white border border-[#757575] px-4 py-2 my-1"
          placeholder="Enter email address"
          type="email"
          required
          readOnly={step === 2}
        />

        {step === 1 && (
          <>
            <div className="flex items-center my-2">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={() => setAgreeTerms(!agreeTerms)}
                className="mr-2"
              />
              <label>Sign up to the #LushCommunity newsletter.</label>
            </div>
            {errors.terms && (
              <p className="text-red-500 text-sm">{errors.terms}</p>
            )}

            <div className="flex items-center my-2">
              <input
                type="checkbox"
                checked={agreePrivacy}
                onChange={() => setAgreePrivacy(!agreePrivacy)}
                className="mr-2"
              />
              <label>
                By signing up you agree to our{" "}
                <a href="" className="underline">
                  terms and conditions
                </a>{" "}
                and{" "}
                <a href="" className="underline">
                  privacy notice
                </a>
              </label>
            </div>
            {errors.privacy && (
              <p className="text-red-500 text-sm">{errors.privacy}</p>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="block w-full rounded-xl bg-white border border-[#757575] px-4 py-2 my-1"
              required
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password}</p>
            )}
          </>
        )}

        <button
          type="submit"
          className={`w-full py-3 px-6 rounded-full font-semibold my-3 ${step === 1 && (!agreeTerms || !agreePrivacy)
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-black text-white cursor-pointer"
            }`}
        >
          Next
        </button>
      </form>
    </>
  );
};

export default Register;
