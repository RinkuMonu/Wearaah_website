import { useState } from "react";
import { FiTruck, FiZap, FiMapPin } from "react-icons/fi";

const getEstimatedDeliveryDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  const day = date.getDate();
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();
  return `${day} ${month}, ${year}`;
};

const Delivery = ({ onDeliveryChange }) => {
  const [selectedMethod, setSelectedMethod] = useState("standard");
  const handleChange = (value) => {
    setSelectedMethod(value);
    onDeliveryChange?.({
      method: value,
      price: value === "express" ? 99 : 0,
    });
  };

  const deliveryOptions = [
    {
      id: "standard",
      title: "Standard Delivery",
      desc: "5–7 business days",
      price: "FREE",
      renderIcon: (isSelected) => (
        <FiTruck className={`w-6 h-6 ${isSelected ? "text-[#102A55]" : "text-gray-700"}`} />
      ),
    },
    {
      id: "express",
      title: "Express Delivery",
      desc: "2–3 business days",
      price: "₹99",
      renderIcon: (isSelected) => (
        <FiZap className={`w-6 h-6 ${isSelected ? "text-[#102A55]" : "text-gray-700"}`} />
      ),
    },
    {
      id: "pickup",
      title: "Store Pickup",
      desc: "Ready in 24 hours",
      price: "FREE",
      renderIcon: (isSelected) => (
        <FiMapPin className={`w-6 h-6 ${isSelected ? "text-[#102A55]" : "text-gray-700"}`} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Delivery Method</h3>
        <p className="text-sm text-gray-500">Choose your preferred delivery option</p>
      </div>

      {/* Delivery Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {deliveryOptions.map((option) => {
          const isSelected = selectedMethod === option.id;
          return (
            <label
              key={option.id}
              className={`group cursor-pointer p-4 border-2 rounded-xl hover:shadow-md transition-all duration-200 flex flex-col items-center text-center space-y-2.5 bg-white ${
                isSelected
                  ? "border-[#102A55] bg-[#102A55]/[0.04] ring-2 ring-[#102A55]/15 shadow-md"
                  : "border-gray-200 hover:border-[#102A55]/40"
              }`}
            >
              <input
                type="radio"
                name="delivery"
                value={option.id}
                checked={isSelected}
                onChange={() => handleChange(option.id)}
                className="sr-only peer"
              />
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                  isSelected
                    ? "bg-[#102A55]/10"
                    : "bg-slate-100 group-hover:bg-[#102A55]/5"
                }`}
              >
                {option.renderIcon(isSelected)}
              </div>
              <div className="space-y-1">
                <div
                  className={`font-semibold text-sm transition-colors ${
                    isSelected
                      ? "text-[#102A55]"
                      : "text-gray-900 group-hover:text-[#102A55]"
                  }`}
                >
                  {option.title}
                </div>
                <div className="text-xs text-gray-500">{option.desc}</div>
                <div
                  className={`font-bold text-sm pt-0.5 ${
                    isSelected ? "text-[#102A55]" : "text-gray-900"
                  }`}
                >
                  {option.price}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      {/* Estimated Delivery */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <span className="font-semibold">Estimated Delivery:</span>{" "}
          {getEstimatedDeliveryDate()}
        </p>
      </div>
    </div>
  );
};

export default Delivery;
