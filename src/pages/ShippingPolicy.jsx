import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FiTruck, FiClock, FiShield, FiPackage, FiHelpCircle } from "react-icons/fi";
import ShippingPolicyAnimation from "../components/ShippingPolicyAnimation";

export default function ShippingPolicy() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-white text-neutral-900 font-sans">
      {/* ─── 1. HEADER ─── */}
      <section className="bg-neutral-50 border-b border-neutral-200 py-12 sm:py-16 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-[1fr_0.85fr] gap-8 lg:gap-12 items-center">
          <div className="text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#102A55]">
              Orders &amp; Logistics
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-neutral-900 mt-2 mb-3">
              Shipping &amp; Delivery Policy
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 font-normal">
              Last Updated: November 2026 • Effective for all Wearaah orders across India
            </p>
          </div>
          <div className="w-full max-w-sm mx-auto md:max-w-none bg-white border border-neutral-200 p-4 sm:p-6">
            <ShippingPolicyAnimation />
            <p className="text-[11px] text-neutral-500 text-center mt-3">
              Fast dispatch across 19,000+ Indian pin codes
            </p>
          </div>
        </div>
      </section>

      {/* ─── 2. HIGHLIGHTS BANNER ─── */}
      <section className="border-b border-neutral-200 bg-white py-8 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="p-4 rounded-xs bg-neutral-50 border border-neutral-100">
            <FiTruck className="mx-auto text-[#102A55] mb-2" size={24} />
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-900">Pan-India Coverage</p>
            <p className="text-xs text-neutral-500 mt-1">Delivering to 19,000+ pin codes nationwide</p>
          </div>
          <div className="p-4 rounded-xs bg-neutral-50 border border-neutral-100">
            <FiClock className="mx-auto text-[#102A55] mb-2" size={24} />
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-900">Fast Dispatch</p>
            <p className="text-xs text-neutral-500 mt-1">Orders dispatched within 24–48 business hours</p>
          </div>
          <div className="p-4 rounded-xs bg-neutral-50 border border-neutral-100">
            <FiPackage className="mx-auto text-[#102A55] mb-2" size={24} />
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-900">Free Shipping</p>
            <p className="text-xs text-neutral-500 mt-1">On all orders above ₹999 &amp; prepaid orders</p>
          </div>
        </div>
      </section>

      {/* ─── 3. POLICY CONTENT ─── */}
      <section className="max-w-4xl mx-auto px-6 sm:px-8 py-12 sm:py-16">
        <div className="space-y-10 text-neutral-700">
          
          {/* Section 1 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">1.</span> Order Processing &amp; Dispatch
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                All orders placed on <strong>Wearaah.com</strong> are processed and prepared for dispatch from our primary fulfillment warehouse in <strong>Jaipur, Rajasthan</strong>.
              </p>
              <p>
                Orders received before 2:00 PM IST on working days (Monday to Saturday) are typically processed the same day. Orders placed after 2:00 PM, on Sundays, or during national holidays will be processed on the next business day.
              </p>
            </div>
          </div>

          {/* Section 2 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">2.</span> Estimated Delivery Timelines
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed">
              <p>
                We partner with tier-one national logistics providers (including BlueDart, Delhivery, Shadowfax, and DTDC) to ensure quick and secure delivery:
              </p>
              <div className="bg-neutral-50 border border-neutral-200 p-4 space-y-2 rounded-xs">
                <div className="flex justify-between py-1 border-b border-neutral-200/60">
                  <span className="font-semibold text-neutral-800">Jaipur &amp; NCR Region:</span>
                  <span className="text-neutral-600">1 – 2 Business Days</span>
                </div>
                <div className="flex justify-between py-1 border-b border-neutral-200/60">
                  <span className="font-semibold text-neutral-800">Metro Cities (Delhi, Mumbai, Bengaluru, etc.):</span>
                  <span className="text-neutral-600">2 – 4 Business Days</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="font-semibold text-neutral-800">Rest of India &amp; North East:</span>
                  <span className="text-neutral-600">4 – 7 Business Days</span>
                </div>
              </div>
              <p className="text-xs text-neutral-500 italic">
                * Timelines are indicative and may vary slightly during regional holidays, adverse weather, or peak festive sale periods.
              </p>
            </div>
          </div>

          {/* Section 3 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">3.</span> Shipping Charges
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Prepaid Orders:</strong> Free standard shipping on all prepaid orders (UPI, Cards, Net Banking) nationwide.
                </li>
                <li>
                  <strong>Orders Above ₹999:</strong> Free standard delivery across India.
                </li>
                <li>
                  <strong>Orders Below ₹999:</strong> A nominal flat shipping charge of ₹79 is applied at checkout to cover courier costs.
                </li>
                <li>
                  <strong>Cash on Delivery (COD):</strong> A flat handling fee of ₹49 applies on all COD orders.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 4 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">4.</span> Order Tracking
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                As soon as your parcel is handed over to the courier partner, an automated confirmation message containing your tracking AWB number and live tracking link will be sent via SMS and Email.
              </p>
              <p>
                You can also track your shipment at any time by logging into your <Link to="/userprofile" className="text-[#102A55] font-semibold underline">Account Profile</Link> under the "Orders" section.
              </p>
            </div>
          </div>

          {/* Section 5 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">5.</span> Damaged or Tampered Parcels
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                We inspect every garment thoroughly and pack it in tamper-proof Wearaah packaging. If you notice that your outer package has been opened, severely torn, or tampered with:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Please do NOT accept the delivery from the courier agent.</li>
                <li>Take photos or video of the parcel condition.</li>
                <li>Notify our support team immediately within 24 hours at <a href="mailto:wearaahsupport@gmail.com" className="text-[#102A55] font-semibold">wearaahsupport@gmail.com</a>.</li>
              </ul>
            </div>
          </div>

          {/* Section 6 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">6.</span> Contact &amp; Inquiries
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed">
              Have questions about your delivery status or need expedited shipping support? Reach out to our dedicated support team:
            </p>
            <div className="mt-3 p-4 bg-neutral-50 border border-neutral-200 text-xs sm:text-sm space-y-1">
              <p><strong>Email:</strong> wearaahsupport@gmail.com</p>
              <p><strong>Phone:</strong> +91 83062 16137 (Mon – Sat, 10:30 AM – 8:30 PM)</p>
              <p><strong>Warehouse Address:</strong> URS Tower, Plot No. 4, Floor-1, Anand Nagar, Sirsi Road, Khatipura, Jaipur, Rajasthan 302012</p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
