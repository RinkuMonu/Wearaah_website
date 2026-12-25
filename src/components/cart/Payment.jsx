import { useState } from "react";
import {
  MdCreditCard,
  MdAccountBalance,
  MdWallet,
  MdSmartphone,
  MdSecurity,
  MdCheckCircle,
} from "react-icons/md";
/**
 * Fresh modern Cash on Delivery SVG icon (layered rupee banknotes + verified badge)
 * in Wearaah navy-blue & warm neutral tones.
 */
const ModernCashIcon = ({ className = "w-6 h-6" }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Back banknote */}
    <rect
      x="5"
      y="6"
      width="22"
      height="13"
      rx="2.5"
      fill="#F1F5F9"
      stroke="#64748B"
      strokeWidth="1.6"
    />
    {/* Front banknote */}
    <rect
      x="3"
      y="10"
      width="22"
      height="14"
      rx="2.5"
      fill="#FFFFFF"
      stroke="#102A55"
      strokeWidth="1.8"
    />
    {/* Rupee symbol */}
    <path
      d="M11.5 14H16.5M11.5 16.5H16.5M14 14C15.2 14 16 14.8 16 15.8C16 16.9 15.1 17.6 13.7 17.6H12L15.6 21"
      stroke="#102A55"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Verified shield/check badge */}
    <circle cx="24" cy="22" r="5" fill="#102A55" />
    <path
      d="M21.8 22L23.3 23.5L26.3 20.5"
      stroke="#FFFFFF"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PAYMENT_METHODS = [
  {
    id: "UPI",
    title: "UPI",
    icon: MdSmartphone,
    desc: "PhonePe, GPay, Paytm",
  },
  {
    id: "CARD",
    title: "Credit/Debit Card",
    icon: MdCreditCard,
    desc: "Visa, Mastercard, RuPay",
  },
  {
    id: "NETBANKING",
    title: "Net Banking",
    icon: MdAccountBalance,
    desc: "All Major Banks",
  },
  {
    id: "WALLET",
    title: "Wallets",
    icon: MdWallet,
    desc: "Mobikwik, Paytm & More",
  },
  {
    id: "COD",
    title: "Cash on Delivery",
    customIcon: ModernCashIcon,
    desc: "Pay securely when your order arrives.",
    badge: "COD",
  },
];

const Payment = ({ onPaymentChange }) => {
  const [selectedMethod, setSelectedMethod] = useState("UPI");

  const handleMethodChange = (method) => {
    setSelectedMethod(method);
    onPaymentChange?.({ method });
  };
  const isCOD = selectedMethod === "COD";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <MdCreditCard className="w-6 h-6 text-[#102A55]" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Payment Method</h3>
          <p className="text-sm text-gray-500">
            Select your preferred payment option via Zaakpay or Cash on Delivery
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {PAYMENT_METHODS.map((method) => {
          const Icon = method.icon;
          const CustomIcon = method.customIcon;
          const isSelected = selectedMethod === method.id;
          return (
            <label
              key={method.id}
              className={`group relative cursor-pointer min-w-0 p-3 sm:p-4 border-2 rounded-xl transition-all duration-200 flex flex-col items-center text-center bg-white ${
                isSelected
                  ? "border-[#102A55] bg-[#102A55]/[0.04] ring-2 ring-[#102A55]/15 shadow-md"
                  : "border-gray-200 hover:border-[#102A55]/45 hover:shadow-sm"
              }`}
            >
              <input
                type="radio"
                name="payment"
                value={method.id}
                checked={isSelected}
                onChange={() => handleMethodChange(method.id)}
                className="sr-only"
              />
              {method.badge && (
                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-[#102A55]/10 text-[#102A55] border border-[#102A55]/20">
                  {method.badge}
                </span>
              )}
              <div
                className={`p-3 rounded-full mb-2.5 transition-all ${
                  isSelected ? "bg-[#102A55]/10" : "bg-gray-100"
                }`}
              >
                {CustomIcon ? (
                  <CustomIcon className="w-6 h-6" />
                ) : (
                  <Icon
                    className={`w-6 h-6 transition-colors ${
                      isSelected ? "text-[#102A55]" : "text-gray-700"
                    }`}
                  />
                )}
              </div>
              <div
                className={`font-semibold text-sm ${
                  isSelected ? "text-[#102A55]" : "text-gray-900"
                }`}
              >
                {method.title}
              </div>
              <div className="text-xs text-gray-500 mt-1">{method.desc}</div>
            </label>
          );
        })}
      </div>

      {isCOD ? (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-[#102A55] rounded-xl flex items-center justify-center shrink-0">
            <MdCheckCircle className="w-5 h-5 text-white" />
          </div>
          <p className="text-sm font-medium text-[#102A55]">
            Cash on Delivery Selected – Pay when your order arrives. No online payment required.
          </p>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-100 rounded-xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-green-500 rounded-xl flex items-center justify-center shrink-0">
            <MdSecurity className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-green-800 flex items-center gap-1.5">
              <MdCheckCircle className="w-4 h-4" /> Secure Zaakpay Checkout
            </p>
            <p className="text-xs text-green-700">
              You will be redirected to Zaakpay to complete your payment safely.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payment;
