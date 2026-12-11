import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa6";
import { toast } from "react-toastify";
import api from "../components/service/axios";

// =========================================================================
// CONFIGURABLE WHATSAPP BUSINESS NUMBER
// Provide the actual WhatsApp number when available (format: Country code + number without + or spaces, e.g. "919876543210").
// Can also be configured via VITE_FRANCHISE_WHATSAPP_NUMBER in your environment variables.
// =========================================================================
export const FRANCHISE_WHATSAPP_NUMBER =
  import.meta.env.VITE_FRANCHISE_WHATSAPP_NUMBER || "91XXXXXXXXXX";

const BUDGET_RANGES = [
  "₹5 lakh – ₹10 lakh",
  "₹10 lakh – ₹15 lakh",
  "₹15 lakh – ₹20 lakh",
  "₹20 lakh – ₹30 lakh",
  "₹30 lakh – ₹50 lakh",
  "Above ₹50 lakh",
];

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
  "Other",
];

export default function FranchisePage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const [formData, setFormData] = useState({
    fullName: "",
    mobile: "",
    email: "",
    city: "",
    state: "",
    preferredLocation: "",
    budget: "",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for current field on edit
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full Name is required";
    }

    const cleanMobile = formData.mobile.replace(/\D/g, "");
    if (!formData.mobile.trim()) {
      newErrors.mobile = "Mobile Number is required";
    } else if (cleanMobile.length < 10) {
      newErrors.mobile = "Please enter a valid 10-digit mobile number";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = "Email Address is required";
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!formData.state) {
      newErrors.state = "Please select your state";
    }

    if (!formData.preferredLocation.trim()) {
      newErrors.preferredLocation = "Preferred Location for franchise is required";
    }

    if (!formData.budget) {
      newErrors.budget = "Please select your available investment budget";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.warn("Please fill in all required fields accurately.");
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post("/franchise", {
        fullName: formData.fullName.trim(),
        mobile: formData.mobile.trim(),
        email: formData.email.trim(),
        city: formData.city.trim(),
        state: formData.state,
        preferredLocation: formData.preferredLocation.trim(),
        budget: formData.budget,
        message: formData.message.trim(),
      });

      toast.success("Franchise enquiry submitted successfully!");

      // Format clean message for WhatsApp
      const messageLines = [
        "*New Franchise Partner Enquiry - Wearaah*",
        "",
        `*Full Name:* ${formData.fullName.trim()}`,
        `*Mobile Number:* ${formData.mobile.trim()}`,
        `*Email Address:* ${formData.email.trim()}`,
        `*City:* ${formData.city.trim()}`,
        `*State:* ${formData.state}`,
        `*Preferred Location:* ${formData.preferredLocation.trim()}`,
        `*Investment Budget:* ${formData.budget}`,
      ];

      if (formData.message.trim()) {
        messageLines.push(`*Additional Message:* ${formData.message.trim()}`);
      }

      messageLines.push("");
      messageLines.push("Sent via Wearaah Franchise Portal");

      const fullMessage = messageLines.join("\n");
      const encodedMessage = encodeURIComponent(fullMessage);
      const whatsappUrl = `https://wa.me/${FRANCHISE_WHATSAPP_NUMBER}?text=${encodedMessage}`;

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");

      setFormData({
        fullName: "",
        mobile: "",
        email: "",
        city: "",
        state: "",
        preferredLocation: "",
        budget: "",
        message: "",
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Failed to submit enquiry. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-white text-neutral-900 font-sans min-h-screen">
      {/* ─── 1. BREADCRUMBS ─── */}
      <div className="border-b border-neutral-200 bg-neutral-50/60 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto flex items-center text-xs text-neutral-500 font-medium">
          <Link to="/" className="hover:text-black transition-colors">
            Home
          </Link>
          <FiChevronRight className="mx-2 text-neutral-400" size={13} />
          <span className="text-neutral-900 font-semibold">
            Become a Franchise Partner
          </span>
        </div>
      </div>

      {/* ─── 2. HERO / HEADER ─── */}
      <section className="bg-neutral-50 border-b border-neutral-200 py-12 sm:py-16 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto">
          <span className="inline-block text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#08266B] bg-[#08266B]/5 border border-[#08266B]/15 px-3 py-1 rounded-full mb-3.5">
            Partner With Us
          </span>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-neutral-900 mb-3.5">
            Become a Wearaah Franchise Partner
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 font-normal leading-relaxed max-w-2xl mx-auto">
            Interested in starting your own fashion business with Wearaah? Share your details and our team will connect with you.
          </p>
        </div>
      </section>

      {/* ─── 3. MAIN FORM CONTAINER ─── */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="bg-white border border-neutral-200 rounded-sm shadow-sm p-6 sm:p-10 lg:p-12">
          
          <div className="border-b border-neutral-200 pb-5 mb-8">
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900">
              Franchise Enquiry Form
            </h2>
            <p className="text-xs text-neutral-500 mt-1">
              Please complete all required fields below. Your information will be sent directly to our franchise team via WhatsApp.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            
            {/* Row 1: Full Name & Mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2"
                >
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border ${
                      errors.fullName ? "border-red-500 ring-1 ring-red-500" : "border-neutral-300"
                    } rounded-xs focus:outline-none focus:border-[#08266B] text-neutral-900 placeholder-neutral-400`}
                  />
                </div>
                {errors.fullName && (
                  <p className="text-xs text-red-600 mt-1.5">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="mobile"
                  className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2"
                >
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    id="mobile"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    maxLength={15}
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border ${
                      errors.mobile ? "border-red-500 ring-1 ring-red-500" : "border-neutral-300"
                    } rounded-xs focus:outline-none focus:border-[#08266B] text-neutral-900 placeholder-neutral-400`}
                  />
                </div>
                {errors.mobile && (
                  <p className="text-xs text-red-600 mt-1.5">{errors.mobile}</p>
                )}
              </div>
            </div>

            {/* Row 2: Email Address & Preferred Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2"
                >
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. you@example.com"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border ${
                      errors.email ? "border-red-500 ring-1 ring-red-500" : "border-neutral-300"
                    } rounded-xs focus:outline-none focus:border-[#08266B] text-neutral-900 placeholder-neutral-400`}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1.5">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="preferredLocation"
                  className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2"
                >
                  Preferred Location for Franchise <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="preferredLocation"
                    name="preferredLocation"
                    value={formData.preferredLocation}
                    onChange={handleChange}
                    placeholder="e.g. High Street Market / Mall / Commercial Area"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border ${
                      errors.preferredLocation ? "border-red-500 ring-1 ring-red-500" : "border-neutral-300"
                    } rounded-xs focus:outline-none focus:border-[#08266B] text-neutral-900 placeholder-neutral-400`}
                  />
                </div>
                {errors.preferredLocation && (
                  <p className="text-xs text-red-600 mt-1.5">{errors.preferredLocation}</p>
                )}
              </div>
            </div>

            {/* Row 3: City & State */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label
                  htmlFor="city"
                  className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2"
                >
                  City <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter city name"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border ${
                      errors.city ? "border-red-500 ring-1 ring-red-500" : "border-neutral-300"
                    } rounded-xs focus:outline-none focus:border-[#08266B] text-neutral-900 placeholder-neutral-400`}
                  />
                </div>
                {errors.city && (
                  <p className="text-xs text-red-600 mt-1.5">{errors.city}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="state"
                  className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2"
                >
                  State <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border ${
                      errors.state ? "border-red-500 ring-1 ring-red-500" : "border-neutral-300"
                    } rounded-xs focus:outline-none focus:border-[#08266B] text-neutral-900 cursor-pointer`}
                  >
                    <option value="">Select State / UT</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.state && (
                  <p className="text-xs text-red-600 mt-1.5">{errors.state}</p>
                )}
              </div>
            </div>

            {/* Row 4: Available Investment Budget */}
            <div>
              <label
                htmlFor="budget"
                className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2"
              >
                Available Investment Budget <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  id="budget"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border ${
                    errors.budget ? "border-red-500 ring-1 ring-red-500" : "border-neutral-300"
                  } rounded-xs focus:outline-none focus:border-[#08266B] text-neutral-900 cursor-pointer`}
                >
                  <option value="">Select Budget Range</option>
                  {BUDGET_RANGES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              {errors.budget && (
                <p className="text-xs text-red-600 mt-1.5">{errors.budget}</p>
              )}
            </div>

            {/* Row 5: Additional Message (Optional) */}
            <div>
              <label
                htmlFor="message"
                className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2"
              >
                Additional Message <span className="text-neutral-400 font-normal">(Optional)</span>
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                value={formData.message}
                onChange={handleChange}
                placeholder="Share any retail experience, existing commercial property details, or specific queries..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-xs focus:outline-none focus:border-[#08266B] text-neutral-900 placeholder-neutral-400 resize-y"
              />
            </div>

            {/* WhatsApp Notification Note */}
            <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-xs flex items-start gap-3 text-xs text-neutral-600">
              <FaWhatsapp className="text-green-600 shrink-0 mt-0.5" size={17} />
              <p className="leading-relaxed">
                Clicking <strong>Submit Enquiry</strong> will open WhatsApp with your details pre-filled. You will be able to review and confirm the message before sending it to the Wearaah business team.
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto sm:min-w-[220px] px-8 py-3.5 bg-[#08266B] hover:bg-[#061d52] text-white text-xs font-bold uppercase tracking-[0.14em] rounded-xs transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                <FaWhatsapp size={16} className="text-green-400" />
                <span>Submit Enquiry</span>
              </button>
            </div>

          </form>

        </div>
      </section>
    </div>
  );
}
