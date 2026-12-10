import React, { useEffect } from "react";
import { Link } from "react-router-dom";

export default function TermsConditions() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-white text-neutral-900 font-sans">
      {/* ─── HEADER ─── */}
      <section className="bg-neutral-50 border-b border-neutral-200 py-12 sm:py-16 px-6 sm:px-8 text-center">
        <div className="max-w-4xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#08266B]">
            Legal Agreements
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-neutral-900 mt-2 mb-3">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal">
            Last Updated: November 2026 • Governs the use of www.wearaah.com
          </p>
        </div>
      </section>

      {/* ─── CONTENT ─── */}
      <section className="max-w-4xl mx-auto px-6 sm:px-8 py-12 sm:py-16">
        <div className="space-y-10 text-neutral-700">
          
          <div className="text-sm sm:text-[15px] leading-relaxed border-l-2 border-[#08266B] pl-4 py-1 bg-neutral-50/60">
            <p>
              Welcome to <strong>Wearaah</strong> ("we," "our," or "us"). By accessing or making purchases on <strong>www.wearaah.com</strong>, you agree to be bound by the following Terms and Conditions. Please review them carefully prior to purchasing.
            </p>
          </div>

          {/* Section 1 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">1.</span> User Account &amp; Eligibility
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                By using this website, you represent that you are at least 18 years of age or accessing under the supervision of a parent or legal guardian.
              </p>
              <p>
                You are responsible for maintaining the confidentiality of your account credentials, password, and for restricting unauthorized access to your device. Any activity originating from your registered account is deemed to be authorized by you.
              </p>
            </div>
          </div>

          {/* Section 2 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">2.</span> Product Descriptions &amp; Pricing
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                We strive to represent garment colors, textures, and fits with maximum photographic accuracy. However, slight variations may occur due to individual screen calibration, fabric batch dyes, or digital rendering.
              </p>
              <p>
                All prices are stated in Indian Rupees (INR) and are inclusive of applicable GST taxes. We reserve the right to revise product prices, promotional discounts, and availability without prior notice.
              </p>
            </div>
          </div>

          {/* Section 3 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">3.</span> Order Acceptance &amp; Cancellation
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                Receipt of an electronic order confirmation does not constitute our definitive acceptance of an order. We reserve the right to decline or cancel any order for reasons including, but not limited to:
              </p>
              <ul className="list-disc pl-5 space-y-1">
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
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">4.</span> Intellectual Property
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                All content published on this website—including brand name, logo, graphic designs, apparel patterns, photographic assets, text, and source code—is the proprietary property of <strong>Wearaah</strong> and protected under Indian Copyright and Trademark laws. Unauthorized reproduction or commercial re-use is strictly prohibited.
              </p>
            </div>
          </div>

          {/* Section 5 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">5.</span> Governing Law &amp; Jurisdiction
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                These Terms and Conditions and any separate agreements shall be governed by and construed in accordance with the laws of India. Any legal disputes arising out of the use of this website shall be subject to the exclusive jurisdiction of the competent courts in <strong>Jaipur, Rajasthan</strong>.
              </p>
            </div>
          </div>

          {/* Section 6 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">6.</span> Contact Details
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed">
              For legal inquiries, clarifications, or feedback concerning these terms, please contact:
            </p>
            <div className="mt-3 p-4 bg-neutral-50 border border-neutral-200 text-xs sm:text-sm space-y-1">
              <p><strong>Legal Entity:</strong> Wearaah Menswear</p>
              <p><strong>Email:</strong> wearaahsupport@gmail.com</p>
              <p><strong>Store Address:</strong> URS Tower, Plot No. 4, Floor-1, Anand Nagar, Sirsi Road, Khatipura, Jaipur, Rajasthan 302012</p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
