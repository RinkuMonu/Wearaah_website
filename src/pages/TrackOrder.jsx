import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiTruck, FiAlertCircle, FiCheckCircle, FiInfo } from "react-icons/fi";
import { toast } from "react-toastify";
import { useAuth } from "../components/service/AuthContext";

export default function TrackOrder() {
  const { user } = useAuth();

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  // Form States - Guest Tracking (Right Side of Reference)
  const [guestEmail, setGuestEmail] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [guestError, setGuestError] = useState("");
  const [guestSubmitted, setGuestSubmitted] = useState(false);

  // Form States - Registered Customers (Left Side of Reference)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Handle Guest Tracking Submission
  const handleTrackSubmit = (e) => {
    e.preventDefault();
    setGuestError("");

    const cleanOrderNo = orderNumber.trim();
    if (!cleanOrderNo) {
      setGuestError("Please enter your Order Number or Tracking Reference.");
      toast.warn("Please enter your Order Number or Tracking Reference.");
      return;
    }

    // Basic frontend input handling (No API connection or dummy results per requirements)
    setGuestSubmitted(true);
    toast.info(`Looking up order status for: ${cleanOrderNo}`);
  };

  // Handle Registered Customer Sign In Submission
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginError("");

    if (!loginEmail.trim() || !loginPassword.trim()) {
      setLoginError("Please enter both email and password.");
      toast.warn("Please enter both email and password.");
      return;
    }

    toast.info("Signing in to access your order history...");
  };

  return (
    <div className="w-full min-h-[75vh] bg-white font-sans text-neutral-900">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-10">
        
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="text-xs text-neutral-500 mb-6 flex items-center gap-1.5">
          <Link to="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <span className="text-neutral-300">/</span>
          <span className="text-neutral-800 font-medium">Order Status</span>
        </nav>

        {/* Page Heading matching R&B reference */}
        <div className="border-b border-neutral-200 pb-3 mb-8 sm:mb-10">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-900">
            Order Status
          </h1>
        </div>

        {/* Main 2-Column Layout matching R&B Reference Screenshot */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          
          {/* ════════ LEFT COLUMN: REGISTERED CUSTOMERS ════════ */}
          <div className="flex flex-col">
            <h2 className="text-base sm:text-lg font-bold text-neutral-900 mb-1">
              Registered Customers
            </h2>
            <p className="text-xs sm:text-[13px] text-neutral-500 mb-6">
              Sign in to view current order status, and order history
            </p>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {loginError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xs">
                  <FiAlertCircle size={14} className="shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              {/* Email Input */}
              <div>
                <label
                  htmlFor="loginEmail"
                  className="block text-xs font-medium text-neutral-700 mb-1.5"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="loginEmail"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    if (loginError) setLoginError("");
                  }}
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-xs sm:text-sm text-neutral-900 focus:outline-none focus:border-[#08266B] transition-colors"
                  placeholder="name@example.com"
                  autoComplete="email"
                />
              </div>

              {/* Password Input */}
              <div>
                <label
                  htmlFor="loginPassword"
                  className="block text-xs font-medium text-neutral-700 mb-1.5"
                >
                  Password
                </label>
                <input
                  type="password"
                  id="loginPassword"
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    if (loginError) setLoginError("");
                  }}
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-xs sm:text-sm text-neutral-900 focus:outline-none focus:border-[#08266B] transition-colors"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>

              {/* Forgot Password Link */}
              <div className="pt-1">
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    toast.info("Password reset link will be sent to your email.");
                  }}
                  className="text-xs text-neutral-600 hover:text-[#08266B] underline transition-colors"
                >
                  Forgot password?
                </a>
              </div>

              {/* Secure Sign In Button (Solid Blue matching screenshot) */}
              <button
                type="submit"
                className="w-full py-3 bg-[#0090D0] hover:bg-[#007BB0] text-white font-bold text-xs sm:text-sm tracking-wider uppercase transition-colors cursor-pointer shadow-xs mt-2"
              >
                SECURE SIGN IN
              </button>

              {/* Google Login Button */}
              <button
                type="button"
                onClick={() => toast.info("Google sign-in will be available soon.")}
                className="w-full py-2.5 border border-neutral-300 hover:bg-neutral-50 text-neutral-800 font-bold text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2.5 cursor-pointer mt-3"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>LOGIN WITH GOOGLE</span>
              </button>

              {/* Facebook Login Button */}
              <button
                type="button"
                onClick={() => toast.info("Facebook sign-in will be available soon.")}
                className="w-full py-2.5 border border-neutral-300 hover:bg-neutral-50 text-neutral-800 font-bold text-xs tracking-wider uppercase transition-colors flex items-center justify-center gap-2.5 cursor-pointer mt-2"
              >
                <svg className="w-4 h-4 fill-[#1877F2]" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <span>LOGIN WITH FACEBOOK</span>
              </button>
            </form>
          </div>

          {/* ════════ RIGHT COLUMN: GUEST TRACKING (Matches Screenshot) ════════ */}
          <div className="flex flex-col lg:border-l lg:border-neutral-200 lg:pl-16 pt-8 lg:pt-0 border-t border-neutral-200 lg:border-t-0">
            <h2 className="text-base sm:text-lg font-bold text-neutral-900 mb-1">
              Don't have an account?
            </h2>
            <p className="text-xs sm:text-[13px] text-neutral-500 mb-6">
              Enter the Order Number found in your confirmation email. For assistance,{" "}
              <Link to="/faq" className="underline hover:text-[#08266B] transition-colors">
                contact us
              </Link>
            </p>

            <form onSubmit={handleTrackSubmit} className="space-y-4">
              {guestError && (
                <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xs">
                  <FiAlertCircle size={14} className="shrink-0" />
                  <span>{guestError}</span>
                </div>
              )}

              {/* Email Address Field */}
              <div>
                <label
                  htmlFor="guestEmail"
                  className="block text-xs font-medium text-neutral-700 mb-1.5"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="guestEmail"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-xs sm:text-sm text-neutral-900 focus:outline-none focus:border-[#08266B] transition-colors"
                  placeholder="Enter the email used during checkout"
                />
              </div>

              {/* Order Number / Tracking Reference Input Field */}
              <div>
                <label
                  htmlFor="orderNumber"
                  className="block text-xs font-medium text-neutral-700 mb-1.5"
                >
                  Order Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="orderNumber"
                  value={orderNumber}
                  onChange={(e) => {
                    setOrderNumber(e.target.value);
                    if (guestError) setGuestError("");
                  }}
                  className={`w-full px-3.5 py-2.5 bg-white border text-xs sm:text-sm text-neutral-900 focus:outline-none transition-colors ${
                    guestError
                      ? "border-red-400 focus:border-red-500"
                      : "border-neutral-300 focus:border-[#08266B]"
                  }`}
                  placeholder="e.g. WR-108420 or AWB Tracking Reference"
                />
                <p className="text-[11px] text-neutral-400 mt-1">
                  You can find your Order Number in the SMS / confirmation email sent after placing the order.
                </p>
              </div>

              {/* Track Order / View Order Status Button (Outline Style matching screenshot) */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 border-2 border-[#0090D0] text-[#0090D0] hover:bg-[#0090D0] hover:text-white font-bold text-xs sm:text-sm tracking-wider uppercase transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
                >
                  <FiTruck size={16} />
                  <span>VIEW ORDER STATUS</span>
                </button>
              </div>

              {/* Feedback Acknowledgement when Order ID is entered */}
              {guestSubmitted && !guestError && (
                <div className="mt-4 p-4 bg-neutral-50 border border-neutral-200 rounded-xs flex items-start gap-3">
                  <FiInfo size={16} className="text-[#0090D0] mt-0.5 shrink-0" />
                  <div className="text-xs text-neutral-600 leading-relaxed">
                    <p className="font-semibold text-neutral-900 mb-0.5">
                      Order Reference: {orderNumber.trim()}
                    </p>
                    <p>
                      Your tracking request has been received. Live shipment status updates will be displayed here once courier tracking sync is configured.
                    </p>
                  </div>
                </div>
              )}
            </form>
          </div>

        </div>

        {/* Informational Assistance Footer */}
        <div className="mt-14 pt-8 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <div className="flex items-center gap-2">
            <FiCheckCircle className="text-green-600" size={15} />
            <span>Track standard & express deliveries with live courier tracking</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/faq" className="hover:text-black underline transition-colors">
              Delivery FAQs
            </Link>
            <span>•</span>
            <Link to="/shipping-policy" className="hover:text-black underline transition-colors">
              Shipping Policy
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
