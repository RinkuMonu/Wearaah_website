
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiMail,
  FiPhone,
  FiMapPin,
  FiClock,
  FiSend,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../components/service/axios";

const CONTACT_DETAILS = {
  supportTitle: "Customer Support",
  supportHours: "Mon – Sat: 10:30 AM – 8:30 PM",
  sundayHours: "Sun: 11:00 AM – 8:00 PM",
  email: import.meta.env.VITE_SUPPORT_EMAIL || "wearaahsupport@gmail.com",
  phone: import.meta.env.VITE_SUPPORT_PHONE || "+91 83062 16137",
  businessName: "Rahul Enterprise (Wearaah)",
  address:
    "URS Tower, Plot No. 4, Floor-1, Anand Nagar, Sirsi Road, Khatipura, Jaipur, Rajasthan 302012",
};

export default function ContactUs() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const initialFormData = {
    name: "",
    email: "",
    mobile: "",
    subject: "",
    message: "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    if (submitStatus) {
      setSubmitStatus(null);
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!formData.name.trim()) {
      nextErrors.name = "Full Name is required";
    } else if (formData.name.trim().length < 2) {
      nextErrors.name = "Please enter at least 2 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email.trim()) {
      nextErrors.email = "Email Address is required";
    } else if (!emailRegex.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address";
    }

    const cleanMobile = formData.mobile.replace(/\D/g, "");

    if (!formData.mobile.trim()) {
      nextErrors.mobile = "Mobile Number is required";
    } else if (
      cleanMobile.length !== 10 ||
      !/^[6-9]\d{9}$/.test(cleanMobile)
    ) {
      nextErrors.mobile =
        "Please enter a valid 10-digit Indian mobile number";
    }

    if (!formData.subject.trim()) {
      nextErrors.subject = "Subject is required";
    } else if (formData.subject.trim().length < 3) {
      nextErrors.subject = "Please enter a brief subject";
    }

    if (!formData.message.trim()) {
      nextErrors.message = "Your Message is required";
    } else if (formData.message.trim().length < 10) {
      nextErrors.message =
        "Please enter at least 10 characters in your message";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus(null);

    if (!validate()) {
      toast.warn("Please correct the highlighted fields before submitting.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile.replace(/\D/g, ""),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      };

      // Create Contact Us Lead
      const response = await api.post("/contact-leads", payload);

      if (response.data?.success) {
        const successMessage =
          response.data?.message ||
          "Your message has been sent. Our team will get back to you shortly.";

        setSubmitStatus({
          type: "success",
          text: successMessage,
        });

        toast.success("Message sent successfully.");

        setFormData(initialFormData);
        setErrors({});
      } else {
        const errorMessage =
          response.data?.message ||
          "Unable to send your message. Please try again.";

        setSubmitStatus({
          type: "error",
          text: errorMessage,
        });

        toast.error(errorMessage);
      }
    } catch (err) {
      console.error(
        "Contact Us API Error:",
        err.response?.data || err
      );

      const errorMessage =
        err.response?.data?.message ||
        "Could not send your message right now. Please try again or reach out via email.";

      setSubmitStatus({
        type: "error",
        text: errorMessage,
      });

      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-[75vh] bg-[#F7F6F2] text-[#242424] font-sans">
      {/* ─── EDITORIAL HEADER ─── */}
      <section className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-10 sm:py-20 px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-[11px] uppercase tracking-[0.18em] text-[#5A5A5A] mb-6 flex items-center gap-2"
          >
            <Link to="/" className="hover:text-[#102A55] transition-colors">
              Home
            </Link>
            <span className="text-[#CBD5E1]">/</span>
            <span className="text-[#102A55] font-semibold">Contact Us</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                Client Concierge
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-[#1E1E1E] tracking-tight leading-[1.06]">
                We&apos;re Here to Help.
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-[#5A5A5A] font-light leading-relaxed">
                Questions about sizing, styling, an existing order, or retail
                partnerships? Connect with the Wearaah client care team and
                we&apos;ll respond promptly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CONCIERGE DETAILS & ENQUIRY FORM ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">

          {/* LEFT COLUMN: DIRECT CHANNELS & QUICK LINKS */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#EAEAEA] bg-white p-5 sm:p-9 space-y-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                  Direct Channels
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1E1E1E] mt-1">
                  Get in Touch
                </h2>
                <p className="text-xs sm:text-sm text-[#5A5A5A] font-light mt-1.5 leading-relaxed">
                  Reach our dedicated menswear support specialists during
                  concierge hours.
                </p>
              </div>

              <div className="divide-y divide-[#EAEAEA]">
                {/* CUSTOMER SUPPORT */}
                <div className="pb-5 flex items-start gap-4">
                  <div className="w-10 h-10 bg-[#F7F6F2] border border-[#EAEAEA] flex items-center justify-center shrink-0 text-[#102A55]">
                    <FiClock size={17} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#102A55] mb-1">
                      {CONTACT_DETAILS.supportTitle}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#1E1E1E]">
                      {CONTACT_DETAILS.supportHours}
                    </p>
                    <p className="text-xs text-[#5A5A5A] mt-0.5 font-light">
                      {CONTACT_DETAILS.sundayHours}
                    </p>
                  </div>
                </div>

                {/* EMAIL */}
                <div className="py-5 flex items-start gap-4">
                  <div className="w-10 h-10 bg-[#F7F6F2] border border-[#EAEAEA] flex items-center justify-center shrink-0 text-[#102A55]">
                    <FiMail size={17} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#102A55] mb-1">
                      Email Address
                    </h3>
                    <a
                      href={`mailto:${CONTACT_DETAILS.email}`}
                      className="text-xs sm:text-sm text-[#1E1E1E] hover:text-[#102A55] font-medium transition-colors break-all"
                    >
                      {CONTACT_DETAILS.email}
                    </a>
                  </div>
                </div>

                {/* PHONE */}
                <div className="py-5 flex items-start gap-4">
                  <div className="w-10 h-10 bg-[#F7F6F2] border border-[#EAEAEA] flex items-center justify-center shrink-0 text-[#102A55]">
                    <FiPhone size={17} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#102A55] mb-1">
                      Contact Number
                    </h3>
                    <a
                      href={`tel:${CONTACT_DETAILS.phone.replace(/\s+/g, "")}`}
                      className="text-xs sm:text-sm text-[#1E1E1E] hover:text-[#102A55] font-medium transition-colors"
                    >
                      {CONTACT_DETAILS.phone}
                    </a>
                  </div>
                </div>

                {/* BUSINESS ADDRESS */}
                <div className="pt-5 flex items-start gap-4">
                  <div className="w-10 h-10 bg-[#F7F6F2] border border-[#EAEAEA] flex items-center justify-center shrink-0 text-[#102A55]">
                    <FiMapPin size={17} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#102A55] mb-1">
                      Headquarters
                    </h3>
                    <p className="text-xs font-semibold text-[#1E1E1E] mb-0.5">
                      {CONTACT_DETAILS.businessName}
                    </p>
                    <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
                      {CONTACT_DETAILS.address}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* QUICK SELF-SERVICE LINKS */}
            <div className="border border-[#EAEAEA] bg-white p-5 sm:p-7 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#102A55]">
                Quick Assistance
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-medium text-[#1E1E1E]">
                <Link to="/track-order" className="py-2 border-b border-[#EAEAEA] hover:text-[#102A55] hover:border-[#102A55] transition-colors">
                  Track Your Order →
                </Link>
                <Link to="/return-order" className="py-2 border-b border-[#EAEAEA] hover:text-[#102A55] hover:border-[#102A55] transition-colors">
                  Returns &amp; Exchanges →
                </Link>
                <Link to="/faq" className="py-2 border-b border-[#EAEAEA] hover:text-[#102A55] hover:border-[#102A55] transition-colors">
                  Browse FAQs →
                </Link>
                <Link to="/store-locator" className="py-2 border-b border-[#EAEAEA] hover:text-[#102A55] hover:border-[#102A55] transition-colors">
                  Store Locator →
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: CONTACT FORM */}
          <div className="lg:col-span-7">
            <div className="border border-[#EAEAEA] bg-white p-5 sm:p-10 lg:p-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                Direct Enquiry
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1E1E1E] mt-1">
                Send Us a Message
              </h2>
              <p className="text-xs sm:text-sm text-[#5A5A5A] font-light mt-1.5 mb-7">
                Share your details below and a Wearaah client care specialist
                will get back to you within one business day.
              </p>

              {/* SUCCESS / ERROR MESSAGE */}
              {submitStatus && (
                <div
                  className={`mb-6 p-4 border text-xs sm:text-sm flex items-start gap-3 ${submitStatus.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-red-50 border-red-200 text-red-700"
                    }`}
                >
                  {submitStatus.type === "success" ? (
                    <FiCheckCircle
                      size={18}
                      className="shrink-0 mt-0.5"
                    />
                  ) : (
                    <FiAlertCircle
                      size={18}
                      className="shrink-0 mt-0.5"
                    />
                  )}

                  <span>{submitStatus.text}</span>
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  {/* NAME */}
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5"
                    >
                      Full Name <span className="text-[#ED1C24]">*</span>
                    </label>

                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className={`w-full px-3.5 py-2.5 min-h-[44px] bg-white border text-sm text-neutral-900 focus:outline-none transition-colors ${errors.name
                          ? "border-red-500 focus:border-red-600"
                          : "border-neutral-300 focus:border-[#102A55]"
                        }`}
                    />

                    {errors.name && (
                      <p className="text-xs text-red-600 mt-1">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* EMAIL */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5"
                    >
                      Email Address <span className="text-[#ED1C24]">*</span>
                    </label>

                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. you@example.com"
                      className={`w-full px-3.5 py-2.5 min-h-[44px] bg-white border text-sm text-neutral-900 focus:outline-none transition-colors ${errors.email
                          ? "border-red-500 focus:border-red-600"
                          : "border-neutral-300 focus:border-[#102A55]"
                        }`}
                    />

                    {errors.email && (
                      <p className="text-xs text-red-600 mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  {/* MOBILE */}
                  <div>
                    <label
                      htmlFor="contact-mobile"
                      className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5"
                    >
                      Mobile Number <span className="text-[#ED1C24]">*</span>
                    </label>

                    <input
                      id="contact-mobile"
                      name="mobile"
                      type="tel"
                      maxLength={10}
                      value={formData.mobile}
                      onChange={(e) => {
                        const digits = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10);

                        handleChange({
                          target: {
                            name: "mobile",
                            value: digits,
                          },
                        });
                      }}
                      placeholder="10-digit mobile number"
                      className={`w-full px-3.5 py-2.5 min-h-[44px] bg-white border text-sm text-neutral-900 focus:outline-none transition-colors ${errors.mobile
                          ? "border-red-500 focus:border-red-600"
                          : "border-neutral-300 focus:border-[#102A55]"
                        }`}
                    />

                    {errors.mobile && (
                      <p className="text-xs text-red-600 mt-1">
                        {errors.mobile}
                      </p>
                    )}
                  </div>

                  {/* SUBJECT */}
                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5"
                    >
                      Subject <span className="text-[#ED1C24]">*</span>
                    </label>

                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="How can we help you?"
                      className={`w-full px-3.5 py-2.5 min-h-[44px] bg-white border text-sm text-neutral-900 focus:outline-none transition-colors ${errors.subject
                          ? "border-red-500 focus:border-red-600"
                          : "border-neutral-300 focus:border-[#102A55]"
                        }`}
                    />

                    {errors.subject && (
                      <p className="text-xs text-red-600 mt-1">
                        {errors.subject}
                      </p>
                    )}
                  </div>
                </div>

                {/* MESSAGE */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5"
                  >
                    Your Message <span className="text-[#ED1C24]">*</span>
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Write your message or query in detail..."
                    className={`w-full px-3.5 py-2.5 bg-white border text-sm text-neutral-900 focus:outline-none transition-colors resize-y ${errors.message
                        ? "border-red-500 focus:border-red-600"
                        : "border-neutral-300 focus:border-[#102A55]"
                      }`}
                  />

                  {errors.message && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* SUBMIT BUTTON */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto min-h-[44px] px-9 py-3.5 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors inline-flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <FiSend size={15} />

                    <span>
                      {submitting ? "Sending..." : "Submit"}
                    </span>
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
