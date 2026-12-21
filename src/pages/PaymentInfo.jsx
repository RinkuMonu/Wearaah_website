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
    <div className="min-h-screen bg-[#F0F5FC] text-neutral-900">
      {/* ─── TOP HERO HEADER ─── */}
      <section className="bg-[#102A55] text-white border-b border-white/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <Link
              to="/mens"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium uppercase tracking-[0.14em] text-blue-100 hover:text-white transition-colors"
            >
              <FiArrowLeft size={15} />
              <span>Back to Shopping</span>
            </Link>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold tracking-wider uppercase shadow-xs">
              <FiLock size={12} />
              <span>Official Payment Guide</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[0.08em] uppercase text-white">
            SECURE &amp; EASY PAYMENTS
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-blue-100/90 max-w-2xl leading-relaxed">
            Everything you need to know about supported payment methods for online
            Wearaah shopping orders and official Wearaah franchise enquiries.
          </p>

          {/* Section Quick-Jump Pills */}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#online-shopping-payments"
              className="px-4 py-2 rounded-lg bg-white text-[#102A55] text-xs font-bold uppercase tracking-wider hover:bg-blue-50 transition-colors"
            >
              A. Online Shopping Payments
            </a>
            <a
              href="#franchise-payments"
              className="px-4 py-2 rounded-lg bg-white/10 border border-white/25 text-white text-xs font-bold uppercase tracking-wider hover:bg-white/20 transition-colors"
            >
              B. Franchise Payments
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* ═══════════════════════════════════════════════════════════════ */}
        {/* SECTION A: ONLINE SHOPPING PAYMENTS                            */}
        {/* ═══════════════════════════════════════════════════════════════ */}
        <section id="online-shopping-payments" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#102A55]/15 pb-4">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.18em] text-red-600">
                Section A &bull; Customer Orders
              </span>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#102A55] mt-1">
                Online Shopping Payments
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1">
                Supported payment methods available during Wearaah product checkout.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-neutral-200 text-xs font-semibold text-[#102A55]">
              <FiLock size={13} />
              <span>Powered by Zaakpay</span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Payment Method Cards */}
            <div className="lg:col-span-5 space-y-2.5">
              {SHOPPING_METHODS.map((method) => {
                const Icon = method.icon;
                const isSelected = selectedId === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedId(method.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center gap-3.5 cursor-pointer ${
                      isSelected
                        ? "bg-[#102A55] text-white border-[#102A55] shadow-md"
                        : "bg-white text-neutral-900 border-neutral-200 hover:border-[#102A55]/50"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-white/15 text-white"
                          : "bg-[#F0F5FC] text-[#102A55]"
                      }`}
                    >
                      <Icon size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm sm:text-base font-semibold">
                          {method.title}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            isSelected
                              ? "bg-red-600 text-white"
                              : "bg-[#F0F5FC] text-[#102A55]"
                          }`}
                        >
                          {method.badge}
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-0.5 ${
                          isSelected ? "text-blue-100" : "text-neutral-500"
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
            <div className="lg:col-span-7 bg-white rounded-2xl border border-neutral-200 shadow-xs p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#102A55]">
                    Payment Option Details
                  </span>
                  <h3 className="text-xl font-semibold text-neutral-900 mt-0.5">
                    {activeMethod.title}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F5FC] text-[#102A55] text-xs font-semibold">
                  <FiCheckCircle size={14} />
                  <span>{activeMethod.id === "COD" ? "Doorstep Collection" : "Zaakpay Gateway"}</span>
                </span>
              </div>

              <p className="text-sm text-neutral-600 leading-relaxed">
                {activeMethod.details}
              </p>

              <div className="flex flex-wrap gap-2">
                {activeMethod.highlights.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-neutral-200 text-xs font-semibold text-[#102A55]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#F0F5FC] border border-[#102A55]/15 flex items-start gap-3 text-xs sm:text-sm text-[#102A55]">
                <FiShield className="shrink-0 mt-0.5" size={16} />
                <span>
                  This page is informational only. Online payments are initiated only when
                  you place an order from Checkout, and confirmed only after Zaakpay
                  backend/webhook verification.
                </span>
              </div>
            </div>
          </div>

          {/* Security Grid */}
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-xs p-6 sm:p-8">
            <h3 className="text-base sm:text-lg font-semibold text-[#102A55] mb-5">
              Online Payment Security Standards
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {SECURITY_FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-neutral-200/80 space-y-2"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#102A55] text-white flex items-center justify-center">
                      <Icon size={17} />
                    </div>
                    <h4 className="text-sm font-semibold text-neutral-900">
                      {item.title}
                    </h4>
                    <p className="text-xs text-neutral-600 leading-relaxed">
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
          className="bg-white rounded-2xl border border-[#102A55]/20 shadow-sm overflow-hidden"
        >
          {/* Navy Header Strip */}
          <div className="bg-[#102A55] text-white px-6 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <FiBriefcase size={22} />
              </div>
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-[0.18em] text-red-300">
                  Section B &bull; Business &amp; Store Partnerships
                </span>
                <h2 className="text-xl sm:text-2xl font-semibold text-white">
                  Franchise Payments
                </h2>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-bold uppercase tracking-wider">
              No Immediate Online Payment
            </span>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            {/* Important Clarification Banner */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#F0F5FC] border-l-4 border-[#102A55] flex items-start gap-3">
              <FiFileText className="text-[#102A55] shrink-0 mt-0.5" size={18} />
              <div className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                <strong className="text-[#102A55]">
                  Submitting a franchise enquiry is completely free:
                </strong>{" "}
                Franchise applicants are <strong>not</strong> required to make any online
                payment when submitting an enquiry. All commercial terms and verified
                payment instructions are shared only after official application review and
                approval by the Wearaah franchise team.
              </div>
            </div>

            {/* 3-Step Franchise Payment Process */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#102A55] mb-4">
                Franchise Payment Process
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {FRANCHISE_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="p-5 rounded-xl bg-[#F8FAFC] border border-neutral-200 space-y-2"
                  >
                    <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-[#102A55] text-white text-xs font-bold">
                      Step {item.step}
                    </span>
                    <h4 className="text-sm sm:text-base font-semibold text-neutral-900">
                      {item.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Available Payment Methods After Approval & Contact Assistance */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 sm:p-6 rounded-xl border border-neutral-200 bg-white space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#102A55]">
                  Payment Instructions After Approval
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  Once your franchise application is approved and formal onboarding
                  begins, our authorized team provides official settlement details and
                  accepted payment modes (such as verified corporate bank transfers or
                  officially authorized payment channels) directly with your agreement
                  documentation.
                </p>
                <div className="pt-2 flex items-start gap-2 text-xs text-red-600 font-medium">
                  <FiShield className="shrink-0 mt-0.5" size={14} />
                  <span>
                    Always verify payment instructions directly with our official support
                    team before initiating any franchise-related transfer.
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-6 rounded-xl border border-neutral-200 bg-[#F8FAFC] space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[#102A55]">
                  Franchise Payment Assistance
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Have questions about franchise onboarding or payment verification?
                  Reach out through our official channels:
                </p>
                <div className="space-y-2.5 text-xs sm:text-sm">
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="flex items-center gap-2.5 text-neutral-800 hover:text-[#102A55] font-medium transition-colors"
                  >
                    <FiMail className="text-[#102A55] shrink-0" size={16} />
                    <span>{SUPPORT_EMAIL}</span>
                  </a>
                  <a
                    href={`tel:${SUPPORT_PHONE.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2.5 text-neutral-800 hover:text-[#102A55] font-medium transition-colors"
                  >
                    <FiPhone className="text-[#102A55] shrink-0" size={16} />
                    <span>{SUPPORT_PHONE}</span>
                  </a>
                </div>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to="/franchise"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#102A55] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#082054] transition-colors"
                  >
                    <span>Submit Franchise Enquiry</span>
                    <FiArrowRight size={14} />
                  </Link>
                  <Link
                    to="/contact-us"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-300 bg-white text-neutral-800 text-xs font-semibold uppercase tracking-wider hover:border-[#102A55] hover:text-[#102A55] transition-colors"
                  >
                    <span>Contact Support</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <Link
            to="/mens"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#102A55] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider hover:bg-[#082054] transition-colors"
          >
            <FiArrowLeft size={15} />
            <span>Back to Shopping</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-neutral-300 bg-white text-neutral-800 text-xs sm:text-sm font-semibold uppercase tracking-wider hover:border-[#102A55] hover:text-[#102A55] transition-colors"
          >
            <FiGlobe size={15} />
            <span>Return to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
