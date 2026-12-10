import { useState } from "react";
import {
  MdCreditCard,
  MdLocalShipping,
  MdSecurity,
  MdCheckCircle,
} from "react-icons/md";

const Payment = ({ onPaymentChange }) => {
  const [selectedMethod, setSelectedMethod] = useState("online");

  const handleMethodChange = (method) => {
    setSelectedMethod(method);
    onPaymentChange?.({ method });
  };

  const paymentMethods = [
    {
      id: "online",
      title: "Online Payment (Gateway)",
      icon: MdCreditCard,
      desc: "Cards, Net Banking, Wallets & more via Payment Gateway",
    },
    {
      id: "cod",
      title: "Cash on Delivery",
      icon: MdLocalShipping,
      desc: "Pay when your order is delivered",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <MdCreditCard className="w-6 h-6 text-[#927f68]" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Payment Method</h3>
          <p className="text-sm text-gray-500">
            Select how you want to pay for your order
          </p>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {paymentMethods.map((method) => {
          const Icon = method.icon;
          const isSelected = selectedMethod === method.id;
          return (
            <label
              key={method.id}
              className={`group cursor-pointer p-5 border-2 rounded-xl transition-all duration-300 flex items-start gap-4 bg-white ${
                isSelected
                  ? "border-[#927f68] bg-linear-to-br from-[#927f68]/5 to-[#927f68]/10 ring-2 ring-[#927f68]/20 shadow-md"
                  : "border-gray-200 hover:border-[#927f68]/50 hover:shadow-md"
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
              <div
                className={`p-3 rounded-full shrink-0 transition-all ${
                  isSelected ? "bg-[#927f68]/20" : "bg-gray-100"
                }`}
              >
                <Icon
                  className={`w-6 h-6 transition-colors ${
                    isSelected ? "text-[#927f68]" : "text-gray-700"
                  }`}
                />
              </div>
              <div className="space-y-1">
                <div
                  className={`font-bold text-sm transition-colors ${
                    isSelected ? "text-[#927f68]" : "text-gray-900"
                  }`}
                >
                  {method.title}
                </div>
                <div className="text-xs text-gray-500 leading-relaxed">
                  {method.desc}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      {/* Info Box */}
      <div className="pt-4 border-t border-gray-100">
        {selectedMethod === "online" ? (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-xs sm:text-sm text-neutral-700">
            After clicking <strong>Place Order</strong>, you will be securely
            redirected to our payment gateway to complete your payment.
          </div>
        ) : (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-xs sm:text-sm text-neutral-700">
            Pay at your doorstep when your order arrives.
          </div>
        )}
      </div>

      {/* Security Section */}
      <div className="bg-linear-to-r from-green-50 to-emerald-50 border border-green-100 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-green-500 rounded-2xl flex items-center justify-center flex-shrink-0 mt-0.5">
            <MdSecurity className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-green-800 flex items-center gap-2">
              <MdCheckCircle className="w-5 h-5" /> Secure Payment Guaranteed
            </p>
            <p className="text-xs text-green-700 mt-1">
              256-bit SSL encryption • Powered by Payment Gateway
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
