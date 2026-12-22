import React, { useEffect } from "react";
import { Link } from "react-router-dom";

export default function PrivacyPolicy() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-[#F7F6F2] text-[#242424] font-sans">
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
      <section className="bg-[#FFFFFF] border-b border-[#EAEAEA] py-14 sm:py-20 px-5 sm:px-8 lg:px-12">
        <div className="max-w-4xl mx-auto privacy-fade-up">
          <nav
            aria-label="Breadcrumb"
            className="text-[11px] uppercase tracking-[0.18em] text-[#5A5A5A] mb-6 flex items-center gap-2"
          >
            <Link to="/" className="hover:text-[#102A55] transition-colors">
              Home
            </Link>
            <span className="text-[#CBD5E1]">/</span>
            <span className="text-[#102A55] font-semibold">Privacy Policy</span>
          </nav>

          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55] mb-3">
            Legal &amp; Compliance
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-[#1E1E1E] tracking-tight leading-[1.06]">
            Privacy Policy
          </h1>
          <p className="mt-4 text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
            Last Updated: November 2026 • Effective Date: January 1, 2026
          </p>
        </div>
      </section>

      {/* ─── CONTENT ─── */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="space-y-6 text-[#5A5A5A]">
          <div className="bg-white border border-[#EAEAEA] border-l-2 border-l-[#102A55] p-6 sm:p-8 text-sm sm:text-[15px] font-light leading-relaxed privacy-fade-up-1">
            <p>
              At <strong className="font-medium text-[#1E1E1E]">Wearaah</strong>, your privacy and personal data security are of utmost importance. This Privacy Policy outlines the information we collect, how we protect it, and your rights concerning your personal data when using <strong className="font-medium text-[#1E1E1E]">www.wearaah.com</strong>.
            </p>
          </div>

          {/* Section 1 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9 privacy-fade-up-2">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                1.
              </span>
              <span>Personal Information We Collect</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>When you visit or make a purchase on Wearaah, we collect the following categories of information:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong className="font-medium text-[#1E1E1E]">Identity &amp; Contact Data:</strong> Name, shipping address, billing address, email address, and mobile phone number.</li>
                <li><strong className="font-medium text-[#1E1E1E]">Order &amp; Transaction Details:</strong> Products purchased, order amounts, payment confirmations, and return/exchange records.</li>
                <li><strong className="font-medium text-[#1E1E1E]">Device &amp; Technical Information:</strong> IP address, browser type, device identifiers, and browsing activity across our website.</li>
                <li><strong className="font-medium text-[#1E1E1E]">Account Credentials:</strong> Login credentials, saved delivery addresses, and wishlist preferences.</li>
              </ul>
              <p className="text-xs text-[#5A5A5A] italic pt-1">
                * Note: We never store your full credit/debit card numbers or CVV. All payments are processed through RBI-authorized secure payment gateways.
              </p>
            </div>
          </div>

          {/* Section 2 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9 privacy-fade-up-2">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                2.
              </span>
              <span>How We Use Your Information</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>We use your information exclusively for legitimate business purposes:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>To process, pack, invoice, and dispatch your orders.</li>
                <li>To send transactional updates regarding order confirmation, shipment tracking, and delivery notifications.</li>
                <li>To facilitate seamless exchanges, size adjustments, and refunds.</li>
                <li>To personalize your shopping experience and recommend styles matching your past preferences.</li>
                <li>To detect and prevent fraudulent transactions, identity theft, or unauthorized access.</li>
              </ul>
            </div>
          </div>

          {/* Section 3 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9 privacy-fade-up-2">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                3.
              </span>
              <span>Sharing With Trusted Third Parties</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                We do not sell, rent, or trade your personal data to any external marketing agencies. Your data is shared strictly with essential service providers who adhere to rigorous confidentiality agreements:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong className="font-medium text-[#1E1E1E]">Logistics Partners:</strong> Delivery carriers (BlueDart, Delhivery, etc.) receive your name, contact, and shipping address solely to deliver your orders.</li>
                <li><strong className="font-medium text-[#1E1E1E]">Payment Gateways:</strong> Authorized payment processors for tokenized transaction processing.</li>
                <li><strong className="font-medium text-[#1E1E1E]">Cloud Infrastructure:</strong> Encrypted hosting and database providers operating under ISO-certified security protocols.</li>
              </ul>
            </div>
          </div>

          {/* Section 4 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9 privacy-fade-up-2">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                4.
              </span>
              <span>Cookies &amp; Tracking Technologies</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>
                Wearaah utilizes essential cookies to maintain your shopping cart items, keep you authenticated across browsing sessions, and analyze site performance. You can disable non-essential cookies via your browser settings at any time without impacting basic shopping functionality.
              </p>
            </div>
          </div>

          {/* Section 5 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9 privacy-fade-up-2">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                5.
              </span>
              <span>Your Rights &amp; Data Choices</span>
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] font-light leading-relaxed">
              <p>You have full ownership of your personal data:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong className="font-medium text-[#1E1E1E]">Access &amp; Edit:</strong> You can view and update your personal profile, addresses, and details via your Account dashboard.</li>
                <li><strong className="font-medium text-[#1E1E1E]">Opt-Out:</strong> You can unsubscribe from marketing newsletters at any time by clicking &quot;Unsubscribe&quot; in any email.</li>
                <li><strong className="font-medium text-[#1E1E1E]">Data Deletion:</strong> You can request permanent account deletion by contacting our privacy officer.</li>
              </ul>
            </div>
          </div>

          {/* Section 6 */}
          <div className="bg-white border border-[#EAEAEA] p-7 sm:p-9 privacy-fade-up-2">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#1E1E1E] tracking-tight mb-4 flex items-baseline gap-2.5">
              <span className="text-sm font-sans font-semibold tracking-[0.18em] text-[#102A55]">
                6.
              </span>
              <span>Contact Our Privacy Desk</span>
            </h2>
            <p className="text-sm sm:text-[15px] font-light leading-relaxed">
              For any questions, grievances, or requests regarding this Privacy Policy, please write to us:
            </p>
            <div className="mt-4 p-5 bg-[#F7F6F2] border border-[#EAEAEA] text-xs sm:text-sm font-light space-y-1.5 text-[#5A5A5A]">
              <p><strong className="font-medium text-[#1E1E1E]">Brand:</strong> Wearaah (A Unit for Menswear Excellence)</p>
              <p>
                <strong className="font-medium text-[#1E1E1E]">Email:</strong>{" "}
                <a
                  href="mailto:wearaahsupport@gmail.com"
                  className="text-[#102A55] font-medium hover:underline"
                >
                  wearaahsupport@gmail.com
                </a>
              </p>
              <p><strong className="font-medium text-[#1E1E1E]">Registered Address:</strong> URS Tower, Plot No. 4, Floor-1, Anand Nagar, Sirsi Road, Khatipura, Jaipur, Rajasthan 302012</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
