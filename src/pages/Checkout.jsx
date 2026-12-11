import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { createPortal } from "react-dom";
import { FaChevronRight } from "react-icons/fa";
import { MdOutlineShoppingBag } from "react-icons/md";
import { FaCheckCircle } from "react-icons/fa";
import { clearBasket } from "../store/basket.slice";

// Toast Component
const Toast = ({ message, isVisible }) => {
    if (!isVisible) return null;

    return createPortal(
        <div className={`fixed bottom-8 right-8 z-[9999] transition-all duration-500 transform ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}>
            <div className="bg-green-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 min-w-80 animate-pulse">
                <FaCheckCircle className="text-xl flex-shrink-0" />
                <span className="font-medium">{message}</span>
            </div>
        </div>,
        document.body
    );
};

const Checkout = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const basket = useSelector((state) => state.basket);
    const { user } = useSelector((state) => state.auth);

    const [formStep, setFormStep] = useState("shipping"); // 'shipping' | 'payment' | 'review'
    const [isProcessing, setIsProcessing] = useState(false);
    const [showToast, setShowToast] = useState(false);

    // Shipping Form State
    const [shippingData, setShippingData] = useState({
        firstName: user?.name?.split(" ")[0] || "",
        lastName: user?.name?.split(" ").slice(1).join(" ") || "",
        email: user?.email || "",
        phone: "",
        address: "",
        city: "",
        postcode: "",
        country: "United Kingdom"
    });

    // Payment Form State
    const [paymentData, setPaymentData] = useState({
        cardName: "",
        cardNumber: "",
        expiryDate: "",
        cvv: ""
    });

    const [errors, setErrors] = useState({});

    // Calculate totals
    const subtotal = basket.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingCost = subtotal > 50 ? 0 : 6.99;
    const tax = (subtotal * 0.2).toFixed(2); // 20% VAT
    const total = (parseFloat(subtotal) + parseFloat(shippingCost) + parseFloat(tax)).toFixed(2);

    // Validate shipping form
    const validateShipping = () => {
        const newErrors = {};
        if (!shippingData.firstName.trim()) newErrors.firstName = "First name is required";
        if (!shippingData.lastName.trim()) newErrors.lastName = "Last name is required";
        if (!shippingData.email.trim()) newErrors.email = "Email is required";
        if (!shippingData.phone.trim()) newErrors.phone = "Phone is required";
        if (!shippingData.address.trim()) newErrors.address = "Address is required";
        if (!shippingData.city.trim()) newErrors.city = "City is required";
        if (!shippingData.postcode.trim()) newErrors.postcode = "Postcode is required";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Validate payment form
    const validatePayment = () => {
        const newErrors = {};
        if (!paymentData.cardName.trim()) newErrors.cardName = "Cardholder name is required";
        if (!paymentData.cardNumber.replace(/\s/g, "").match(/^\d{16}$/))
            newErrors.cardNumber = "Card number must be 16 digits";
        if (!paymentData.expiryDate.match(/^\d{2}\/\d{2}$/))
            newErrors.expiryDate = "Format: MM/YY";
        if (!paymentData.cvv.match(/^\d{3,4}$/)) newErrors.cvv = "CVV must be 3-4 digits";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleShippingChange = (e) => {
        const { name, value } = e.target;
        setShippingData((prev) => ({ ...prev, [name]: value }));
        // Clear error for this field
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const handlePaymentChange = (e) => {
        let { name, value } = e.target;

        // Format card number (add spaces every 4 digits)
        if (name === "cardNumber") {
            value = value.replace(/\s/g, "").replace(/(\d{4})/g, "$1 ").trim();
        }

        // Format expiry date
        if (name === "expiryDate") {
            value = value
                .replace(/\D/g, "")
                .replace(/(\d{2})(\d{0,2})/, "$1/$2")
                .slice(0, 5);
        }

        // Limit CVV to 4 digits
        if (name === "cvv") {
            value = value.replace(/\D/g, "").slice(0, 4);
        }

        setPaymentData((prev) => ({ ...prev, [name]: value }));
        // Clear error for this field
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const handleShippingSubmit = (e) => {
        e.preventDefault();
        if (validateShipping()) {
            setFormStep("payment");
        }
    };

    const handlePaymentSubmit = (e) => {
        e.preventDefault();
        if (validatePayment()) {
            setFormStep("review");
        }
    };

    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        setIsProcessing(true);

        // Simulate payment processing (2 saniyə gözləyir)
        setTimeout(() => {
            setIsProcessing(false);

            // ✨ 1. İlk öncə uğurlu bildirişi ekrana gətiririk
            setShowToast(true);

            // ⏳ 2. 3 saniyə gözləyirik (istifadəçi Toast-u rahatca görür)
            setTimeout(() => {
                dispatch(clearBasket()); // 🚀 İndi səbəti təmizləyirik (tam yönlənmə anında)
                navigate("/"); // Və ana səhifəyə gedirik
            }, 3000);

        }, 2000);
    };
    if (basket.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 pt-28 pb-12 md:mt-39 mt-37">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <MdOutlineShoppingBag className="text-6xl mx-auto text-gray-300 mb-4" />
                    <h1 className="text-3xl font-bold mb-4">Your basket is empty</h1>
                    <p className="text-gray-600 mb-8">Add some items before checking out</p>
                    <button
                        onClick={() => navigate("/")}
                        className="bg-black text-white px-8 py-3 rounded-full hover:bg-gray-800 transition"
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <>
            <Toast message="Order placed successfully! Redirecting to home..." isVisible={showToast} />
            <div className="min-h-screen bg-gray-50 pt-28 pb-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Checkout</h1>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Form */}
                        <div className="lg:col-span-2">
                            {/* Progress Steps */}
                            <div className="mb-8 flex items-center gap-4">
                                <div className={`flex items-center gap-2 ${formStep !== "shipping" ? "text-green-600" : "text-black"}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${formStep !== "shipping" ? "bg-green-600 text-white" : "bg-black text-white"
                                        }`}>
                                        1
                                    </div>
                                    <span className="font-semibold hidden sm:inline">Shipping</span>
                                </div>
                                <FaChevronRight className={`text-gray-300 ${formStep === "shipping" ? "opacity-50" : ""}`} />
                                <div className={`flex items-center gap-2 ${formStep === "review" ? "text-green-600" : formStep === "payment" ? "text-black" : "text-gray-400"}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${formStep === "review" ? "bg-green-600 text-white" : formStep === "payment" ? "bg-black text-white" : "bg-gray-300 text-white"
                                        }`}>
                                        2
                                    </div>
                                    <span className="font-semibold hidden sm:inline">Payment</span>
                                </div>
                                <FaChevronRight className={`text-gray-300 ${formStep !== "review" ? "opacity-50" : ""}`} />
                                <div className={`flex items-center gap-2 ${formStep === "review" ? "text-black" : "text-gray-400"}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${formStep === "review" ? "bg-black text-white" : "bg-gray-300 text-white"
                                        }`}>
                                        3
                                    </div>
                                    <span className="font-semibold hidden sm:inline">Review</span>
                                </div>
                            </div>

                            {/* Shipping Form */}
                            {formStep === "shipping" && (
                                <form onSubmit={handleShippingSubmit} className="bg-white rounded-lg shadow-md p-6 sm:p-8">
                                    <h2 className="text-2xl font-bold mb-6">Shipping Address</h2>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                                            <input
                                                type="text"
                                                name="firstName"
                                                value={shippingData.firstName}
                                                onChange={handleShippingChange}
                                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${errors.firstName ? "border-red-500" : "border-gray-300"
                                                    }`}
                                                placeholder="John"
                                            />
                                            {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                                            <input
                                                type="text"
                                                name="lastName"
                                                value={shippingData.lastName}
                                                onChange={handleShippingChange}
                                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${errors.lastName ? "border-red-500" : "border-gray-300"
                                                    }`}
                                                placeholder="Doe"
                                            />
                                            {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={shippingData.email}
                                            onChange={handleShippingChange}
                                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${errors.email ? "border-red-500" : "border-gray-300"
                                                }`}
                                            placeholder="john@example.com"
                                        />
                                        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                                    </div>

                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={shippingData.phone}
                                            onChange={handleShippingChange}
                                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${errors.phone ? "border-red-500" : "border-gray-300"
                                                }`}
                                            placeholder="+44 20 1234 5678"
                                        />
                                        {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                                    </div>

                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                                        <input
                                            type="text"
                                            name="address"
                                            value={shippingData.address}
                                            onChange={handleShippingChange}
                                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${errors.address ? "border-red-500" : "border-gray-300"
                                                }`}
                                            placeholder="123 Main Street"
                                        />
                                        {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                                            <input
                                                type="text"
                                                name="city"
                                                value={shippingData.city}
                                                onChange={handleShippingChange}
                                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${errors.city ? "border-red-500" : "border-gray-300"
                                                    }`}
                                                placeholder="London"
                                            />
                                            {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Postcode *</label>
                                            <input
                                                type="text"
                                                name="postcode"
                                                value={shippingData.postcode}
                                                onChange={handleShippingChange}
                                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${errors.postcode ? "border-red-500" : "border-gray-300"
                                                    }`}
                                                placeholder="SW1A 1AA"
                                            />
                                            {errors.postcode && <p className="text-red-500 text-sm mt-1">{errors.postcode}</p>}
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                                        <select
                                            name="country"
                                            value={shippingData.country}
                                            onChange={handleShippingChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                                        >
                                            <option>United Kingdom</option>
                                            <option>United States</option>
                                            <option>Canada</option>
                                            <option>Australia</option>
                                            <option>France</option>
                                            <option>Germany</option>
                                            <option>Other</option>
                                        </select>
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition"
                                    >
                                        Continue to Payment
                                    </button>
                                </form>
                            )}

                            {/* Payment Form */}
                            {formStep === "payment" && (
                                <form onSubmit={handlePaymentSubmit} className="bg-white rounded-lg shadow-md p-6 sm:p-8">
                                    <h2 className="text-2xl font-bold mb-6">Payment Details</h2>

                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name *</label>
                                        <input
                                            type="text"
                                            name="cardName"
                                            value={paymentData.cardName}
                                            onChange={handlePaymentChange}
                                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black ${errors.cardName ? "border-red-500" : "border-gray-300"
                                                }`}
                                            placeholder="John Doe"
                                        />
                                        {errors.cardName && <p className="text-red-500 text-sm mt-1">{errors.cardName}</p>}
                                    </div>

                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Card Number *</label>
                                        <input
                                            type="text"
                                            name="cardNumber"
                                            value={paymentData.cardNumber}
                                            onChange={handlePaymentChange}
                                            maxLength="19"
                                            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black font-mono ${errors.cardNumber ? "border-red-500" : "border-gray-300"
                                                }`}
                                            placeholder="4111 1111 1111 1111"
                                        />
                                        {errors.cardNumber && <p className="text-red-500 text-sm mt-1">{errors.cardNumber}</p>}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date *</label>
                                            <input
                                                type="text"
                                                name="expiryDate"
                                                value={paymentData.expiryDate}
                                                onChange={handlePaymentChange}
                                                maxLength="5"
                                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black font-mono ${errors.expiryDate ? "border-red-500" : "border-gray-300"
                                                    }`}
                                                placeholder="MM/YY"
                                            />
                                            {errors.expiryDate && <p className="text-red-500 text-sm mt-1">{errors.expiryDate}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">CVV *</label>
                                            <input
                                                type="text"
                                                name="cvv"
                                                value={paymentData.cvv}
                                                onChange={handlePaymentChange}
                                                maxLength="4"
                                                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black font-mono ${errors.cvv ? "border-red-500" : "border-gray-300"
                                                    }`}
                                                placeholder="123"
                                            />
                                            {errors.cvv && <p className="text-red-500 text-sm mt-1">{errors.cvv}</p>}
                                        </div>
                                    </div>

                                    <div className="flex gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setFormStep("shipping")}
                                            className="flex-1 border-2 border-black text-black py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="submit"
                                            className="flex-1 bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition"
                                        >
                                            Review Order
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* Review Order */}
                            {formStep === "review" && (
                                <form onSubmit={handlePlaceOrder} className="bg-white rounded-lg shadow-md p-6 sm:p-8">
                                    <h2 className="text-2xl font-bold mb-6">Review Your Order</h2>

                                    {/* Shipping Summary */}
                                    <div className="mb-6 pb-6 border-b border-gray-200">
                                        <h3 className="font-semibold text-lg mb-3">Shipping Address</h3>
                                        <p className="text-gray-700">
                                            {shippingData.firstName} {shippingData.lastName}
                                            <br />
                                            {shippingData.address}
                                            <br />
                                            {shippingData.city}, {shippingData.postcode}
                                            <br />
                                            {shippingData.country}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setFormStep("shipping")}
                                            className="text-blue-600 hover:underline mt-3 text-sm"
                                        >
                                            Edit Address
                                        </button>
                                    </div>

                                    {/* Payment Summary */}
                                    <div className="mb-6 pb-6 border-b border-gray-200">
                                        <h3 className="font-semibold text-lg mb-3">Payment Method</h3>
                                        <p className="text-gray-700">
                                            {paymentData.cardName}
                                            <br />
                                            Card ending in {paymentData.cardNumber.slice(-4)}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setFormStep("payment")}
                                            className="text-blue-600 hover:underline mt-3 text-sm"
                                        >
                                            Edit Payment
                                        </button>
                                    </div>

                                    <div className="flex gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setFormStep("payment")}
                                            className="flex-1 border-2 border-black text-black py-3 rounded-lg font-semibold hover:bg-gray-50 transition"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isProcessing}
                                            className={`flex-1 text-white py-3 rounded-lg font-semibold transition ${isProcessing
                                                ? "bg-gray-400 cursor-not-allowed"
                                                : "bg-black hover:bg-gray-800"
                                                }`}
                                        >
                                            {isProcessing ? "Processing..." : "Place Order"}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* Order Summary Sidebar */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-lg shadow-md p-6 sticky top-32">
                                <h3 className="text-xl font-bold mb-4">Order Summary</h3>

                                <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
                                    {basket.map((item) => (
                                        <div key={`${item.id}-${item.size}`} className="flex gap-3 pb-3 border-b border-gray-200">
                                            <img src={item.img} alt={item.name} className="w-16 h-16 object-cover rounded" />
                                            <div className="flex-1">
                                                <p className="font-medium text-sm">{item.name}</p>
                                                <p className="text-xs text-gray-500">Size: {item.size}</p>
                                                <p className="text-xs text-gray-700">Qty: {item.quantity}</p>
                                                <p className="font-semibold text-sm">£{(item.price * item.quantity).toFixed(2)}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-3 border-t border-gray-200 pt-4">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Subtotal</span>
                                        <span>£{subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">
                                            Shipping {shippingCost === 0 && <span className="text-green-600">(FREE)</span>}
                                        </span>
                                        <span>£{shippingCost.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Tax (20% VAT)</span>
                                        <span>£{tax}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-lg border-t border-gray-200 pt-3">
                                        <span>Total</span>
                                        <span>£{total}</span>
                                    </div>
                                </div>

                                {shippingCost === 0 && (
                                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-sm text-green-700">
                                        ✓ Free shipping on orders over £50
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Checkout;
