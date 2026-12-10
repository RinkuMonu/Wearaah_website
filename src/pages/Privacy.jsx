import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FiShield, FiLock, FiEye, FiServer } from "react-icons/fi";

export default function PrivacyPolicy() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-white text-neutral-900 font-sans">
      <style>{`
        @keyframes fadeUpIn {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .privacy-fade-up {
          animation: fadeUpIn 0.55s ease-out both;
        }
        .privacy-fade-up-1 {
          animation: fadeUpIn 0.55s ease-out 0.1s both;
        }
        .privacy-fade-up-2 {
          animation: fadeUpIn 0.55s ease-out 0.2s both;
        }
      `}</style>
      {/* ─── HEADER ─── */}
      <section className="bg-neutral-50 border-b border-neutral-200 py-12 sm:py-16 px-6 sm:px-8 text-center">
        <div className="max-w-4xl mx-auto privacy-fade-up">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#08266B]">
            Legal &amp; Compliance
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-neutral-900 mt-2 mb-3">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal">
            Last Updated: November 2026 • Effective Date: January 1, 2026
          </p>
        </div>
      </section>

      {/* ─── CONTENT ─── */}
      <section className="max-w-4xl mx-auto px-6 sm:px-8 py-12 sm:py-16">
        <div className="space-y-10 text-neutral-700">
          
          <div className="text-sm sm:text-[15px] leading-relaxed border-l-2 border-[#08266B] pl-4 py-3 bg-neutral-50/60 rounded-r-sm privacy-fade-up-1 transition-all duration-300 hover:shadow-sm">
            <p>
              At <strong>Wearaah</strong>, your privacy and personal data security are of utmost importance. This Privacy Policy outlines the information we collect, how we protect it, and your rights concerning your personal data when using <strong>www.wearaah.com</strong>.
            </p>
          </div>

          {/* Section 1 */}
          <div className="p-6 sm:p-7 rounded-sm border border-neutral-200/80 bg-white privacy-fade-up-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-[#08266B]/30">
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">1.</span> Personal Information We Collect
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>When you visit or make a purchase on Wearaah, we collect the following categories of information:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Identity &amp; Contact Data:</strong> Name, shipping address, billing address, email address, and mobile phone number.</li>
                <li><strong>Order &amp; Transaction Details:</strong> Products purchased, order amounts, payment confirmations, and return/exchange records.</li>
                <li><strong>Device &amp; Technical Information:</strong> IP address, browser type, device identifiers, and browsing activity across our website.</li>
                <li><strong>Account Credentials:</strong> Login credentials, saved delivery addresses, and wishlist preferences.</li>
              </ul>
              <p className="text-xs text-neutral-500 italic mt-1">
                * Note: We never store your full credit/debit card numbers or CVV. All payments are processed through RBI-authorized secure payment gateways.
              </p>
            </div>
          </div>

          {/* Section 2 */}
          <div className="p-6 sm:p-7 rounded-sm border border-neutral-200/80 bg-white privacy-fade-up-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-[#08266B]/30">
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">2.</span> How We Use Your Information
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>We use your information exclusively for legitimate business purposes:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>To process, pack, invoice, and dispatch your orders.</li>
                <li>To send transactional updates regarding order confirmation, shipment tracking, and delivery notifications.</li>
                <li>To facilitate seamless exchanges, size adjustments, and refunds.</li>
                <li>To personalize your shopping experience and recommend styles matching your past preferences.</li>
                <li>To detect and prevent fraudulent transactions, identity theft, or unauthorized access.</li>
              </ul>
            </div>
          </div>

          {/* Section 3 */}
          <div className="p-6 sm:p-7 rounded-sm border border-neutral-200/80 bg-white privacy-fade-up-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-[#08266B]/30">
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">3.</span> Sharing With Trusted Third Parties
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                We do not sell, rent, or trade your personal data to any external marketing agencies. Your data is shared strictly with essential service providers who adhere to rigorous confidentiality agreements:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Logistics Partners:</strong> Delivery carriers (BlueDart, Delhivery, etc.) receive your name, contact, and shipping address solely to deliver your orders.</li>
                <li><strong>Payment Gateways:</strong> Authorized payment processors for tokenized transaction processing.</li>
                <li><strong>Cloud Infrastructure:</strong> Encrypted hosting and database providers operating under ISO-certified security protocols.</li>
              </ul>
            </div>
          </div>

          {/* Section 4 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">4.</span> Cookies &amp; Tracking Technologies
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>
                Wearaah utilizes essential cookies to maintain your shopping cart items, keep you authenticated across browsing sessions, and analyze site performance. You can disable non-essential cookies via your browser settings at any time without impacting basic shopping functionality.
              </p>
            </div>
          </div>

          {/* Section 5 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">5.</span> Your Rights &amp; Data Choices
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed">
              <p>You have full ownership of your personal data:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Access &amp; Edit:</strong> You can view and update your personal profile, addresses, and details via your Account dashboard.</li>
                <li><strong>Opt-Out:</strong> You can unsubscribe from marketing newsletters at any time by clicking "Unsubscribe" in any email.</li>
                <li><strong>Data Deletion:</strong> You can request permanent account deletion by contacting our privacy officer.</li>
              </ul>
            </div>
          </div>

          {/* Section 6 */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-neutral-900 mb-3 flex items-center gap-2">
              <span className="text-[#08266B]">6.</span> Contact Our Privacy Desk
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed">
              For any questions, grievances, or requests regarding this Privacy Policy, please write to us:
            </p>
            <div className="mt-3 p-4 bg-neutral-50 border border-neutral-200 text-xs sm:text-sm space-y-1">
              <p><strong>Brand:</strong> Wearaah (A Unit for Menswear Excellence)</p>
              <p><strong>Email:</strong> wearaahsupport@gmail.com</p>
              <p><strong>Registered Address:</strong> URS Tower, Plot No. 4, Floor-1, Anand Nagar, Sirsi Road, Khatipura, Jaipur, Rajasthan 302012</p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
