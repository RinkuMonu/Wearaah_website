import { useState } from "react";
import {
  MdCreditCard,
  MdAccountBalance,
  MdWallet,
  MdSmartphone,
  MdSecurity,
  MdCheckCircle
} from "react-icons/md";
import { SiRazorpay, SiPaypal } from "react-icons/si";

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
];

const Payment = ({ onPaymentChange }) => {
  const [selectedMethod, setSelectedMethod] = useState("UPI");

  const handleMethodChange = (method) => {
    setSelectedMethod(method);
    onPaymentChange?.({ method });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <MdCreditCard className="w-6 h-6 text-[#927f68]" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Payment Method</h3>
          <p className="text-sm text-gray-500">
            Select your preferred payment option via Zaakpay
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {PAYMENT_METHODS.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;
          return (
            <label
              key={method.id}
              className={`group cursor-pointer p-4 border-2 rounded-xl transition-all duration-200 flex flex-col items-center text-center bg-white ${
                isSelected
                  ? "border-[#927f68] bg-[#927f68]/5 ring-2 ring-[#927f68]/20 shadow-md"
                  : "border-gray-200 hover:border-[#927f68]/50 hover:shadow-sm"
              }`}
            >
              <input
                type="radio"
                name="payment"
                value={method.id}
                checked={selectedMethod === method.id}
                onChange={() => handleMethodChange(method.id)}
                className="sr-only peer"
              />
              <div
                className={`p-3 rounded-full mb-2.5 transition-all ${
                  isSelected ? "bg-[#927f68]/20" : "bg-gray-100"
                }`}
              >
                <Icon
                  className={`w-6 h-6 transition-colors ${
                    isSelected ? "text-[#927f68]" : "text-gray-700"
                  }`}
                />
              </div>
              <div
                className={`font-semibold text-sm ${
                  isSelected ? "text-[#927f68]" : "text-gray-900"
                }`}
              >
                {method.title}
              </div>
              <div className="text-xs text-gray-500 mt-1">{method.desc}</div>
            </label>
          );
        })}
      </div>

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
    </div>
  );
};

export default Payment;
