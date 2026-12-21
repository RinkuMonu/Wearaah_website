import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FiRefreshCw, FiCheckCircle, FiClock, FiHelpCircle } from "react-icons/fi";
import RefundReturnAnimation from "../components/RefundReturnAnimation";

export default function RefundPolicy() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-white text-neutral-900 font-sans">
      {/* ─── HEADER ─── */}
      <section className="bg-neutral-50 border-b border-neutral-200 py-12 sm:py-16 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-[1fr_0.85fr] gap-8 lg:gap-12 items-center">
          <div className="text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#102A55]">
              Customer Assurance
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-neutral-900 mt-2 mb-3">
              Return &amp; Refund Policy
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 font-normal">
              7-Day Hassle-Free Doorstep Returns &amp; Easy Size Exchanges
            </p>
          </div>
          <div className="w-full max-w-sm mx-auto md:max-w-none bg-white border border-neutral-200 p-4 sm:p-6">
            <RefundReturnAnimation />
            <p className="text-[11px] text-neutral-500 text-center mt-3">
              7-day easy returns &amp; verified refunds
            </p>
          </div>
        </div>
      </section>

      {/* ─── HIGHLIGHT BANNER ─── */}
      <section className="border-b border-neutral-200 bg-white py-8 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="p-4 rounded-xs bg-neutral-50 border border-neutral-100">
            <FiRefreshCw className="mx-auto text-[#102A55] mb-2" size={24} />
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-900">7-Day Window</p>
            <p className="text-xs text-neutral-500 mt-1">Initiate return within 7 days of delivery</p>
          </div>
          <div className="p-4 rounded-xs bg-neutral-50 border border-neutral-100">
            <FiCheckCircle className="mx-auto text-[#102A55] mb-2" size={24} />
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-900">Doorstep Pickup</p>
            <p className="text-xs text-neutral-500 mt-1">Free reverse pickup from your address</p>
          </div>
          <div className="p-4 rounded-xs bg-neutral-50 border border-neutral-100">
            <FiClock className="mx-auto text-[#102A55] mb-2" size={24} />
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-900">Fast Refunds</p>
            <p className="text-xs text-neutral-500 mt-1">Credited within 5–7 business days post inspection</p>
          </div>
        </div>
      </section>

      {/* ─── CONTENT ─── */}
      <section className="max-w-4xl mx-auto px-6 sm:px-8 py-12 sm:py-16">
        <div className="space-y-10 text-neutral-700">
          
          <div className="text-sm sm:text-[15px] leading-relaxed border-l-2 border-[#102A55] pl-4 py-1 bg-neutral-50/60">
            <p>
              At <strong>Wearaah</strong>, we stand behind the quality, craftsmanship, and fit of every menswear piece we create. If you are not completely satisfied with your purchase, we provide a smooth, transparent return and exchange experience.
            </p>
          </div>

          {/* Section 1 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">1.</span> Return &amp; Exchange Eligibility
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>To qualify for a full refund or size exchange:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Return request must be raised within <strong>7 calendar days</strong> from the date of confirmed delivery.</li>
                <li>Garments must be unworn, unwashed, stain-free, and unaltered.</li>
                <li>All original brand tags, labels, barcode stickers, and product packaging must remain intact.</li>
                <li>The original invoice or digital order receipt must accompany the item.</li>
              </ul>
            </div>
          </div>

          {/* Section 2 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">2.</span> Non-Returnable Items
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>For personal hygiene and safety protocols, the following items cannot be returned or exchanged:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Customized, tailored, or altered items.</li>
                <li>Socks and intimate accessories.</li>
                <li>Items marked explicitly as "Final Clearance" or "Non-Returnable" on the product detail page.</li>
              </ul>
            </div>
          </div>

          {/* Section 3 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">3.</span> How to Initiate a Return or Exchange
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <ol className="list-decimal pl-5 space-y-2">
                <li>
                  <strong>Step 1:</strong> Log in to your Wearaah account and navigate to <Link to="/userprofile" className="text-[#102A55] font-semibold underline">Profile &gt; Orders</Link>.
                </li>
                <li>
                  <strong>Step 2:</strong> Select the item you wish to return/exchange and choose your reason along with the preferred resolution (Refund or Exchange).
                </li>
                <li>
                  <strong>Step 3:</strong> Our logistics partner will arrange a doorstep reverse pickup within 24–48 hours. Please keep the item packed safely with tags intact.
                </li>
                <li>
                  <strong>Step 4:</strong> Once the parcel reaches our warehouse and passes quality inspection, your refund or replacement will be initiated immediately.
                </li>
              </ol>
            </div>
          </div>

          {/* Section 4 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">4.</span> Refund Processing &amp; Timelines
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Prepaid Orders (Cards, Net Banking, UPI):</strong> The full refund amount is credited directly back to the original payment source within <strong>5 to 7 business days</strong> following quality verification.
                </li>
                <li>
                  <strong>Cash on Delivery (COD) Orders:</strong> Refunds are processed directly via secure bank transfer (NEFT) or UPI. You will receive an SMS/Email link to provide your preferred bank account or UPI ID.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 5 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">5.</span> In-Store Returns
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                Customers residing in or visiting <strong>Jaipur</strong> may also return or exchange online purchases directly at our flagship store:
              </p>
              <div className="bg-neutral-50 p-4 border border-neutral-200 rounded-xs text-xs sm:text-sm">
                <p className="font-bold text-neutral-900">Wearaah Flagship Store</p>
                <p className="text-neutral-600 mt-0.5">URS Tower, Plot No. 4, Floor-1, Anand Nagar, Sirsi Road, Khatipura, Jaipur, Rajasthan 302012</p>
                <p className="text-neutral-600 mt-1">Open All 7 Days: 10:30 AM – 8:30 PM</p>
              </div>
            </div>
          </div>

          {/* Section 6 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#102A55]">6.</span> Need Assistance?
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed">
              Our customer care desk is always here to assist you with order status, pickups, or sizing concerns:
            </p>
            <div className="mt-3 p-4 bg-neutral-50 border border-neutral-200 text-xs sm:text-sm space-y-1">
              <p><strong>Email:</strong> wearaahsupport@gmail.com</p>
              <p><strong>Helpline:</strong> +91 83062 16137 (Mon – Sat, 10:30 AM – 8:30 PM)</p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
