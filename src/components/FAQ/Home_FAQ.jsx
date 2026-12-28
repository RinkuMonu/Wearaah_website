import { useState, useEffect } from "react";
import api from "../service/axios";
import { FiChevronDown, FiHelpCircle, FiMail } from "react-icons/fi";

const DEFAULT_FAQS = [
  {
    _id: "faq-1",
    question: "What is Wearaah's standard delivery timeframe and shipping policy?",
    answer:
      "We offer complimentary express delivery across India on all prepaid orders. Typical delivery takes 2 to 4 business days in metro cities and 3 to 6 days across other regions. Each order is dispatched in luxury protective packaging with real-time tracking.",
  },
  {
    _id: "faq-2",
    question: "How do returns and exchanges work?",
    answer:
      "Wearaah provides a seamless 7-day doorstep return and size exchange policy. Items must be unworn, unwashed, and retained with original tags intact. You can initiate a return or exchange directly from your account dashboard or by contacting our concierge.",
  },
  {
    _id: "faq-3",
    question: "Are all garments 100% authentic and designer certified?",
    answer:
      "Every single garment hosted on Wearaah is guaranteed 100% authentic. We source exclusively from verified designer houses, master weavers, and certified luxury manufacturers with strict multi-point fabric and stitching inspections.",
  },
  {
    _id: "faq-4",
    question: "How can I ensure accurate sizing before purchasing?",
    answer:
      "Each product page includes our comprehensive Sartorial Size Guide with exact chest, shoulder, waist, and length measurements in both inches and centimeters. If you are between sizes, our stylists recommend ordering your standard tailored fit or reaching out to our concierge for bespoke guidance.",
  },
  {
    _id: "faq-5",
    question: "Which payment options and EMI plans are accepted?",
    answer:
      "We support all major payment methods including UPI (Google Pay, PhonePe, Paytm), Credit & Debit Cards (Visa, MasterCard, Amex), Net Banking across 50+ banks, interest-free EMI options, and Cash on Delivery (COD) on eligible pin codes.",
  },
];

export default function Home_FAQ() {
  const [faqs, setFaqs] = useState(DEFAULT_FAQS);
  const [openId, setOpenId] = useState(DEFAULT_FAQS[0]._id);

  useEffect(() => {
    let isMounted = true;
    const fetchFaqs = async () => {
      try {
        const res = await api.get(`/faq?category=General`);
        const active = (res.data?.faqs || []).filter((f) => f.isActive);
        if (isMounted && active.length > 0) {
          setFaqs(active);
          setOpenId(active[0]._id);
        }
      } catch (err) {
        // Silently preserve default luxury FAQs on API latency
      }
    };
    fetchFaqs();
    return () => {
      isMounted = false;
    };
  }, []);

  const toggle = (id) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <section className="py-12 sm:py-16 bg-[#F7F6F2] border-t border-[#EAEAEA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-8 lg:gap-16 items-start">
          {/* Left Sticky Info Column */}
          <div className="lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#102A55] uppercase mb-2">
              <FiHelpCircle size={14} />
              <span>SUPPORT & ASSISTANCE</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-medium text-[#102A55] leading-snug mb-3 uppercase tracking-[0.1em]">
              Got questions?<br />We've got answers.
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] font-normal leading-relaxed mb-6 sm:mb-8">
              Everything you need to know about shopping with us. Can't find what you're looking for? Reach out to our team.
            </p>

            <div className="p-4 sm:p-6 bg-white border border-[#EAEAEA] rounded-xl">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#102A55] mb-1.5">
                Need Help with Sizing or Orders?
              </h4>
              <p className="text-xs text-[#475569] mb-4 font-normal">
                Our customer assistance team is available Monday through Saturday.
              </p>
              <a
                href="mailto:wearaahsupport@gmail.com"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#102A55] hover:underline transition-colors break-all"
              >
                <FiMail size={14} className="shrink-0" />
                <span>wearaahsupport@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Right Accordion */}
          <div className="divide-y divide-[#EAEAEA] border border-[#EAEAEA] bg-white rounded-xl p-4 sm:p-6 md:p-8">
            {faqs.map((faq) => {
              const isOpen = openId === faq._id;
              return (
                <div key={faq._id} className="py-4 first:pt-0 last:pb-0">
                  <button
                    onClick={() => toggle(faq._id)}
                    className="w-full flex items-center justify-between gap-4 text-left group cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span
                      className={`text-sm transition-colors ${
                        isOpen
                          ? "text-[#102A55] font-semibold"
                          : "text-[#102A55] font-normal group-hover:text-[#102A55]"
                      }`}
                    >
                      {faq.question}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        isOpen
                          ? "bg-[#102A55] border-[#102A55] text-white rotate-180"
                          : "border-[#EAEAEA] bg-[#F7F6F2] text-[#102A55] group-hover:border-[#102A55] group-hover:text-[#102A55]"
                      }`}
                    >
                      <FiChevronDown size={14} />
                    </span>
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isOpen ? "max-h-96 pt-3" : "max-h-0"
                    }`}
                  >
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed font-normal">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
