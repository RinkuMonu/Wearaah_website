import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { FaFacebookF, FaInstagram } from "react-icons/fa6";
import { FiArrowUp, FiCheck } from "react-icons/fi";
import { useAuth } from "../service/AuthContext";
import { openCookieSettings } from "../../utils/cookieConsent";

const footerColumnVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Footer() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("idle"); // idle | loading | success
  const { user, loading: authLoading } = useAuth();
  const isAuthenticated = Boolean(
    user?.user || user || (authLoading && localStorage.getItem("token"))
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleTrackOrderClick = (e) => {
    scrollToTop();
    if (!isAuthenticated) {
      e.preventDefault();
      navigate("/login?redirect=/track-order");
    }
  };

  const handleReturnOrderClick = (e) => {
    scrollToTop();
    if (!isAuthenticated) {
      e.preventDefault();
      navigate("/login?redirect=/return-order");
    }
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return;
    setNewsletterStatus("loading");
    setTimeout(() => {
      setNewsletterStatus("success");
      setNewsletterEmail("");
      setTimeout(() => setNewsletterStatus("idle"), 3500);
    }, 650);
  };

  return (
    <footer className="w-full bg-[#F8F9FA] text-neutral-800 font-sans border-t border-neutral-200 select-none overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-12 sm:pt-16 pb-10">
        
        {/* ─── 1. MAIN FOUR COLUMNS (Staggered Reveal) ─── */}
        <motion.div
          initial={prefersReducedMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.08 } },
          }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-10 lg:gap-14 pb-12 sm:pb-14"
        >
          
          {/* Column 1: DISCOVER WEARAAH */}
          <motion.div variants={prefersReducedMotion ? undefined : footerColumnVariants}>
            <h4 className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.14em] text-neutral-700 mb-4 sm:mb-5">
              DISCOVER WEARAAH
            </h4>
            <ul className="space-y-2.5 sm:space-y-3 text-[13px] sm:text-[14px] text-neutral-800 font-normal">
              <li>
                <Link
                  to="/our-story"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  to="/store-locator"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Store Locator
                </Link>
              </li>
              <li>
                <Link
                  to="/franchise-opportunity"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Become a Franchise Partner
                </Link>
              </li>
            </ul>
          </motion.div>

          {/* Column 2: CUSTOMER SUPPORT */}
          <motion.div variants={prefersReducedMotion ? undefined : footerColumnVariants}>
            <h4 className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.14em] text-neutral-700 mb-4 sm:mb-5">
              CUSTOMER SUPPORT
            </h4>
            <ul className="space-y-2.5 sm:space-y-3 text-[13px] sm:text-[14px] text-neutral-800 font-normal">
              <li>
                <Link
                  to="/contact-us"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  to="/track-order"
                  onClick={handleTrackOrderClick}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link
                  to="/tracking-partner"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Tracking Partner
                </Link>
              </li>
              <li>
                <Link
                  to="/return-order"
                  onClick={handleReturnOrderClick}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Return Your Order
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  FAQs
                </Link>
              </li>
            </ul>
          </motion.div>

          {/* Column 3: INFORMATION */}
          <motion.div variants={prefersReducedMotion ? undefined : footerColumnVariants}>
            <h4 className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.14em] text-neutral-700 mb-4 sm:mb-5">
              INFORMATION
            </h4>
            <ul className="space-y-2.5 sm:space-y-3 text-[13px] sm:text-[14px] text-neutral-800 font-normal">
              <li>
                <Link
                  to="/privacy"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link
                  to="/shipping-policy"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/refund"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="hover:text-[#102A55] transition-colors block text-left cursor-pointer"
                >
                  Cookie Settings
                </button>
              </li>
            </ul>
          </motion.div>

          {/* Column 4: MEN */}
          <motion.div variants={prefersReducedMotion ? undefined : footerColumnVariants}>
            <h4 className="text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.14em] text-[#102A55] mb-4 sm:mb-5">
              MEN
            </h4>
            <ul className="space-y-2.5 sm:space-y-3 text-[13px] sm:text-[14px] text-neutral-800 font-normal">
              <li>
                <Link
                  to="/mens?category=topwear"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Topwear
                </Link>
              </li>
              <li>
                <Link
                  to="/productlist?search=Jeans"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Bottomwear
                </Link>
              </li>
              <li>
                <Link
                  to="/mens?category=jackets"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Jackets &amp; Outerwear
                </Link>
              </li>
              <li>
                <Link
                  to="/mens?category=trousers"
                  onClick={scrollToTop}
                  className="hover:text-[#102A55] transition-colors block"
                >
                  Trousers &amp; Chinos
                </Link>
              </li>
            </ul>
          </motion.div>

        </motion.div>

        {/* ─── NEWSLETTER BAR ─── */}
        <div className="border-t border-white/15 py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-200">
              JOIN THE WEARAAH EDIT
            </p>
            <p className="text-xs text-white/80 mt-1">
              Early access to new menswear drops, seasonal edits, and private offers.
            </p>
          </div>
          <form
            onSubmit={handleNewsletterSubmit}
            className="w-full md:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-2"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              disabled={newsletterStatus === "loading"}
              className="w-full sm:w-64 px-4 py-2.5 rounded-full bg-white text-[#102A55] placeholder:text-neutral-400 text-xs outline-none border border-white/20"
            />
            <button
              type="submit"
              disabled={newsletterStatus === "loading"}
              className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-blue-50 text-[#102A55] text-xs font-bold uppercase tracking-[0.14em] transition-all duration-250 hover:-translate-y-0.5 active:scale-95 disabled:opacity-70 cursor-pointer min-w-[118px]"
            >
              {newsletterStatus === "loading" ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-[#102A55] border-t-transparent rounded-full animate-spin" />
                  <span>Joining</span>
                </>
              ) : newsletterStatus === "success" ? (
                <motion.span
                  initial={prefersReducedMotion ? false : { scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex items-center gap-1 text-emerald-700"
                >
                  <FiCheck size={14} />
                  <span>Subscribed</span>
                </motion.span>
              ) : (
                <span>Subscribe</span>
              )}
            </button>
          </form>
        </div>

        {/* ─── 2. SOCIAL MEDIA & SECURE PAYMENT BAR ─── */}
        <div className="border-t border-neutral-200/90 pt-8 sm:pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-8">
          
          {/* Left: Follow Us on Social Media */}
          <div>
            <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-neutral-600 mb-3">
              FOLLOW US ON SOCIAL MEDIA
            </p>
            <div className="flex items-center gap-4">
              <svg width="0" height="0" className="absolute" aria-hidden="true">
                <defs>
                  <linearGradient id="wearaah-ig-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f09433" />
                    <stop offset="25%" stopColor="#e6683c" />
                    <stop offset="50%" stopColor="#dc2743" />
                    <stop offset="75%" stopColor="#cc2366" />
                    <stop offset="100%" stopColor="#bc1888" />
                  </linearGradient>
                </defs>
              </svg>
              <a
                href="https://www.facebook.com/share/1KUqJy9e25/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1877F2] transition-all duration-300 ease-out hover:-translate-y-1 hover:rotate-6 hover:scale-110 p-1.5 cursor-pointer"
                aria-label="Facebook"
              >
                <FaFacebookF size={18} />
              </a>
              <a
                href="https://www.instagram.com/wearaah_com/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-all duration-300 ease-out hover:-translate-y-1 hover:-rotate-6 hover:scale-110 p-1.5 cursor-pointer"
                aria-label="Instagram"
              >
                <FaInstagram size={20} style={{ fill: "url(#wearaah-ig-gradient)" }} />
              </a>
            </div>
          </div>

          {/* Right: Secure Payment */}
          <div className="sm:text-right">
            <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-neutral-600 mb-3">
              SECURE PAYMENT
            </p>
            <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
              {/* Google Pay */}
              <Link
                to="/payment-info"
                onClick={scrollToTop}
                className="w-14 sm:w-16 h-8 sm:h-9 bg-white border border-neutral-200 rounded flex items-center justify-center px-1 shadow-2xs hover:border-[#102A55] hover:scale-105 transition-all cursor-pointer"
                title="Google Pay — View Secure Payment Options"
                aria-label="Google Pay — View Secure Payment Information"
              >
                <div className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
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
                  <span className="text-[11px] font-semibold text-neutral-700 tracking-tight">
                    Pay
                  </span>
                </div>
              </Link>

              {/* Mastercard */}
              <Link
                to="/payment-info"
                onClick={scrollToTop}
                className="w-14 sm:w-16 h-8 sm:h-9 bg-white border border-neutral-200 rounded flex items-center justify-center px-2 shadow-2xs hover:border-[#102A55] hover:scale-105 transition-all cursor-pointer"
                title="Mastercard — View Secure Payment Options"
                aria-label="Mastercard — View Secure Payment Information"
              >
                <svg className="h-5 w-auto" viewBox="0 0 36 24" fill="none">
                  <circle cx="13" cy="12" r="9" fill="#EB001B" />
                  <circle cx="23" cy="12" r="9" fill="#F79E1B" fillOpacity="0.9" />
                  <path
                    d="M18 5.64a9 9 0 0 1 0 12.72 9 9 0 0 1 0-12.72z"
                    fill="#FF5F00"
                  />
                </svg>
              </Link>

              {/* Visa */}
              <Link
                to="/payment-info"
                onClick={scrollToTop}
                className="w-14 sm:w-16 h-8 sm:h-9 bg-white border border-neutral-200 rounded flex items-center justify-center px-2 shadow-2xs hover:border-[#102A55] hover:scale-105 transition-all cursor-pointer"
                title="Visa — View Secure Payment Options"
                aria-label="Visa — View Secure Payment Information"
              >
                <span className="text-[13px] font-black italic tracking-widest text-[#1A1F71] font-sans">
                  VISA
                </span>
              </Link>
            </div>
          </div>

        </div>

        {/* ─── 3. COPYRIGHT BAR & BACK TO TOP ─── */}
        <div className="pt-6 sm:pt-8 border-t border-white/20 mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[12px] sm:text-[13px] text-white/90 font-normal">
            &copy; 2026 <strong className="font-bold text-white">Wearaah</strong>.
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="group inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-white/25 bg-white/10 hover:bg-white hover:text-[#102A55] text-white text-[11px] font-semibold uppercase tracking-[0.14em] transition-all duration-250 hover:-translate-y-0.5 cursor-pointer"
          >
            <span>Back to Top</span>
            <FiArrowUp
              size={13}
              className="transition-transform duration-250 group-hover:-translate-y-0.5"
            />
          </button>
        </div>

      </div>
    </footer>
  );
}
