import { useEffect } from "react";
import { Link } from "react-router-dom";
import TrackingRiderAnimation from "../components/TrackingRiderAnimation";
import {
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiHelpCircle,
  FiMapPin,
  FiShield,
  FiTruck,
} from "react-icons/fi";

const deliveryPartners = ["BlueDart", "Delhivery", "Shadowfax", "DTDC"];

const deliveryStages = [
  {
    title: "Order confirmed",
    description:
      "We prepare and pack your order before it is handed to a carrier.",
  },
  {
    title: "Picked up & in transit",
    description:
      "Your carrier scans the parcel as it moves through its delivery network.",
  },
  {
    title: "Out for delivery",
    description:
      "The parcel is with a local delivery agent and is on its way to your address.",
  },
  {
    title: "Delivered",
    description:
      "The carrier records the delivery. Check with household members or reception if needed.",
  },
];

export default function TrackingPartner() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-[#F7F6F2] text-[#242424] font-sans">
      {/* ─── EDITORIAL HEADER & RIDER SHOWCASE ─── */}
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
              Tracking Partner
            </span>
          </nav>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="md:col-span-7 space-y-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                Logistics &amp; Dispatch
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal text-[#1E1E1E] tracking-tight leading-[1.06]">
                Delivery &amp; Tracking Partners.
              </h1>
              <p className="text-sm sm:text-base text-[#5A5A5A] font-light leading-relaxed max-w-xl">
                We work with trusted delivery partners to get your Wearaah
                order to you. Find out how shipment tracking works, what each
                delivery update means, and how to get help if your parcel is
                delayed.
              </p>
              <div className="pt-2">
                <Link
                  to="/track-order"
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
                >
                  <span>Track Your Order</span>
                  <FiArrowRight
                    size={14}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="w-full max-w-sm mx-auto md:max-w-none bg-[#F7F6F2] border border-[#EAEAEA] p-5 sm:p-7">
                <TrackingRiderAnimation />
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5A5A] text-center mt-4">
                  From our warehouse to your doorstep
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── THREE PILLARS ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12 sm:mb-16">
          <div className="border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#102A55]">
                01
              </span>
              <FiTruck className="text-[#102A55]" size={18} />
            </div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1E1E]">
              Trusted delivery network
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed mt-2.5">
              Your order is matched with a carrier based on delivery
              serviceability.
            </p>
          </div>

          <div className="border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#102A55]">
                02
              </span>
              <FiMapPin className="text-[#102A55]" size={18} />
            </div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1E1E]">
              Track shipment updates
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed mt-2.5">
              Follow your order from your account or the tracking link shared
              after dispatch.
            </p>
          </div>

          <div className="border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#102A55]">
                03
              </span>
              <FiShield className="text-[#102A55]" size={18} />
            </div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1E1E1E]">
              Support from Wearaah
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed mt-2.5">
              If something goes wrong, contact us and we can help follow up on
              your shipment.
            </p>
          </div>
        </div>

        {/* ─── CARRIERS & SHIPMENT JOURNEY ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="lg:col-span-5 bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55] mb-2">
              Our Delivery Network
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1E1E1E] mb-3">
              Carriers we work with
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
              Depending on your address and service availability, your order
              may be shipped with one of our national logistics partners:
            </p>

            <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-6">
              {deliveryPartners.map((partner) => (
                <li
                  key={partner}
                  className="border border-[#EAEAEA] bg-[#F7F6F2] px-3 sm:px-4 py-3 text-xs sm:text-sm font-medium text-[#1E1E1E] flex items-center gap-2 sm:gap-2.5"
                >
                  <FiCheckCircle
                    className="text-[#102A55] shrink-0"
                    size={15}
                  />
                  <span>{partner}</span>
                </li>
              ))}
            </ul>

            <p className="text-xs text-[#5A5A5A] font-light leading-relaxed mt-5 pt-5 border-t border-[#EAEAEA]">
              The carrier for your shipment and its tracking details are shared
              once your parcel has been dispatched.
            </p>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#EAEAEA] p-5 sm:p-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55] mb-2">
              Shipment Journey
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1E1E1E] mb-6">
              How to follow your delivery
            </h2>

            <ol className="space-y-0">
              {deliveryStages.map((stage, index) => (
                <li key={stage.title} className="flex gap-4 pb-6 last:pb-0">
                  <div className="flex flex-col items-center">
                    <span className="w-8 h-8 border border-[#102A55] text-[#102A55] text-xs font-semibold flex items-center justify-center shrink-0">
                      0{index + 1}
                    </span>
                    {index < deliveryStages.length - 1 && (
                      <span className="w-px flex-1 bg-[#EAEAEA] mt-2" />
                    )}
                  </div>
                  <div className="pb-1">
                    <h3 className="text-sm font-semibold text-[#1E1E1E]">
                      {stage.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed mt-1">
                      {stage.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ─── ASSISTANCE STRIP ─── */}
      <section className="bg-[#FFFFFF] border-t border-[#EAEAEA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-16 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-[#102A55]">
              <FiClock size={17} />
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em]">
                Tracking hasn&apos;t updated?
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
              Tracking events appear when the carrier scans your parcel. It can
              take a little time for a new scan to show. If there is no update
              for an extended period or the estimated delivery has passed,
              contact our support team with your order number.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-[#102A55]">
              <FiHelpCircle size={17} />
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em]">
                Need help with a delivery?
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5A5A5A] font-light leading-relaxed">
              For a missed delivery, incorrect status, or a parcel marked
              delivered that you cannot find, please contact Wearaah. Include
              your order number and tracking details so we can assist.
            </p>
            <Link
              to="/contact-us"
              className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#102A55] border-b border-[#102A55]/40 hover:border-[#102A55] pb-0.5 transition-colors"
            >
              <span>Contact Customer Support</span>
              <FiArrowRight size={13} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
