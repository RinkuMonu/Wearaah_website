import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiMapPin,
  FiNavigation,
  FiPhone,
  FiMail,
  FiClock,
  FiShoppingBag,
} from "react-icons/fi";

export default function StoreLocator() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const BUSINESS_DETAILS = {
    businessName: "Rahul Enterprise",
    brandName: "Wearaah",
    storeType: "Official Store",
    buildingNo: "Plot No. 4, Floor-1",
    buildingName: "URS Tower",
    roadStreet: "Sirsi Road",
    landmark: "Anand Nagar",
    locality: "Khatipura",
    city: "Jaipur",
    district: "Jaipur",
    state: "Rajasthan",
    pincode: "302012",
    phone: "+91 83062 16137",
    email: "wearaahsupport@gmail.com",
    hours: [
      { days: "Monday – Saturday", time: "10:30 AM – 8:30 PM" },
      { days: "Sunday", time: "11:00 AM – 8:00 PM" },
    ],
    fullAddress:
      "URS Tower, Plot No. 4, Floor-1, Anand Nagar, Sirsi Road, Khatipura, Jaipur, Rajasthan 302012",
    mapEmbedUrl:
      "https://www.google.com/maps?q=URS+Tower,+Anand+Nagar,+Sirsi+Road,+Khatipura,+Jaipur,+Rajasthan+302012&z=18&output=embed",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=URS+Tower,+Plot+No.+4,+Floor-1,+Anand+Nagar,+Sirsi+Road,+Khatipura,+Jaipur,+Rajasthan+302012",
  };

  return (
    <div className="w-full min-h-[75vh] bg-[#F7F6F2] text-[#242424] font-sans">
      {/* ─── 1. EDITORIAL HEADER ─── */}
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
            <span className="text-[#102A55] font-semibold">Store Locator</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                Physical Store
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-[#1E1E1E] tracking-tight leading-[1.06]">
                Store Locator.
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-[#5A5A5A] font-light leading-relaxed">
                Visit our retail destination in Jaipur, Rajasthan to explore the
                Wearaah collection in person.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. STORE CARD & MAP SECTION ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Clean Store Information Card (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-[#EAEAEA] p-5 sm:p-9">
            {/* Business & Brand Header */}
            <div className="border-b border-[#EAEAEA] pb-5 mb-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                Business &amp; Store Information
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1E1E1E] mt-1.5">
                {BUSINESS_DETAILS.businessName}
              </h2>
              <p className="text-xs text-[#5A5A5A] font-light uppercase tracking-[0.16em] mt-1">
                Brand: {BUSINESS_DETAILS.brandName} · {BUSINESS_DETAILS.storeType}
              </p>
            </div>

            {/* Address Breakdown */}
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-[#F7F6F2] border border-[#EAEAEA] flex items-center justify-center shrink-0 text-[#102A55]">
                  <FiMapPin size={17} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#102A55] mb-1">
                    Store Address
                  </p>
                  <p className="text-xs sm:text-sm text-[#1E1E1E] font-normal leading-relaxed">
                    {BUSINESS_DETAILS.fullAddress}
                  </p>
                </div>
              </div>

              {/* Detailed Structured Fields */}
              <div className="bg-[#F7F6F2] border border-[#EAEAEA] p-4 sm:p-5 space-y-2 text-xs">
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EAEAEA]">
                  <span className="text-[#5A5A5A] font-light">Building / Flat No:</span>
                  <span className="font-medium text-[#1E1E1E] text-right">
                    {BUSINESS_DETAILS.buildingNo}
                  </span>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EAEAEA]">
                  <span className="text-[#5A5A5A] font-light">Building Name:</span>
                  <span className="font-medium text-[#1E1E1E] text-right">
                    {BUSINESS_DETAILS.buildingName}
                  </span>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EAEAEA]">
                  <span className="text-[#5A5A5A] font-light">Road / Street:</span>
                  <span className="font-medium text-[#1E1E1E] text-right">
                    {BUSINESS_DETAILS.roadStreet}
                  </span>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EAEAEA]">
                  <span className="text-[#5A5A5A] font-light">Nearby Landmark:</span>
                  <span className="font-medium text-[#1E1E1E] text-right">
                    {BUSINESS_DETAILS.landmark}
                  </span>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EAEAEA]">
                  <span className="text-[#5A5A5A] font-light">Locality:</span>
                  <span className="font-medium text-[#1E1E1E] text-right">
                    {BUSINESS_DETAILS.locality}
                  </span>
                </div>
                <div className="flex justify-between gap-4 pb-2 border-b border-[#EAEAEA]">
                  <span className="text-[#5A5A5A] font-light">City &amp; District:</span>
                  <span className="font-medium text-[#1E1E1E] text-right">
                    {BUSINESS_DETAILS.city}, {BUSINESS_DETAILS.district}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#5A5A5A] font-light">State &amp; PIN Code:</span>
                  <span className="font-medium text-[#1E1E1E] text-right">
                    {BUSINESS_DETAILS.state} - {BUSINESS_DETAILS.pincode}
                  </span>
                </div>
              </div>
            </div>

            {/* Operating Hours */}
            <div className="py-5 border-t border-[#EAEAEA] mt-6 flex items-start gap-4">
              <div className="w-10 h-10 bg-[#F7F6F2] border border-[#EAEAEA] flex items-center justify-center shrink-0 text-[#102A55]">
                <FiClock size={17} />
              </div>
              <div className="w-full min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#102A55] mb-1.5">
                  Store Timings
                </p>
                <div className="space-y-1 text-xs">
                  {BUSINESS_DETAILS.hours.map((h, i) => (
                    <div key={i} className="flex justify-between gap-4 py-0.5">
                      <span className="font-medium text-[#1E1E1E]">{h.days}</span>
                      <span className="text-[#5A5A5A] font-light">{h.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Contact details */}
            <div className="py-5 border-t border-[#EAEAEA] text-xs flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-6 text-[#1E1E1E]">
              <a
                href={`tel:${BUSINESS_DETAILS.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2 hover:text-[#102A55] transition-colors font-medium"
              >
                <FiPhone className="text-[#102A55] shrink-0" size={14} />
                <span>{BUSINESS_DETAILS.phone}</span>
              </a>
              <a
                href={`mailto:${BUSINESS_DETAILS.email}`}
                className="inline-flex items-center gap-2 hover:text-[#102A55] transition-colors font-medium break-all"
              >
                <FiMail className="text-[#102A55] shrink-0" size={14} />
                <span>{BUSINESS_DETAILS.email}</span>
              </a>
            </div>

            {/* Get Directions & Browse Products */}
            <div className="pt-5 border-t border-[#EAEAEA] flex flex-col sm:flex-row gap-3">
              <a
                href={BUSINESS_DETAILS.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] py-3.5 px-6 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-semibold uppercase tracking-[0.18em] text-center transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <FiNavigation size={15} />
                <span>Get Directions</span>
              </a>
              <Link
                to="/mens"
                className="w-full min-h-[44px] py-3.5 px-6 border border-[#1E1E1E]/25 hover:border-[#102A55] bg-white text-[#1E1E1E] hover:text-[#102A55] text-xs font-semibold uppercase tracking-[0.18em] text-center transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <FiShoppingBag size={15} />
                <span>Browse Products</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Embedded Google Map (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-[#EAEAEA] p-2 sm:p-3">
            <div className="bg-[#F7F6F2] h-[320px] sm:h-[520px] lg:h-[600px] relative overflow-hidden">
              <iframe
                title="Rahul Enterprise Wearaah Store Location - Jaipur"
                src={BUSINESS_DETAILS.mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-3 pb-1 text-[11px] uppercase tracking-[0.18em] text-[#5A5A5A]">
              <span>Jaipur Flagship · URS Tower</span>
              <span className="text-[#102A55] font-medium">Sirsi Road, Khatipura</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
