import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FiRefreshCw, FiCheckCircle, FiClock } from "react-icons/fi";
import RefundReturnAnimation from "../components/RefundReturnAnimation";

export default function RefundPolicy() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-[#F7F6F2] text-[#242424] font-sans">
      {/* ─── HEADER ─── */}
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
              Return &amp; Refund Policy
            </span>
          </nav>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="md:col-span-7 space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                Customer Assurance
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-normal text-[#1E1E1E] tracking-tight leading-[1.06]">
                Return &amp; Refund Policy
              </h1>
              <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed max-w-xl">
                7-Day Hassle-Free Doorstep Returns &amp; Easy Size Exchanges
              </p>
            </div>

            <div className="md:col-span-5">
              <div className="w-full max-w-sm mx-auto md:max-w-none bg-[#F7F6F2] border border-[#EAEAEA] p-5 sm:p-7">
                <RefundReturnAnimation />
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5A5A] text-center mt-4">
                  7-day easy returns &amp; verified refunds
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── HIGHLIGHT BANNER ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 pt-10 sm:pt-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#102A55]">
                01
              </span>
              <FiRefreshCw className="text-[#102A55]" size={18} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1E1E]">
              7-Day Window
            </p>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed mt-2.5">
              Initiate return within 7 days of delivery
            </p>
          </div>

          <div className="border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#102A55]">
                02
              </span>
              <FiCheckCircle className="text-[#102A55]" size={18} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1E1E]">
              Doorstep Pickup
            </p>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed mt-2.5">
              Free reverse pickup from your address
            </p>
          </div>

          <div className="border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#102A55]">
                03
              </span>
              <FiClock className="text-[#102A55]" size={18} />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1E1E]">
              Fast Refunds
            </p>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed mt-2.5">
              Credited within 5–7 business days post inspection
            </p>
          </div>
        </div>
      </section>

      {/* ─── CONTENT ─── */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-16">
        <div className="space-y-6 text-[#5A5A5A]">
          <div className="bg-white border border-[#EAEAEA] border-l-2 border-l-[#102A55] p-5 sm:p-8 text-sm sm:text-[15px] font-light leading-relaxed">
            <p>
              At <strong className="font-medium text-[#1E1E1E]">Wearaah</strong>, we stand behind the quality, craftsmanship, and fit of every menswear piece we create. If you are not completely satisfied with your purchase, we provide a smooth, transparent return and exchange experience.
            </p>
          </div>

          {/* Section 1 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                1.
              </span>
              <span>Return &amp; Exchange Eligibility</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>To qualify for a full refund or size exchange:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Return request must be raised within <strong className="font-medium text-[#1E1E1E]">7 calendar days</strong> from the date of confirmed delivery.</li>
                <li>Garments must be unworn, unwashed, stain-free, and unaltered.</li>
                <li>All original brand tags, labels, barcode stickers, and product packaging must remain intact.</li>
                <li>The original invoice or digital order receipt must accompany the item.</li>
              </ul>
            </div>
          </div>

          {/* Section 2 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                2.
              </span>
              <span>Non-Returnable Items</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>For personal hygiene and safety protocols, the following items cannot be returned or exchanged:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Customized, tailored, or altered items.</li>
                <li>Socks and intimate accessories.</li>
                <li>Items marked explicitly as &quot;Final Clearance&quot; or &quot;Non-Returnable&quot; on the product detail page.</li>
              </ul>
            </div>
          </div>

          {/* Section 3 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                3.
              </span>
              <span>How to Initiate a Return or Exchange</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <ol className="list-decimal pl-5 space-y-2.5">
                <li>
                  <strong className="font-medium text-[#1E1E1E]">Step 1:</strong> Log in to your Wearaah account and navigate to{" "}
                  <Link
                    to="/userprofile"
                    className="text-[#102A55] font-medium border-b border-[#102A55]/40 hover:border-[#102A55] transition-colors"
                  >
                    Profile &gt; Orders
                  </Link>
                  .
                </li>
                <li>
                  <strong className="font-medium text-[#1E1E1E]">Step 2:</strong> Select the item you wish to return/exchange and choose your reason along with the preferred resolution (Refund or Exchange).
                </li>
                <li>
                  <strong className="font-medium text-[#1E1E1E]">Step 3:</strong> Our logistics partner will arrange a doorstep reverse pickup within 24–48 hours. Please keep the item packed safely with tags intact.
                </li>
                <li>
                  <strong className="font-medium text-[#1E1E1E]">Step 4:</strong> Once the parcel reaches our warehouse and passes quality inspection, your refund or replacement will be initiated immediately.
                </li>
              </ol>
            </div>
          </div>

          {/* Section 4 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                4.
              </span>
              <span>Refund Processing &amp; Timelines</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong className="font-medium text-[#1E1E1E]">Prepaid Orders (Cards, Net Banking, UPI):</strong> The full refund amount is credited directly back to the original payment source within <strong className="font-medium text-[#1E1E1E]">5 to 7 business days</strong> following quality verification.
                </li>
                <li>
                  <strong className="font-medium text-[#1E1E1E]">Cash on Delivery (COD) Orders:</strong> Refunds are processed directly via secure bank transfer (NEFT) or UPI. You will receive an SMS/Email link to provide your preferred bank account or UPI ID.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 5 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                5.
              </span>
              <span>In-Store Returns</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                Customers residing in or visiting <strong className="font-medium text-[#1E1E1E]">Jaipur</strong> may also return or exchange online purchases directly at our flagship store:
              </p>
              <div className="bg-[#F7F6F2] p-5 border border-[#EAEAEA] text-xs sm:text-sm font-light space-y-1 text-[#5A5A5A]">
                <p className="font-medium text-[#1E1E1E]">Wearaah Flagship Store</p>
                <p>URS Tower, Plot No. 4, Floor-1, Anand Nagar, Sirsi Road, Khatipura, Jaipur, Rajasthan 302012</p>
                <p>Open All 7 Days: 10:30 AM – 8:30 PM</p>
              </div>
            </div>
          </div>

          {/* Section 6 */}
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                6.
              </span>
              <span>Need Assistance?</span>
            </h2>
            <p className="text-sm sm:text-[15px] font-light leading-relaxed">
              Our customer care desk is always here to assist you with order status, pickups, or sizing concerns:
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
              <p><strong className="font-medium text-[#1E1E1E]">Helpline:</strong> +91 83062 16137 (Mon – Sat, 10:30 AM – 8:30 PM)</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
