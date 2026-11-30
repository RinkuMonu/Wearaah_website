import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiMapPin,
  FiNavigation,
  FiPhone,
  FiMail,
  FiClock,
  FiShoppingBag,
  FiCheck,
} from "react-icons/fi";

export default function StoreLocator() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const BUSINESS_DETAILS = {
    businessName: "Rahul Enterprise",
    brandName: "Wearaah",
    storeType: "Official Store",
    buildingNo: "B-10/159",
    buildingName: "SECTOR-10",
    roadStreet: "CHITRAKOOT YOJNA",
    landmark: "Near Roll Junction",
    locality: "Vaishali Nagar",
    city: "Jaipur",
    district: "Jaipur",
    state: "Rajasthan",
    pincode: "302021",
    phone: "+91 98765 43210",
    email: "support@wearaah.com",
    hours: [
      { days: "Monday – Saturday", time: "10:30 AM – 8:30 PM" },
      { days: "Sunday", time: "11:00 AM – 8:00 PM" },
    ],
    fullAddress:
      "B-10/159, SECTOR-10, CHITRAKOOT YOJNA, Near Roll Junction, Vaishali Nagar, Jaipur, Rajasthan - 302021",
    mapEmbedUrl:
      "https://www.google.com/maps?q=B-10/159,+Sector-10,+Chitrakoot+Yojna,+Vaishali+Nagar,+Jaipur,+Rajasthan+302021&output=embed",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=B-10/159,+Sector-10,+Chitrakoot+Yojna,+Near+Roll+Junction,+Vaishali+Nagar,+Jaipur,+Rajasthan+302021",
  };

  return (
    <div className="w-full bg-white text-neutral-900 font-sans">
      {/* ─── 1. PAGE HEADER ─── */}
      <section className="bg-neutral-50 border-b border-neutral-200 py-12 sm:py-16 px-6 sm:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#08266B] bg-[#08266B]/5 px-3 py-1 rounded-full inline-block mb-3">
            Physical Store
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-neutral-900 mt-2 mb-3">
            Store Locator
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 max-w-xl mx-auto font-normal">
            Visit our retail destination in Jaipur, Rajasthan to explore the Wearaah collection in person.
          </p>
        </div>
      </section>

      {/* ─── 2. STORE CARD & MAP SECTION ─── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Clean Store Information Card (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-neutral-200 shadow-sm p-6 sm:p-8 rounded-sm">
            
            {/* Business & Brand Header */}
            <div className="border-b border-neutral-200 pb-5 mb-5">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#08266B] bg-[#08266B]/10 px-2 py-0.5 rounded-xs">
                Business &amp; Store Information
              </span>
              <h2 className="text-2xl font-black uppercase tracking-tight text-neutral-900 mt-3">
                {BUSINESS_DETAILS.businessName}
              </h2>
              <p className="text-xs text-neutral-500 font-medium uppercase tracking-wider mt-0.5">
                Brand: {BUSINESS_DETAILS.brandName} • {BUSINESS_DETAILS.storeType}
              </p>
            </div>

            {/* Address Breakdown Table / Grid */}
            <div className="space-y-3 py-2 text-xs sm:text-sm">
              <div className="flex items-start gap-2.5">
                <FiMapPin className="text-[#08266B] shrink-0 mt-1" size={17} />
                <div className="w-full">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                    Store Address
                  </p>
                  <p className="text-sm font-semibold text-neutral-900 mt-0.5 leading-relaxed">
                    {BUSINESS_DETAILS.fullAddress}
                  </p>
                </div>
              </div>

              {/* Detailed Structured Fields */}
              <div className="bg-neutral-50 p-4 rounded-sm border border-neutral-100 space-y-1.5 text-xs text-neutral-700 mt-3">
                <div className="flex justify-between py-0.5 border-b border-neutral-200/50">
                  <span className="text-neutral-500">Building / Flat No:</span>
                  <span className="font-semibold text-neutral-900">{BUSINESS_DETAILS.buildingNo}</span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-neutral-200/50">
                  <span className="text-neutral-500">Building Name:</span>
                  <span className="font-semibold text-neutral-900">{BUSINESS_DETAILS.buildingName}</span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-neutral-200/50">
                  <span className="text-neutral-500">Road / Street:</span>
                  <span className="font-semibold text-neutral-900">{BUSINESS_DETAILS.roadStreet}</span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-neutral-200/50">
                  <span className="text-neutral-500">Nearby Landmark:</span>
                  <span className="font-semibold text-neutral-900">{BUSINESS_DETAILS.landmark}</span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-neutral-200/50">
                  <span className="text-neutral-500">Locality:</span>
                  <span className="font-semibold text-neutral-900">{BUSINESS_DETAILS.locality}</span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-neutral-200/50">
                  <span className="text-neutral-500">City &amp; District:</span>
                  <span className="font-semibold text-neutral-900">{BUSINESS_DETAILS.city}, {BUSINESS_DETAILS.district}</span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-neutral-500">State &amp; PIN Code:</span>
                  <span className="font-semibold text-neutral-900">{BUSINESS_DETAILS.state} - {BUSINESS_DETAILS.pincode}</span>
                </div>
              </div>
            </div>

            {/* Operating Hours */}
            <div className="py-4 border-t border-neutral-200 mt-4 flex items-start gap-2.5">
              <FiClock className="text-[#08266B] shrink-0 mt-0.5" size={16} />
              <div className="w-full">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                  Store Timings
                </p>
                <div className="space-y-0.5 text-xs text-neutral-700">
                  {BUSINESS_DETAILS.hours.map((h, i) => (
                    <div key={i} className="flex justify-between py-0.5">
                      <span className="font-medium text-neutral-800">{h.days}:</span>
                      <span className="text-neutral-600">{h.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Contact details */}
            <div className="py-3 border-t border-neutral-200 text-xs flex flex-wrap gap-4 text-neutral-600">
              <p className="flex items-center gap-1.5">
                <FiPhone className="text-[#08266B]" size={14} />
                <span>{BUSINESS_DETAILS.phone}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <FiMail className="text-[#08266B]" size={14} />
                <span>{BUSINESS_DETAILS.email}</span>
              </p>
            </div>

            {/* Get Directions Button */}
            <div className="pt-5 border-t border-neutral-200 mt-3 flex flex-col sm:flex-row gap-3">
              <a
                href={BUSINESS_DETAILS.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-6 bg-[#08266B] hover:bg-black text-white text-xs font-bold uppercase tracking-[0.16em] text-center transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs rounded-xs"
              >
                <FiNavigation size={16} />
                <span>Get Directions</span>
              </a>
              <Link
                to="/mens"
                className="w-full py-3.5 px-6 border border-neutral-300 hover:border-black text-neutral-900 text-xs font-bold uppercase tracking-[0.16em] text-center transition-colors flex items-center justify-center gap-2 cursor-pointer rounded-xs"
              >
                <FiShoppingBag size={16} />
                <span>Browse Products</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Embedded Google Map (7 cols) */}
          <div className="lg:col-span-7 bg-neutral-100 border border-neutral-200 rounded-sm overflow-hidden shadow-xs h-[440px] sm:h-[500px] lg:h-[580px] relative">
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

        </div>
      </section>
    </div>
  );
}
