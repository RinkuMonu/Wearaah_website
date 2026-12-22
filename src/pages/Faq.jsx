import React, { useMemo, useRef, useState } from "react";
import {
  FaShippingFast,
  FaBox,
  FaCartArrowDown,
  FaExchangeAlt,
  FaCreditCard,
  FaStore,
  FaStar,
  FaPhoneAlt,
  FaHeadset,
  FaLayerGroup,
} from "react-icons/fa";
import {
  RiAccountPinCircleFill,
  RiMapPinTimeFill,
  RiArrowLeftBoxFill,
  RiGift2Fill,
  RiInformationFill,
  RiCustomerService2Fill,
} from "react-icons/ri";
import { TiUserDelete } from "react-icons/ti";
import { PiCursorClickFill } from "react-icons/pi";
import { IoIosArrowDown } from "react-icons/io";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { HiOutlineSearch } from "react-icons/hi";

const tabs = [
  { key: "All", label: "All Questions", icon: FaLayerGroup },
  { key: "Shipping", label: "Shipping & Delivery", icon: FaShippingFast },
  { key: "Orders", label: "Orders", icon: FaBox },
  { key: "Payment", label: "Payment", icon: FaCreditCard },
  { key: "Tracking", label: "Tracking", icon: RiMapPinTimeFill },
  { key: "Return Process", label: "Returns", icon: RiArrowLeftBoxFill },
  { key: "Returns & Exchange", label: "Exchanges", icon: FaExchangeAlt },
  { key: "My Account", label: "Account", icon: RiAccountPinCircleFill },
  { key: "Buy Now", label: "Buy Now Pay Later", icon: FaCartArrowDown },
  { key: "Click & Collect", label: "Click & Collect", icon: PiCursorClickFill },
  { key: "Gift Cards", label: "Gift Cards", icon: RiGift2Fill },
  { key: "Landmark Rewards", label: "Rewards", icon: FaStar },
  { key: "In Store", label: "In-Store", icon: FaStore },
  { key: "Account Deletion", label: "Delete Account", icon: TiUserDelete },
  { key: "Other Information", label: "Others", icon: RiInformationFill },
];

const faqData = {
  Shipping: [
    {
      id: 1,
      question: "When will I receive my order?",
      answer:
        "Delivery times vary by location. Check estimated delivery on product pages by entering your pincode.",
    },
    {
      id: 2,
      question: "What if I'm not home during delivery?",
      answer:
        "Our delivery partner will contact you to reschedule. They attempt delivery 2-3 times before returning.",
    },
    {
      id: 3,
      question: "Do you ship all products together?",
      answer:
        "Items may ship separately based on warehouse availability. You'll receive tracking for each shipment.",
    },
  ],
  "My Account": [
    {
      id: 1,
      question: "How do I update my profile information?",
      answer:
        "Login → My Account → Profile Settings. Update name, email, phone, and address as needed.",
    },
    {
      id: 2,
      question: "How do I change my password?",
      answer:
        "Go to My Account → Security → Change Password. Enter current password and new password twice.",
    },
    {
      id: 3,
      question: "Can I have multiple shipping addresses?",
      answer:
        "Yes! Add and save multiple addresses in My Account → Addresses for quick checkout.",
    },
  ],
  Orders: [
    {
      id: 1,
      question: "How do I track my order?",
      answer:
        "Login → My Orders → Click on order number to view real-time tracking and status updates.",
    },
    {
      id: 2,
      question: "Can I cancel my order?",
      answer:
        "Orders can be cancelled before packing (within 30 mins). Go to My Orders → Cancel Order.",
    },
    {
      id: 3,
      question: "Where is my invoice?",
      answer:
        "Download invoices from My Orders. Physical invoice included in every package.",
    },
  ],
  Payment: [
    {
      id: 1,
      question: "What payment methods do you accept?",
      answer:
        "Credit/Debit cards, UPI, Net Banking, Wallets (Paytm/PhonePe), EMI, and Cash on Delivery.",
    },
    {
      id: 2,
      question: "Is my payment secure?",
      answer:
        "Yes, all payments processed via PCI-DSS compliant gateways with 256-bit SSL encryption.",
    },
    {
      id: 3,
      question: "When will I receive refund?",
      answer:
        "Refunds processed within 5-7 days to original payment method after return approval.",
    },
  ],
  "Buy Now": [
    {
      id: 1,
      question: "What is Buy Now Pay Later?",
      answer:
        "Pay in 3 interest-free installments or full payment later via Simplify, LazyPay, or ZestMoney.",
    },
    {
      id: 2,
      question: "Do I need approval for Buy Now?",
      answer:
        "Instant approval based on your payment history. No paperwork required.",
    },
    {
      id: 3,
      question: "What are the payment dates?",
      answer:
        "1st installment at purchase, 2nd & 3rd after 30 & 60 days. Clear reminders sent via SMS/email.",
    },
  ],
  Tracking: [
    {
      id: 1,
      question: "How do I know my order shipped?",
      answer:
        "You'll receive SMS/email with tracking link once order ships. Check My Orders anytime.",
    },
    {
      id: 2,
      question: "What do tracking statuses mean?",
      answer:
        "Order Confirmed → Packed → Shipped → Out for Delivery → Delivered. Live GPS tracking available.",
    },
    {
      id: 3,
      question: "My tracking shows delivered but I didn't receive?",
      answer:
        "Contact support with AWB number. We'll coordinate with courier for investigation.",
    },
  ],
  "Return Process": [
    {
      id: 1,
      question: "What is your return policy?",
      answer:
        "15-day free returns on all apparel. Return unused items in original packaging with tags.",
    },
    {
      id: 2,
      question: "How do I initiate a return?",
      answer:
        "My Orders → Select order → Return Items → Choose reason → Print return label.",
    },
    {
      id: 3,
      question: "How long does return pickup take?",
      answer:
        "Pickup scheduled within 2-3 days. Track return status in My Returns section.",
    },
  ],
  "Returns & Exchange": [
    {
      id: 1,
      question: "Can I exchange for different size?",
      answer:
        "Yes! Exchange for same product different size/color within 15 days. Same shipping fee applies.",
    },
    {
      id: 2,
      question: "What items are non-returnable?",
      answer:
        "Custom stitching, personalized tailored items, and used/discarded packaging items.",
    },
    {
      id: 3,
      question: "Do I get full refund on returns?",
      answer:
        "Full refund minus shipping if return approved. Original payment method credited.",
    },
  ],
  "Click & Collect": [
    {
      id: 1,
      question: "What is Click & Collect?",
      answer:
        "Order online, collect free from nearest store. Available in 50+ cities across India.",
    },
    {
      id: 2,
      question: "How long to collect my order?",
      answer:
        "Ready for pickup within 2 hours. SMS alert with pickup code sent to registered mobile.",
    },
    {
      id: 3,
      question: "What if I can't collect on time?",
      answer:
        "Valid for 7 days. After that, order auto-cancelled with full refund to original payment.",
    },
  ],
  "Gift Cards": [
    {
      id: 1,
      question: "How do I use gift cards?",
      answer:
        "Enter 16-digit code at checkout. Can combine multiple gift cards in single order.",
    },
    {
      id: 2,
      question: "Can I use partial gift card amount?",
      answer:
        "Yes! Pay remaining amount via any other payment method. No minimum order value.",
    },
    {
      id: 3,
      question: "What is gift card validity?",
      answer:
        "1 year from activation date. Check balance and expiry in My Account → Gift Cards.",
    },
  ],
  "Other Information": [
    {
      id: 1,
      question: "What is your size guide?",
      answer:
        "Click Size Guide on every product. Measurements in inches for chest, waist, length.",
    },
    {
      id: 2,
      question: "Do you offer gift wrapping?",
      answer:
        "Yes! Select gift wrap at checkout (₹99). Add personalized message up to 100 characters.",
    },
    {
      id: 3,
      question: "How do I contact customer care?",
      answer:
        "WhatsApp: +91-XXXXXXXXX or Email: care@yourstore.com. Live chat available 10AM-10PM.",
    },
  ],
  "Landmark Rewards": [
    {
      id: 1,
      question: "How do I join Rewards program?",
      answer:
        "Auto-enrolled! Earn 1 point per ₹100 spent. 50 points = ₹100 voucher.",
    },
    {
      id: 2,
      question: "Where can I redeem reward points?",
      answer:
        "All purchases online and 500+ stores. Points valid 12 months from earning date.",
    },
    {
      id: 3,
      question: "How do I check my points balance?",
      answer:
        "My Account → Rewards. View points history, expiry dates, and redeem vouchers.",
    },
  ],
  "In Store": [
    {
      id: 1,
      question: "Do you have physical stores?",
      answer:
        "Yes! 100+ stores across India. Find nearest store using Store Locator on homepage.",
    },
    {
      id: 2,
      question: "Can I return online orders in store?",
      answer:
        "Yes! Free in-store returns. Show order details and get instant exchange/refund.",
    },
    {
      id: 3,
      question: "Are store prices same as online?",
      answer:
        "Yes, same prices + exclusive in-store offers. Loyalty points earned everywhere.",
    },
  ],
  "Account Deletion": [
    {
      id: 1,
      question: "How do I delete my account?",
      answer:
        "My Account → Data & Privacy → Delete Account → Confirm via email link.",
    },
    {
      id: 2,
      question: "What happens when I delete account?",
      answer:
        "All personal data + order history permanently deleted within 30 days. Cannot be recovered.",
    },
    {
      id: 3,
      question: "Can I create new account later?",
      answer:
        "Yes, using different email. Previous orders/points won't transfer to new account.",
    },
  ],
};

const Faq = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [openKey, setOpenKey] = useState("Shipping-1");
  const tabsScrollRef = useRef(null);

  const filteredFaqs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list =
      activeTab === "All"
        ? Object.entries(faqData).flatMap(([category, items]) =>
            items.map((item) => ({
              ...item,
              uniqueKey: `${category}-${item.id}`,
            }))
          )
        : (faqData[activeTab] || []).map((item) => ({
            ...item,
            uniqueKey: `${activeTab}-${item.id}`,
          }));

    if (!query) return list;
    return list.filter(
      (item) =>
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query)
    );
  }, [activeTab, searchQuery]);

  const { leftColumn, rightColumn } = useMemo(() => {
    const left = [];
    const right = [];
    filteredFaqs.forEach((item, index) => {
      if (index % 2 === 0) left.push(item);
      else right.push(item);
    });
    return { leftColumn: left, rightColumn: right };
  }, [filteredFaqs]);

  const scrollTabs = (direction) => {
    const el = tabsScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 260, behavior: "smooth" });
  };

  const toggleAccordion = (key) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  const renderFaqCard = (item) => {
    const isOpen = openKey === item.uniqueKey;
    return (
      <div
        key={item.uniqueKey}
        className={`rounded-2xl bg-white border transition-all duration-200 ${
          isOpen
            ? "border-[#102A55]/25 shadow-md"
            : "border-[#EAEAEA] shadow-2xs hover:border-[#102A55]/20"
        }`}
      >
        <button
          type="button"
          onClick={() => toggleAccordion(item.uniqueKey)}
          aria-expanded={isOpen}
          className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer focus:outline-none"
        >
          <h3 className="text-sm font-medium text-[#102A55] leading-snug">
            {item.question}
          </h3>
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200 ${
              isOpen
                ? "bg-[#102A55] text-white"
                : "bg-[#F0F4FA] text-[#102A55]"
            }`}
          >
            <IoIosArrowDown
              className={`w-4 h-4 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </span>
        </button>

        {isOpen && (
          <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#475569] leading-relaxed">
            <p>{item.answer}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* PAGE HEADER */}
        <div className="text-center mb-8">
          <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#102A55]">
            CUSTOMER CARE
          </span>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-wide uppercase text-[#102A55] mt-1">
            Frequently Asked Questions
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
            Everything you need to know about shopping, orders, shipping, and returns with Wearaah.
          </p>
        </div>

        {/* TOP HORIZONTAL CATEGORY PILLS BAR */}
        <div className="relative flex items-center gap-2 mb-5">
          <button
            type="button"
            onClick={() => scrollTabs(-1)}
            aria-label="Scroll categories left"
            className="hidden sm:flex w-8 h-8 rounded-full bg-white border border-[#EAEAEA] text-[#102A55] items-center justify-center shrink-0 shadow-2xs hover:border-[#102A55]/40 transition-colors cursor-pointer"
          >
            <FiChevronLeft size={16} />
          </button>

          <div
            ref={tabsScrollRef}
            className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 px-1 flex-1"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.key);
                    const first =
                      tab.key === "All"
                        ? "Shipping-1"
                        : `${tab.key}-${faqData[tab.key]?.[0]?.id ?? 1}`;
                    setOpenKey(first);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap border transition-all duration-200 cursor-pointer shrink-0 ${
                    isSelected
                      ? "bg-[#102A55] text-white border-[#102A55] shadow-sm"
                      : "bg-white text-[#102A55] border-[#EAEAEA] hover:border-[#102A55]/40"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isSelected ? "text-white" : "text-[#475569]"
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollTabs(1)}
            aria-label="Scroll categories right"
            className="hidden sm:flex w-8 h-8 rounded-full bg-white border border-[#EAEAEA] text-[#102A55] items-center justify-center shrink-0 shadow-2xs hover:border-[#102A55]/40 transition-colors cursor-pointer"
          >
            <FiChevronRight size={16} />
          </button>
        </div>

        {/* SEARCH + QUESTION COUNT */}
        <div className="flex flex-col items-center gap-3 mb-7">
          <div className="relative w-full max-w-md">
            <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569] w-4 h-4" />
            <input
              type="text"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-[#EAEAEA] text-xs sm:text-sm text-[#102A55] placeholder:text-[#94A3B8] focus:border-[#102A55] focus:outline-none transition-colors"
            />
          </div>
          <p className="text-xs sm:text-sm text-[#475569]">
            Showing <span className="font-semibold text-[#102A55]">{filteredFaqs.length}</span>{" "}
            {filteredFaqs.length === 1 ? "question" : "questions"}
          </p>
        </div>

        {/* TWO-COLUMN CARD ACCORDION GRID */}
        {filteredFaqs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="space-y-4">{leftColumn.map(renderFaqCard)}</div>
            <div className="space-y-4">{rightColumn.map(renderFaqCard)}</div>
          </div>
        ) : (
          <div className="bg-white border border-[#EAEAEA] rounded-2xl text-center py-14 px-6">
            <HiOutlineSearch className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <h3 className="text-sm font-medium text-[#102A55] mb-1">
              No Results Found
            </h3>
            <p className="text-xs text-[#475569] mb-5">
              Try searching with different keywords or browse other categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveTab("All");
              }}
              className="px-6 py-2.5 rounded-full bg-[#102A55] text-white text-xs font-medium uppercase tracking-wider hover:bg-[#0A1D3D] transition-colors cursor-pointer"
            >
              Reset Search
            </button>
          </div>
        )}

        {/* SUPPORT BAR */}
        <div className="mt-10 bg-white border border-[#EAEAEA] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#102A55] flex items-center gap-2">
              <FaHeadset className="w-4 h-4 text-[#102A55]" />
              Still Have Questions?
            </h4>
            <p className="text-xs text-[#475569] mt-1">
              Our support team is ready to assist you.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs font-medium text-[#102A55]">
            <a
              href="tel:+918306216137"
              className="inline-flex items-center gap-2 hover:text-[#0A1D3D]"
            >
              <FaPhoneAlt className="w-3.5 h-3.5" />
              +91 83062 16137
            </a>
            <a
              href="mailto:wearaahsupport@gmail.com"
              className="inline-flex items-center gap-2 hover:text-[#0A1D3D]"
            >
              <RiCustomerService2Fill className="w-4 h-4" />
              wearaahsupport@gmail.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Faq;
