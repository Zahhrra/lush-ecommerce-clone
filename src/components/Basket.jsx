import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import {
  removeFromBasket,
  decreaseQuantity,
  updateSize,
  increaseQuantity
} from "./../store/basket.slice";
import { IoMdClose } from "react-icons/io";
import { FaRegTrashCan } from "react-icons/fa6";
import { MdOutlineShoppingBag } from "react-icons/md";

const Basket = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const basket = useSelector((state) => state.basket);
  
  // 1. auth state-indən həm isLoggedIn, həm də user məlumatını çəkirik
  const { isLoggedIn, user } = useSelector((state) => state.auth);
  // İstifadəçi daxil olubsa onun uid-sini, yoxsa null (qonaq) götürürük
  const userUid = isLoggedIn && user ? user.uid : null;

  const [loginModal, setLoginModal] = useState(false);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-20 transition-opacity ${
          isOpen ? "opacity-50 z-70" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => {
          onClose();
          setLoginModal(false);
        }}
      />

      {/* Sidebar */}
      <div className="fixed top-0 right-0 h-full w-[90%] md:w-100 bg-white shadow-lg z-80 transform transition-transform duration-300 ease-in-out translate-x-0">
        {/* Header */}
        <div className="p-4 flex justify-between items-center">
          {!loginModal && (
            <h2 className="text-2xl font-bold">Bag ({basket.length})</h2>
          )}
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-900 text-2xl font-bold cursor-pointer"
            aria-label="Close basket"
          >
            <IoMdClose />
          </button>
        </div>

        {loginModal ? (
          <div className="flex flex-col gap-4 items-center justify-center h-full p-4 text-xl font-bold">
            <button
              onClick={() => navigate("/auth")}
              className="bg-black text-white w-full py-3 rounded-full hover:bg-gray-800 transition"
            >
              Log in or Sign up
            </button>
            <button 
              onClick={() => setLoginModal(false)}
              className="bg-white border w-full py-3 rounded-full hover:bg-gray-50 transition"
            >
              Continue as a Guest
            </button>
          </div>
        ) : (
          <>
            {/* Items */}
            <div
              className={`p-4 space-y-3 h-[calc(100%-180px)] ${
                basket.length === 0
                  ? "flex items-center justify-center"
                  : "overflow-y-auto"
              }`}
            >
              {basket.length === 0 && (
                <div className="flex justify-center items-center text-center flex-col">
                  <MdOutlineShoppingBag className="text-5xl" />
                  <p className="text-2xl font-bold py-3">Your bag is empty</p>
                  <p className="text-[16px]">
                    Sounds like a good time to start shopping!
                  </p>
                </div>
              )}

              {basket.map((item) => (
                <div
                  key={`${item.id}-${item.size || "Default"}`}
                  className="p-3 bg-[#F4F2F4] rounded"
                >
                  {/* Top row */}
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-3">
                      <img className="w-20" src={item.img} alt={item.name} />
                      <div>
                        <p className="font-medium">{item.name}</p>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        // 2. Məhsul silinəndə userUid göndərilir
                        dispatch(
                          removeFromBasket({ id: item.id, size: item.size, userUid })
                        )
                      }
                      className="transition cursor-pointer"
                      aria-label="Delete"
                    >
                      <FaRegTrashCan />
                    </button>
                  </div>

                  {/* Bottom row */}
                  <div className="flex items-center justify-between">
                    <div>
                      {item.availableSizes?.length > 1 ? (
                        <select
                          value={item.size}
                          onChange={(e) => {
                            const selectedSize = item.availableSizes.find(
                              (s) => s.size === e.target.value
                            );
                            if (selectedSize) {
                              // 3. Ölçü dəyişəndə userUid göndərilir
                              dispatch(
                                updateSize({
                                  id: item.id,
                                  oldSize: item.size,
                                  newSize: selectedSize.size,
                                  newPrice: selectedSize.price,
                                  userUid
                                })
                              );
                            }
                          }}
                          className="border border-[#cbcbcb] rounded px-1 py-1"
                        >
                          {item.availableSizes?.map((size) => (
                            <option key={size.size} value={size.size}>
                              {size.size}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-sm border border-[#cbcbcb] rounded px-4 py-1 text-gray-700">
                          {item.size}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          // 4. Sayı azaldanda userUid göndərilir
                          dispatch(
                            decreaseQuantity({ id: item.id, size: item.size, userUid })
                          )
                        }
                        disabled={item.quantity === 1}
                        className="px-3 py-1 border border-[#cbcbcb] rounded cursor-pointer font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        -
                      </button>
                      <span className="border px-3 py-1 rounded border-[#757575]">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          // 5. Sayı artıranda userUid göndərilir
                          dispatch(
                            increaseQuantity({ id: item.id, size: item.size, userUid })
                          )
                        }
                        className="px-3 py-1 border border-[#cbcbcb] rounded cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <div>
                      <span className="font-semibold">
                        £{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-4 bg-white sticky bottom-0">
              <div className="flex justify-between text-lg font-bold mb-3">
                <span>Total</span>
                <span>
                  £
                  {basket
                    .reduce((sum, i) => sum + i.price * i.quantity, 0)
                    .toFixed(2)}
                </span>
              </div>
              <button
                onClick={() => {
                  if (isLoggedIn) {
                    onClose();
                    navigate("/checkout");
                  } else {
                    setLoginModal(true);
                  }
                }}
                className="w-full bg-black text-white py-3 rounded-full text-lg font-semibold cursor-pointer hover:bg-gray-800 transition"
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default Basket;