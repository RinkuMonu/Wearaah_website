import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FiCheckCircle,
  FiClock,
  FiHelpCircle,
  FiMapPin,
  FiPackage,
  FiShield,
  FiTruck,
} from "react-icons/fi";

const deliveryPartners = ["BlueDart", "Delhivery", "Shadowfax", "DTDC"];

const deliveryStages = [
  {
    title: "Order confirmed",
    description: "We prepare and pack your order before it is handed to a carrier.",
  },
  {
    title: "Picked up & in transit",
    description: "Your carrier scans the parcel as it moves through its delivery network.",
  },
  {
    title: "Out for delivery",
    description: "The parcel is with a local delivery agent and is on its way to your address.",
  },
  {
    title: "Delivered",
    description: "The carrier records the delivery. Check with household members or reception if needed.",
  },
];

export default function TrackingPartner() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="w-full bg-white text-neutral-900 font-sans">
      <section className="bg-neutral-50 border-b border-neutral-200 py-12 sm:py-16 px-6 sm:px-8">
        <div className="max-w-5xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-neutral-500 mb-6 flex items-center gap-1.5"
          >
            <Link to="/" className="hover:text-[#0B2868] transition-colors">
              Home
            </Link>
            <span className="text-neutral-300">/</span>
            <span className="text-neutral-800 font-medium">Tracking Partner</span>
          </nav>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_0.8fr] gap-8 lg:gap-12 items-center">
            <div className="max-w-3xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0B2868]">
                Customer Support
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight mt-2 mb-4">
                Delivery &amp; Tracking Partners
              </h1>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                We work with trusted delivery partners to get your Wearaah order
                to you. Find out how shipment tracking works, what each delivery
                update means, and how to get help if your parcel is delayed.
              </p>
            </div>
            <div className="w-full max-w-sm mx-auto md:max-w-none bg-white border border-neutral-200 p-4 sm:p-6">
              <svg
                viewBox="0 0 420 300"
                role="img"
                aria-label="Illustration of a parcel moving from dispatch to delivery"
                className="w-full h-auto"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
              >
                <rect x="1" y="1" width="418" height="298" rx="8" fill="#F8F9FA" />
                <path
                  d="M75 208C105 208 106 108 163 108H256C309 108 305 208 354 208"
                  stroke="#B8C6E2"
                  strokeWidth="4"
                  strokeDasharray="8 9"
                  strokeLinecap="round"
                />
                <circle cx="76" cy="208" r="22" fill="#E8EDF7" />
                <circle cx="76" cy="208" r="9" fill="#0B2868" />
                <circle cx="354" cy="208" r="22" fill="#E8EDF7" />
                <path
                  d="M354 193C346.82 193 341 198.82 341 206C341 215.75 354 228 354 228C354 228 367 215.75 367 206C367 198.82 361.18 193 354 193Z"
                  fill="#0B2868"
                />
                <circle cx="354" cy="206" r="4" fill="white" />
                <rect x="171" y="64" width="78" height="75" rx="5" fill="#0B2868" />
                <path d="M171 83L210 101L249 83" stroke="white" strokeWidth="3" />
                <path d="M210 101V139" stroke="white" strokeWidth="3" />
                <path d="M190 74L229 92" stroke="#9FB2D8" strokeWidth="3" />
                <rect x="186" y="45" width="48" height="8" rx="4" fill="#D9E1F0" />
                <rect x="164" y="151" width="92" height="30" rx="15" fill="white" />
                <circle cx="179" cy="166" r="5" fill="#16A34A" />
                <path d="M177 166L179 168L182 164" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="190" y="163" width="47" height="5" rx="2.5" fill="#D1D5DB" />
                <path d="M55 246H365" stroke="#E5E7EB" strokeWidth="2" strokeLinecap="round" />
                <rect x="291" y="226" width="54" height="28" rx="3" fill="#0B2868" />
                <path d="M345 234H358L370 245V254H345V234Z" fill="#193D80" />
                <rect x="352" y="238" width="8" height="8" rx="1" fill="#DCE6F6" />
                <circle cx="305" cy="257" r="6" fill="#252525" />
                <circle cx="305" cy="257" r="2" fill="white" />
                <circle cx="356" cy="257" r="6" fill="#252525" />
                <circle cx="356" cy="257" r="2" fill="white" />
              </svg>
              <p className="text-[11px] text-neutral-500 text-center mt-3">
                From our warehouse to your doorstep
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          <div className="border border-neutral-200 bg-neutral-50 p-5">
            <FiTruck className="text-[#0B2868] mb-3" size={23} />
            <h2 className="text-xs font-bold uppercase tracking-wider">Trusted delivery network</h2>
            <p className="text-sm text-neutral-600 leading-relaxed mt-2">
              Your order is matched with a carrier based on delivery serviceability.
            </p>
          </div>
          <div className="border border-neutral-200 bg-neutral-50 p-5">
            <FiMapPin className="text-[#0B2868] mb-3" size={23} />
            <h2 className="text-xs font-bold uppercase tracking-wider">Track shipment updates</h2>
            <p className="text-sm text-neutral-600 leading-relaxed mt-2">
              Follow your order from your account or the tracking link shared after dispatch.
            </p>
          </div>
          <div className="border border-neutral-200 bg-neutral-50 p-5">
            <FiShield className="text-[#0B2868] mb-3" size={23} />
            <h2 className="text-xs font-bold uppercase tracking-wider">Support from Wearaah</h2>
            <p className="text-sm text-neutral-600 leading-relaxed mt-2">
              If something goes wrong, contact us and we can help follow up on your shipment.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-14">
          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0B2868] mb-2">
              Our delivery network
            </p>
            <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-tight mb-3">
              Carriers we work with
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Depending on your address and service availability, your order
              may be shipped with one of our national logistics partners:
            </p>
            <ul className="grid grid-cols-2 gap-3 mt-5">
              {deliveryPartners.map((partner) => (
                <li
                  key={partner}
                  className="border border-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-800 flex items-center gap-2"
                >
                  <FiCheckCircle className="text-[#0B2868] shrink-0" size={16} />
                  {partner}
                </li>
              ))}
            </ul>
            <p className="text-xs text-neutral-500 leading-relaxed mt-4">
              The carrier for your shipment and its tracking details are shared
              once your parcel has been dispatched.
            </p>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0B2868] mb-2">
              Shipment journey
            </p>
            <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-tight mb-5">
              How to follow your delivery
            </h2>
            <ol className="space-y-0">
              {deliveryStages.map((stage, index) => (
                <li key={stage.title} className="flex gap-4 pb-5">
                  <div className="flex flex-col items-center">
                    <span className="w-8 h-8 border border-[#0B2868] text-[#0B2868] text-xs font-bold flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    {index < deliveryStages.length - 1 && (
                      <span className="w-px flex-1 bg-neutral-200 mt-2" />
                    )}
                  </div>
                  <div className="pb-2">
                    <h3 className="text-sm font-bold text-neutral-900">{stage.title}</h3>
                    <p className="text-sm text-neutral-600 leading-relaxed mt-1">
                      {stage.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-neutral-50 border-y border-neutral-200">
        <div className="max-w-5xl mx-auto px-6 sm:px-8 py-10 sm:py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FiClock className="text-[#0B2868]" size={19} />
              <h2 className="text-base font-bold uppercase tracking-wider">
                Tracking hasn&apos;t updated?
              </h2>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Tracking events appear when the carrier scans your parcel. It can
              take a little time for a new scan to show. If there is no update
              for an extended period or the estimated delivery has passed,
              contact our support team with your order number.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FiHelpCircle className="text-[#0B2868]" size={19} />
              <h2 className="text-base font-bold uppercase tracking-wider">
                Need help with a delivery?
              </h2>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">
              For a missed delivery, incorrect status, or a parcel marked
              delivered that you cannot find, please contact Wearaah. Include
              your order number and tracking details so we can assist.
            </p>
            <Link
              to="/contact-us"
              className="inline-flex items-center mt-4 text-sm font-semibold text-[#0B2868] underline underline-offset-4 hover:text-black"
            >
              Contact Customer Support
            </Link>
          </div>
        </div>
      </section>

      
    </div>
  );
}
