import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiBriefcase,
  FiCheckCircle,
  FiCreditCard,
  FiFileText,
  FiGlobe,
  FiLock,
  FiMail,
  FiPhone,
  FiShield,
  FiSmartphone,
} from "react-icons/fi";
import {
  MdAccountBalance,
  MdSecurity,
  MdVerifiedUser,
  MdWallet,
} from "react-icons/md";

const SUPPORT_EMAIL =
  import.meta.env.VITE_SUPPORT_EMAIL || "wearaahsupport@gmail.com";
const SUPPORT_PHONE =
  import.meta.env.VITE_SUPPORT_PHONE || "+91 83062 16137";

const SHOPPING_METHODS = [
  {
    id: "UPI",
    title: "UPI",
    subtitle: "Google Pay, PhonePe, Paytm & More",
    icon: FiSmartphone,
    badge: "Instant",
    details:
      "Pay directly from your preferred UPI app including Google Pay, PhonePe, Paytm, or any BHIM-compatible UPI app. During checkout, Zaakpay securely processes your UPI QR or UPI ID request and confirms your order after server verification.",
    highlights: ["Google Pay", "PhonePe", "Paytm", "UPI ID & Dynamic QR"],
  },
  {
    id: "CARD",
    title: "Credit / Debit Cards",
    subtitle: "Visa, Mastercard & RuPay",
    icon: FiCreditCard,
    badge: "3D Secure",
    details:
      "All major domestic and international Visa, Mastercard, and RuPay Credit and Debit Cards are accepted through Zaakpay's PCI-DSS compliant hosted payment interface with 3D Secure / OTP verification.",
    highlights: ["Visa", "Mastercard", "RuPay", "OTP / 3D Secure"],
  },
  {
    id: "NETBANKING",
    title: "Net Banking",
    subtitle: "All Major Indian Banks",
    icon: MdAccountBalance,
    badge: "Bank Portal",
    details:
      "Complete your purchase directly through your bank's official net banking portal via Zaakpay's secure bank selection interface across leading Indian public and private sector banks.",
    highlights: ["HDFC Bank", "ICICI Bank", "SBI", "Axis & Kotak"],
  },
  {
    id: "WALLET",
    title: "Wallets",
    subtitle: "Mobikwik, Paytm & More",
    icon: MdWallet,
    badge: "Fast Pay",
    details:
      "Use supported digital wallets such as Paytm Wallet, Mobikwik, and other integrated wallet providers on Zaakpay's encrypted checkout gateway.",
    highlights: ["Paytm Wallet", "Mobikwik", "Instant Confirmation"],
  },
  {
    id: "COD",
    title: "Cash on Delivery",
    subtitle: "Pay When Your Order Arrives",
    icon: MdVerifiedUser,
    badge: "COD",
    details:
      "Pay in cash at your doorstep when your Wearaah order is delivered. COD orders remain in Pending Payment status until cash is collected upon delivery.",
    highlights: ["Doorstep Payment", "No Extra COD Fee"],
  },
];

const SECURITY_FEATURES = [
  {
    icon: FiLock,
    title: "256-Bit SSL Encryption",
    desc: "Every payment session is protected with end-to-end TLS/SSL encryption.",
  },
  {
    icon: MdSecurity,
    title: "Zaakpay Hosted Gateway",
    desc: "Online payments are processed safely via Zaakpay's PCI-DSS compliant gateway.",
  },
  {
    icon: FiShield,
    title: "Zero Card Storage",
    desc: "Wearaah never stores your card numbers, CVV, UPI PIN, or banking passwords.",
  },
  {
    icon: FiCheckCircle,
    title: "Verified Confirmation",
    desc: "Orders are marked paid only after backend signature and gateway callback verification.",
  },
];

const FRANCHISE_STEPS = [
  {
    step: "01",
    title: "Submit Franchise Enquiry",
    desc: "Complete the official Franchise Enquiry Form with your contact details and preferred location. No upfront payment is required at this stage.",
  },
  {
    step: "02",
    title: "Review & Official Approval",
    desc: "Our franchise team evaluates your enquiry, discusses store requirements and commercial terms with you, and issues formal approval.",
  },
  {
    step: "03",
    title: "Verified Payment Instructions",
    desc: "Only after franchise application approval and agreement confirmation will our authorized team share official payment instructions and settlement methods.",
  },
];

export default function PaymentInfo() {
  const [selectedId, setSelectedId] = useState("UPI");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const activeMethod =
    SHOPPING_METHODS.find((m) => m.id === selectedId) || SHOPPING_METHODS[0];

  return (
    <div className="w-full min-h-[75vh] bg-[#F7F6F2] text-[#242424] font-sans">
      {/* ─── EDITORIAL HEADER ─── */}
      <section className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-10 sm:py-20 px-4 sm:px-6 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-[11px] uppercase tracking-[0.18em] text-[#5A5A5A] mb-6 flex items-center gap-2"
          >
            <Link to="/" className="hover:text-[#102A55] transition-colors">
              Home
            </Link>
            <span className="text-[#CBD5E1]">/</span>
            <span className="text-[#102A55] font-semibold">
              Payment Information
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55] inline-flex items-center gap-2">
                <FiLock size={12} />
                <span>Official Payment Guide</span>
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-[#1E1E1E] tracking-tight leading-[1.06]">
                Secure &amp; Easy Payments.
              </h1>
            </div>
            <div className="lg:col-span-5 space-y-5">
              <p className="text-sm sm:text-base text-[#5A5A5A] font-light leading-relaxed">
                Everything you need to know about supported payment methods for
                online Wearaah shopping orders and official Wearaah franchise
                enquiries.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
                <a
                  href="#online-shopping-payments"
                  className="px-5 py-2.5 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors text-center"
                >
                  A. Online Shopping Payments
                </a>
                <a
                  href="#franchise-payments"
                  className="px-5 py-2.5 bg-white border border-[#EAEAEA] hover:border-[#102A55] text-[#1E1E1E] hover:text-[#102A55] text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors text-center"
                >
                  B. Franchise Payments
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-20 space-y-12 sm:space-y-16">
        {/* ═══════════════════════════════════════════════════════════════ */}
        {/* SECTION A: ONLINE SHOPPING PAYMENTS                            */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <section id="online-shopping-payments" className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAEAEA] pb-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                Section A &bull; Customer Orders
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#1E1E1E] mt-1.5">
                Online Shopping Payments
              </h2>
              <p className="text-xs sm:text-sm text-[#5A5A5A] font-light mt-1.5">
                Supported payment methods available during Wearaah product
                checkout.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#102A55]">
              <FiLock size={13} />
              <span>Powered by Zaakpay</span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Payment Method Selector */}
            <div className="lg:col-span-5 space-y-3">
              {SHOPPING_METHODS.map((method) => {
                const Icon = method.icon;
                const isSelected = selectedId === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedId(method.id)}
                    className={`w-full text-left p-4 sm:p-5 border transition-colors duration-200 flex items-center gap-4 cursor-pointer ${
                      isSelected
                        ? "bg-[#102A55] text-white border-[#102A55]"
                        : "bg-white text-[#1E1E1E] border-[#EAEAEA] hover:border-[#102A55]/50"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-white/10 border-white/20 text-white"
                          : "bg-[#F7F6F2] border-[#EAEAEA] text-[#102A55]"
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-sm font-semibold">
                          {method.title}
                        </span>
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 ${
                            isSelected
                              ? "bg-white/15 text-white"
                              : "bg-[#F7F6F2] border border-[#EAEAEA] text-[#102A55]"
                          }`}
                        >
                          {method.badge}
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-1 font-light ${
                          isSelected ? "text-white/80" : "text-[#5A5A5A]"
                        }`}
                      >
                        {method.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right: Selected Method Informational Panel */}
            <div className="lg:col-span-7 bg-white border border-[#EAEAEA] p-5 sm:p-9 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#EAEAEA]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                    Payment Option Details
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#1E1E1E] mt-1">
                    {activeMethod.title}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#F7F6F2] border border-[#EAEAEA] text-[#102A55] text-[11px] font-semibold uppercase tracking-[0.14em]">
                  <FiCheckCircle size={13} />
                  <span>
                    {activeMethod.id === "COD"
                      ? "Doorstep Collection"
                      : "Zaakpay Gateway"}
                  </span>
                </span>
              </div>

              <p className="text-sm text-[#5A5A5A] font-light leading-relaxed">
                {activeMethod.details}
              </p>

              <div className="flex flex-wrap gap-2">
                {activeMethod.highlights.map((tag) => (
                  <span
                    key={tag}
                    className="px-3.5 py-1.5 bg-[#F7F6F2] border border-[#EAEAEA] text-xs font-medium text-[#102A55]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="p-4 sm:p-5 bg-[#F7F6F2] border-l-2 border-[#102A55] flex items-start gap-3 text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
                <FiShield className="shrink-0 mt-0.5 text-[#102A55]" size={16} />
                <span>
                  This page is informational only. Online payments are initiated
                  only when you place an order from Checkout, and confirmed only
                  after Zaakpay backend/webhook verification.
                </span>
              </div>
            </div>
          </div>

          {/* Security Grid */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
              Payment Protection
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#1E1E1E] mt-1 mb-6">
              Online Payment Security Standards
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {SECURITY_FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-5 bg-[#F7F6F2] border border-[#EAEAEA] space-y-3"
                  >
                    <div className="w-10 h-10 bg-white border border-[#EAEAEA] text-[#102A55] flex items-center justify-center">
                      <Icon size={17} />
                    </div>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1E1E]">
                      {item.title}
                    </h4>
                    <p className="text-xs text-[#5A5A5A] font-light leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════════ */}
        {/* SECTION B: FRANCHISE PAYMENTS                                  */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <section
          id="franchise-payments"
          className="bg-white border border-[#EAEAEA] p-5 sm:p-10 space-y-8"
        >
          {/* Architectural Header Strip */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAEAEA] pb-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 bg-[#F7F6F2] border border-[#EAEAEA] text-[#102A55] flex items-center justify-center shrink-0">
                <FiBriefcase size={20} />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                  Section B &bull; Business &amp; Store Partnerships
                </p>
                <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#1E1E1E] mt-1">
                  Franchise Payments
                </h2>
              </div>
            </div>
            <span className="px-4 py-1.5 bg-[#F7F6F2] border border-[#102A55]/25 text-[#102A55] text-[11px] font-semibold uppercase tracking-[0.16em]">
              No Immediate Online Payment
            </span>
          </div>

          {/* Important Clarification Banner */}
          <div className="p-5 bg-[#F7F6F2] border-l-2 border-[#102A55] flex items-start gap-3.5">
            <FiFileText className="text-[#102A55] shrink-0 mt-0.5" size={18} />
            <div className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
              <strong className="font-semibold text-[#1E1E1E]">
                Submitting a franchise enquiry is completely free:
              </strong>{" "}
              Franchise applicants are{" "}
              <strong className="font-semibold text-[#1E1E1E]">not</strong>{" "}
              required to make any online payment when submitting an enquiry.
              All commercial terms and verified payment instructions are shared
              only after official application review and approval by the Wearaah
              franchise team.
            </div>
          </div>

          {/* 3-Step Franchise Payment Process */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55] mb-4">
              Franchise Payment Process
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {FRANCHISE_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-6 bg-[#F7F6F2] border border-[#EAEAEA] space-y-3"
                >
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#102A55]">
                    Step {item.step}
                  </span>
                  <h4 className="text-sm sm:text-base font-semibold text-[#1E1E1E]">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Available Payment Methods After Approval & Contact Assistance */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 sm:p-7 border border-[#EAEAEA] bg-white space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#102A55]">
                Payment Instructions After Approval
              </h3>
              <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
                Once your franchise application is approved and formal onboarding
                begins, our authorized team provides official settlement details
                and accepted payment modes (such as verified corporate bank
                transfers or officially authorized payment channels) directly
                with your agreement documentation.
              </p>
              <div className="pt-2 flex items-start gap-2 text-xs text-[#102A55] font-medium">
                <FiShield className="shrink-0 mt-0.5" size={14} />
                <span>
                  Always verify payment instructions directly with our official
                  support team before initiating any franchise-related transfer.
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-7 border border-[#EAEAEA] bg-[#F7F6F2] space-y-4">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#102A55]">
                Franchise Payment Assistance
              </h3>
              <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
                Have questions about franchise onboarding or payment
                verification? Reach out through our official channels:
              </p>
              <div className="space-y-2.5 text-xs sm:text-sm">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="flex items-center gap-2.5 text-[#1E1E1E] hover:text-[#102A55] font-medium transition-colors"
                >
                  <FiMail className="text-[#102A55] shrink-0" size={15} />
                  <span>{SUPPORT_EMAIL}</span>
                </a>
                <a
                  href={`tel:${SUPPORT_PHONE.replace(/\s+/g, "")}`}
                  className="flex items-center gap-2.5 text-[#1E1E1E] hover:text-[#102A55] font-medium transition-colors"
                >
                  <FiPhone className="text-[#102A55] shrink-0" size={15} />
                  <span>{SUPPORT_PHONE}</span>
                </a>
              </div>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/franchise"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
                >
                  <span>Submit Franchise Enquiry</span>
                  <FiArrowRight size={14} />
                </Link>
                <Link
                  to="/contact-us"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#1E1E1E]/25 hover:border-[#102A55] bg-white text-[#1E1E1E] hover:text-[#102A55] text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
                >
                  <span>Contact Support</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Navigation */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-2 border-t border-[#EAEAEA]">
          <Link
            to="/mens"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
          >
            <FiArrowLeft size={14} />
            <span>Back to Shopping</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-[#1E1E1E]/25 hover:border-[#102A55] bg-white text-[#1E1E1E] hover:text-[#102A55] text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
          >
            <FiGlobe size={14} />
            <span>Return to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
