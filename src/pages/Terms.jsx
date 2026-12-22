import React, { useEffect } from "react";
import { Link } from "react-router-dom";

export default function TermsConditions() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-[#F7F6F2] text-[#242424] font-sans">
      {/* ─── HEADER ─── */}
      <section className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-14 sm:py-20 px-5 sm:px-8 lg:px-12">
        <div className="max-w-4xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-[11px] uppercase tracking-[0.18em] text-[#5A5A5A] mb-6 flex items-center gap-2"
          >
            <Link to="/" className="hover:text-[#102A55] transition-colors">
              Home
            </Link>
            <span className="text-[#CBD5E1]">/</span>
            <span className="text-[#102A55] font-semibold">
              Terms &amp; Conditions
            </span>
          </nav>

          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55] mb-3">
            Legal Agreements
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-[#1E1E1E] tracking-tight leading-[1.06]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-4 text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
            Last Updated: November 2026 • Governs the use of www.wearaah.com
          </p>
        </div>
      </section>

      {/* ─── CONTENT ─── */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="space-y-6 text-[#5A5A5A]">
          <div className="bg-white border border-[#EAEAEA] border-l-2 border-l-[#102A55] p-6 sm:p-8 text-sm sm:text-[15px] font-light leading-relaxed">
            <p>
              Welcome to <strong className="font-medium text-[#1E1E1E]">Wearaah</strong> (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). By accessing or making purchases on <strong className="font-medium text-[#1E1E1E]">www.wearaah.com</strong>, you agree to be bound by the following Terms and Conditions. Please review them carefully prior to purchasing.
            </p>
          </div>

          {/* Section 1 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                1.
              </span>
              <span>User Account &amp; Eligibility</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                By using this website, you represent that you are at least 18 years of age or accessing under the supervision of a parent or legal guardian.
              </p>
              <p>
                You are responsible for maintaining the confidentiality of your account credentials, password, and for restricting unauthorized access to your device. Any activity originating from your registered account is deemed to be authorized by you.
              </p>
            </div>
          </div>

          {/* Section 2 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                2.
              </span>
              <span>Product Descriptions &amp; Pricing</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                We strive to represent garment colors, textures, and fits with maximum photographic accuracy. However, slight variations may occur due to individual screen calibration, fabric batch dyes, or digital rendering.
              </p>
              <p>
                All prices are stated in Indian Rupees (INR) and are inclusive of applicable GST taxes. We reserve the right to revise product prices, promotional discounts, and availability without prior notice.
              </p>
            </div>
          </div>

          {/* Section 3 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                3.
              </span>
              <span>Order Acceptance &amp; Cancellation</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                Receipt of an electronic order confirmation does not constitute our definitive acceptance of an order. We reserve the right to decline or cancel any order for reasons including, but not limited to:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Unavailability of raw material or stock-out conditions.</li>
                <li>Identified technical errors in pricing or product details.</li>
                <li>Suspected fraudulent activity or unauthorized payment attempts.</li>
              </ul>
              <p>
                If an order is cancelled after payment deduction, the full amount will be refunded to your original payment source within 3–5 business days.
              </p>
            </div>
          </div>

          {/* Section 4 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                4.
              </span>
              <span>Intellectual Property</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                All content published on this website—including brand name, logo, graphic designs, apparel patterns, photographic assets, text, and source code—is the proprietary property of <strong className="font-medium text-[#1E1E1E]">Wearaah</strong> and protected under Indian Copyright and Trademark laws. Unauthorized reproduction or commercial re-use is strictly prohibited.
              </p>
            </div>
          </div>

          {/* Section 5 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                5.
              </span>
              <span>Governing Law &amp; Jurisdiction</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                These Terms and Conditions and any separate agreements shall be governed by and construed in accordance with the laws of India. Any legal disputes arising out of the use of this website shall be subject to the exclusive jurisdiction of the competent courts in <strong className="font-medium text-[#1E1E1E]">Jaipur, Rajasthan</strong>.
              </p>
            </div>
          </div>

          {/* Section 6 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                6.
              </span>
              <span>Contact Details</span>
            </h2>
            <p className="text-sm sm:text-[15px] font-light leading-relaxed">
              For legal inquiries, clarifications, or feedback concerning these terms, please contact:
            </p>
            <div className="mt-4 p-5 bg-[#F7F6F2] border border-[#EAEAEA] text-xs sm:text-sm font-light space-y-1.5 text-[#5A5A5A]">
              <p><strong className="font-medium text-[#1E1E1E]">Legal Entity:</strong> Wearaah Menswear</p>
              <p>
                <strong className="font-medium text-[#1E1E1E]">Email:</strong>{" "}
                <a
                  href="mailto:wearaahsupport@gmail.com"
                  className="text-[#102A55] font-medium hover:underline"
                >
                  wearaahsupport@gmail.com
                </a>
              </p>
              <p><strong className="font-medium text-[#1E1E1E]">Store Address:</strong> URS Tower, Plot No. 4, Floor-1, Anand Nagar, Sirsi Road, Khatipura, Jaipur, Rajasthan 302012</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
