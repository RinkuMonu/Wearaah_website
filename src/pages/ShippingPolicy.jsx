import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FiTruck, FiClock, FiPackage } from "react-icons/fi";
import ShippingPolicyAnimation from "../components/ShippingPolicyAnimation";

export default function ShippingPolicy() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-[#F7F6F2] text-[#242424] font-sans">
      {/* ─── 1. HEADER ─── */}
      <section className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-10 sm:py-20 px-4 sm:px-6 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-[11px] uppercase tracking-[0.18em] text-[#5A5A5A] mb-7 flex items-center gap-2"
          >
            <Link to="/" className="hover:text-[#102A55] transition-colors">
              Home
            </Link>
            <span className="text-[#CBD5E1]">/</span>
            <span className="text-[#102A55] font-semibold">
              Shipping Policy
            </span>
          </nav>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="md:col-span-7 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                Orders &amp; Logistics
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-normal text-[#1E1E1E] tracking-tight leading-[1.06]">
                Shipping &amp; Delivery Policy
              </h1>
              <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed max-w-xl">
                Last Updated: November 2026 • Effective for all Wearaah orders across India
              </p>
            </div>

            <div className="md:col-span-5">
              <div className="w-full max-w-sm mx-auto md:max-w-none bg-[#F7F6F2] border border-[#EAEAEA] p-5 sm:p-7">
                <ShippingPolicyAnimation />
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5A5A] text-center mt-4">
                  Fast dispatch across 19,000+ Indian pin codes
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. HIGHLIGHTS BANNER ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 pt-10 sm:pt-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#102A55]">
                01
              </span>
              <FiTruck className="text-[#102A55]" size={18} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1E1E]">
              Pan-India Coverage
            </p>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed mt-2.5">
              Delivering to 19,000+ pin codes nationwide
            </p>
          </div>

          <div className="border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#102A55]">
                02
              </span>
              <FiClock className="text-[#102A55]" size={18} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1E1E]">
              Fast Dispatch
            </p>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed mt-2.5">
              Orders dispatched within 24–48 business hours
            </p>
          </div>

          <div className="border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#102A55]">
                03
              </span>
              <FiPackage className="text-[#102A55]" size={18} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1E1E]">
              Free Shipping
            </p>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed mt-2.5">
              On all orders above ₹999 &amp; prepaid orders
            </p>
          </div>
        </div>
      </section>

      {/* ─── 3. POLICY CONTENT ─── */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-16">
        <div className="space-y-6 text-[#5A5A5A]">
          {/* Section 1 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                1.
              </span>
              <span>Order Processing &amp; Dispatch</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                All orders placed on <strong className="font-medium text-[#1E1E1E]">Wearaah.com</strong> are processed and prepared for dispatch from our primary fulfillment warehouse in <strong className="font-medium text-[#1E1E1E]">Jaipur, Rajasthan</strong>.
              </p>
              <p>
                Orders received before 2:00 PM IST on working days (Monday to Saturday) are typically processed the same day. Orders placed after 2:00 PM, on Sundays, or during national holidays will be processed on the next business day.
              </p>
            </div>
          </div>

          {/* Section 2 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                2.
              </span>
              <span>Estimated Delivery Timelines</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                We partner with tier-one national logistics providers (including BlueDart, Delhivery, Shadowfax, and DTDC) to ensure quick and secure delivery:
              </p>
              <div className="bg-[#F7F6F2] border border-[#EAEAEA] p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4 py-1.5 border-b border-[#EAEAEA]">
                  <span className="font-medium text-[#1E1E1E]">Jaipur &amp; NCR Region:</span>
                  <span className="text-[#5A5A5A]">1 – 2 Business Days</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4 py-1.5 border-b border-[#EAEAEA]">
                  <span className="font-medium text-[#1E1E1E]">Metro Cities (Delhi, Mumbai, Bengaluru, etc.):</span>
                  <span className="text-[#5A5A5A]">2 – 4 Business Days</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4 py-1.5">
                  <span className="font-medium text-[#1E1E1E]">Rest of India &amp; North East:</span>
                  <span className="text-[#5A5A5A]">4 – 7 Business Days</span>
                </div>
              </div>
              <p className="text-xs text-[#5A5A5A] italic pt-1">
                * Timelines are indicative and may vary slightly during regional holidays, adverse weather, or peak festive sale periods.
              </p>
            </div>
          </div>

          {/* Section 3 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                3.
              </span>
              <span>Shipping Charges</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong className="font-medium text-[#1E1E1E]">Prepaid Orders:</strong> Free standard shipping on all prepaid orders (UPI, Cards, Net Banking) nationwide.
                </li>
                <li>
                  <strong className="font-medium text-[#1E1E1E]">Orders Above ₹999:</strong> Free standard delivery across India.
                </li>
                <li>
                  <strong className="font-medium text-[#1E1E1E]">Orders Below ₹999:</strong> A nominal flat shipping charge of ₹79 is applied at checkout to cover courier costs.
                </li>
                <li>
                  <strong className="font-medium text-[#1E1E1E]">Cash on Delivery (COD):</strong> A flat handling fee of ₹49 applies on all COD orders.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 4 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                4.
              </span>
              <span>Order Tracking</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                As soon as your parcel is handed over to the courier partner, an automated confirmation message containing your tracking AWB number and live tracking link will be sent via SMS and Email.
              </p>
              <p>
                You can also track your shipment at any time by logging into your{" "}
                <Link to="/userprofile" className="text-[#102A55] font-medium border-b border-[#102A55]/40 hover:border-[#102A55] transition-colors">
                  Account Profile
                </Link>{" "}
                under the &quot;Orders&quot; section.
              </p>
            </div>
          </div>

          {/* Section 5 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                5.
              </span>
              <span>Damaged or Tampered Parcels</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                We inspect every garment thoroughly and pack it in tamper-proof Wearaah packaging. If you notice that your outer package has been opened, severely torn, or tampered with:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Please do NOT accept the delivery from the courier agent.</li>
                <li>Take photos or video of the parcel condition.</li>
                <li>
                  Notify our support team immediately within 24 hours at{" "}
                  <a
                    href="mailto:wearaahsupport@gmail.com"
                    className="text-[#102A55] font-medium hover:underline"
                  >
                    wearaahsupport@gmail.com
                  </a>
                  .
                </li>
              </ul>
            </div>
          </div>

          {/* Section 6 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                6.
              </span>
              <span>Contact &amp; Inquiries</span>
            </h2>
            <p className="text-sm sm:text-[15px] font-light leading-relaxed">
              Have questions about your delivery status or need expedited shipping support? Reach out to our dedicated support team:
            </p>
            <div className="mt-4 p-5 bg-[#F7F6F2] border border-[#EAEAEA] text-xs sm:text-sm font-light space-y-1.5 text-[#5A5A5A]">
              <p>
                <strong className="font-medium text-[#1E1E1E]">Email:</strong>{" "}
                <a
                  href="mailto:wearaahsupport@gmail.com"
                  className="text-[#102A55] font-medium hover:underline"
                >
                  wearaahsupport@gmail.com
                </a>
              </p>
              <p><strong className="font-medium text-[#1E1E1E]">Phone:</strong> +91 83062 16137 (Mon – Sat, 10:30 AM – 8:30 PM)</p>
              <p><strong className="font-medium text-[#1E1E1E]">Warehouse Address:</strong> URS Tower, Plot No. 4, Floor-1, Anand Nagar, Sirsi Road, Khatipura, Jaipur, Rajasthan 302012</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
