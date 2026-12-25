import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import {
  FiArrowDown,
  FiArrowRight,
  FiAward,
  FiBriefcase,
  FiCheckCircle,
  FiChevronDown,
  FiCompass,
  FiLayers,
  FiLoader,
  FiMapPin,
  FiShield,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import api from "../components/service/axios";
import { fetchProducts } from "../features/Productlist/ProductSlice";
import {
  getAllReduxProducts,
  resolveCanonicalCategory,
} from "../utils/normalizeProduct";
import ProductCard from "../components/common/ProductCard";
import { handleImageFallback } from "../utils/resolveImage";

const EMPTY_OBJECT = {};

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Chandigarh",
  "Puducherry",
  "Other",
];

const BENEFITS = [
  {
    icon: FiTrendingUp,
    title: "Growing Men's Fashion Market",
    desc: "Be part of the men's fashion retail segment with a brand focused on contemporary style.",
  },
  {
    icon: FiAward,
    title: "Exclusive Brand Identity",
    desc: "Operate under Wearaah's established brand identity and signature visual presentation.",
  },
  {
    icon: FiLayers,
    title: "Curated Product Collection",
    desc: "Offer customers a thoughtfully curated collection of contemporary men's fashion.",
  },
  {
    icon: FiCompass,
    title: "Marketing Support",
    desc: "Explore brand marketing and promotional support aligned with Wearaah campaigns.",
  },
  {
    icon: FiBriefcase,
    title: "Business Guidance",
    desc: "Get guidance from our team throughout the franchise evaluation and setup process.",
  },
  {
    icon: FiUsers,
    title: "Long-Term Partnership",
    desc: "Build a collaborative, long-term business relationship with the Wearaah team.",
  },
];

const INTERESTING_POINTS = [
  "Men's fashion-focused retail concept",
  "Multiple product categories under one roof",
  "Contemporary brand positioning",
  "Opportunity to establish a local retail presence",
  "Direct partnership with the Wearaah team",
];

const MENS_CATEGORIES = [
  { name: "Shirts", slug: "shirts", to: "/mens?category=shirts", image: "/images/shirt-main.jpg" },
  { name: "T-Shirts", slug: "t-shirts", to: "/mens?category=t-shirts", image: "/images/category-new-in-sporty-tee.png" },
  { name: "Jeans", slug: "jeans", to: "/mens?category=jeans", image: "/images/category-jeans-denim-details.png" },
  { name: "Trousers", slug: "trousers", to: "/mens?category=trousers", image: "/images/cargopants.webp" },
  { name: "Shorts", slug: "shorts", to: "/mens?category=shorts", image: "/images/23.jpg" },
  { name: "Hoodies", slug: "hoodies-sweatshirts", to: "/mens?category=hoodies-sweatshirts", image: "/images/category-sale-black-w-logo-hoodie.png" },
  { name: "Jackets", slug: "jackets", to: "/mens?category=jackets", image: "/images/jacket.webp" },
  { name: "Blazers", slug: "blazers", to: "/mens?category=blazers", image: "/images/category-blazers-wearaah-collection.jpeg" },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Submit Your Interest",
    desc: "Fill out the franchise enquiry form with your location and background details.",
  },
  {
    num: "02",
    title: "Connect With Our Team",
    desc: "Our team reviews your enquiry and contacts you for an initial conversation.",
  },
  {
    num: "03",
    title: "Discuss the Opportunity",
    desc: "Discuss location suitability, business requirements, investment and partnership terms.",
  },
  {
    num: "04",
    title: "Take the Next Step",
    desc: "Proceed with the franchise process after mutual discussion and formal approval.",
  },
];

const IDEAL_PARTNERS = [
  "Entrepreneurs interested in fashion retail",
  "Business owners looking to expand into menswear",
  "Individuals passionate about contemporary men's fashion",
  "Applicants with access to a suitable retail location",
  "Partners committed to building a customer-focused business",
];

const FRANCHISE_FAQS = [
  {
    q: "How can I become a Wearaah franchise partner?",
    a: "Start by submitting the franchise enquiry form on this page with your contact details, city, and preferred store location. Our team will review your enquiry and connect with you directly.",
  },
  {
    q: "What is the franchise application process?",
    a: "After you submit your enquiry, our team reaches out to understand your background and proposed location, discusses commercial terms and requirements with you, and guides eligible applicants through formal review and approval.",
  },
  {
    q: "Can I apply from any city?",
    a: "Yes. Enquiries are welcome from cities and towns across India. Store feasibility and territory availability are reviewed individually with our franchise team.",
  },
  {
    q: "What kind of location is suitable?",
    a: "High-visibility retail streets, commercial markets, or established shopping destinations are generally preferred. Specific space and location requirements are shared during discussion with our team.",
  },
  {
    q: "What support can I expect from Wearaah?",
    a: "Wearaah provides brand identity guidelines, curated men's fashion collections, marketing support, and setup guidance as discussed and agreed upon during the partnership process.",
  },
  {
    q: "How can I get information about investment requirements?",
    a: "Investment requirements, franchise fees, and commercial terms depend on store format and location. Please submit an enquiry or contact our team directly to receive accurate details.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
};

export default function FranchiseOpportunityPage() {
  const dispatch = useDispatch();
  const reduxProductsState = useSelector(
    (state) => state.products?.products ?? EMPTY_OBJECT
  );
  const productsStatus = useSelector(
    (state) => state.products?.status ?? EMPTY_OBJECT
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    dispatch(fetchProducts({ page: 1, limit: 50 }));
    dispatch(fetchProducts({ page: 2, limit: 50 }));
  }, [dispatch]);

  const [selectedShowcaseCat, setSelectedShowcaseCat] = useState("all");
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const liveProducts = useMemo(
    () => getAllReduxProducts(reduxProductsState),
    [reduxProductsState]
  );

  const isProductsLoading = useMemo(
    () =>
      Object.values(productsStatus).some((s) => s === "loading") &&
      liveProducts.length === 0,
    [productsStatus, liveProducts.length]
  );

  const showcaseCategories = useMemo(() => {
    return MENS_CATEGORIES.filter((cat) =>
      liveProducts.some(
        (p) =>
          resolveCanonicalCategory(
            p.categoryName || p.category,
            p.subCategoryName || p.subCategory,
            p.name
          ) === cat.slug
      )
    );
  }, [liveProducts]);

  const filteredShowcaseProducts = useMemo(() => {
    const matching =
      selectedShowcaseCat === "all"
        ? liveProducts
        : liveProducts.filter(
            (p) =>
              resolveCanonicalCategory(
                p.categoryName || p.category,
                p.subCategoryName || p.subCategory,
                p.name
              ) === selectedShowcaseCat
          );
    return matching.slice(0, 8);
  }, [liveProducts, selectedShowcaseCat]);

  const activeCategoryMeta = useMemo(
    () => MENS_CATEGORIES.find((c) => c.slug === selectedShowcaseCat) || null,
    [selectedShowcaseCat]
  );
  const [formData, setFormData] = useState({
    fullName: "",
    mobile: "",
    email: "",
    city: "",
    state: "",
    preferredLocation: "",
    ownsBusiness: "No",
    budget: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // { type: "success" | "error", text: string }

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (submitStatus) setSubmitStatus(null);
  };

  const validate = () => {
    const next = {};
    if (!formData.fullName.trim()) {
      next.fullName = "Full Name is required";
    }
    const cleanMobile = formData.mobile.replace(/\D/g, "");
    if (!formData.mobile.trim()) {
      next.mobile = "Mobile Number is required";
    } else if (cleanMobile.length !== 10) {
      next.mobile = "Please enter a valid 10-digit mobile number";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      next.email = "Email Address is required";
    } else if (!emailRegex.test(formData.email.trim())) {
      next.email = "Please enter a valid email address";
    }
    if (!formData.city.trim()) {
      next.city = "City is required";
    }
    if (!formData.state) {
      next.state = "Please select a state";
    }
    if (!formData.preferredLocation.trim()) {
      next.preferredLocation = "Preferred Store Location is required";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.warn("Please complete all required fields accurately.");
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    const composedMessage = [
      `Currently owns a business: ${formData.ownsBusiness}`,
      formData.message.trim(),
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      await api.post("/franchise", {
        fullName: formData.fullName.trim(),
        mobile: formData.mobile.replace(/\D/g, ""),
        email: formData.email.trim(),
        city: formData.city.trim(),
        state: formData.state,
        preferredLocation: formData.preferredLocation.trim(),
        budget: formData.budget || "To be discussed",
        ownsBusiness: formData.ownsBusiness,
        message: composedMessage,
      });

      toast.success("Franchise enquiry submitted successfully!");
      setSubmitStatus({
        type: "success",
        text: "Thank you for your interest in Wearaah. Your franchise enquiry has been received and our team will connect with you shortly.",
      });
      setFormData({
        fullName: "",
        mobile: "",
        email: "",
        city: "",
        state: "",
        preferredLocation: "",
        ownsBusiness: "No",
        budget: "",
        message: "",
      });
    } catch (err) {
      const errorMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Unable to submit your franchise enquiry right now. Please try again.";
      toast.error(errorMsg);
      setSubmitStatus({ type: "error", text: errorMsg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-white text-neutral-900 overflow-x-hidden">
      {/* ─── 1. HERO SECTION ─── */}
    
<section className="relative isolate min-h-[580px] sm:min-h-[650px] lg:min-h-[700px] bg-[#081B38] text-white overflow-hidden">

  {/* Background Image */}
  <motion.div
    initial={{ scale: 1.12 }}
    animate={{ scale: 1 }}
    transition={{ duration: 2, ease: "easeOut" }}
    aria-hidden="true"
    className="absolute inset-0 bg-cover bg-center lg:bg-[center_35%]"
    style={{
      backgroundImage: "url('/assets/wearaah-three-models.png')",
    }}
  />

  {/* Cinematic Blue Overlay */}
  <div className="absolute inset-0 bg-gradient-to-r from-[#07172F]/95 via-[#102A55]/90 via-55% to-[#102A55]/45" />

  <div className="absolute inset-0 bg-gradient-to-t from-[#07172F]/70 via-transparent to-[#07172F]/20" />

  {/* Subtle Red Glow */}
  <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-600/10 blur-[140px] rounded-full pointer-events-none" />

  {/* Decorative Lines */}
  <div className="absolute top-0 left-[8%] w-px h-full bg-white/[0.07] hidden lg:block" />
  <div className="absolute top-0 left-[38%] w-px h-full bg-white/[0.05] hidden lg:block" />

  {/* Main Content */}
  <div className="relative z-10 max-w-7xl mx-auto min-h-[580px] sm:min-h-[650px] lg:min-h-[700px] px-4 sm:px-6 lg:px-8 flex items-center py-14 sm:py-16">

    <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-5 w-full">

      {/* LEFT SIDE - TEXT CONTENT */}
      <div className="lg:col-span-7 relative z-20">

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="space-y-6 sm:space-y-7"
        >

          {/* Brand Badge */}
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-3 border border-white/20 bg-white/[0.08] backdrop-blur-md px-4 py-2 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-70 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>

              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
                Wearaah Franchise Program
              </span>
            </span>
          </motion.div>

          {/* Main Heading */}
          <motion.div variants={fadeUp} className="space-y-3">

            <p className="text-[11px] sm:text-xs font-medium tracking-[0.3em] uppercase text-red-400">
              Fashion. Vision. Entrepreneurship.
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[40px] xl:text-[48px] font-semibold uppercase tracking-[0.035em] leading-[1.08] text-white">
              BUILD YOUR
              <br />
              BUSINESS WITH
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-white/65">
                WEARAAH.
              </span>
            </h1>

            <div className="w-20 h-[3px] bg-red-600 mt-5" />
          </motion.div>

          {/* Supporting Heading */}
          {/* <motion.p
            variants={fadeUp}
            className="text-lg sm:text-xl lg:text-[22px] font-medium text-blue-100 tracking-wide leading-relaxed"
          >
            Bring a Modern Men&apos;s Fashion Destination to Your City.
          </motion.p> */}

          {/* Description */}
          <motion.p
            variants={fadeUp}
            className="text-sm sm:text-sm text-white/75 leading-7 max-w-xl"
          >
            Partner with Wearaah and become part of a growing men&apos;s
            fashion brand. Explore an opportunity to build your own fashion
            retail business with a brand focused on contemporary men&apos;s style.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={fadeUp}
            className="pt-2 flex flex-col sm:flex-row gap-3.5"
          >

            <button
              type="button"
              onClick={() => scrollToSection("why-wearaah")}
              className="group/btn relative inline-flex items-center justify-center gap-3 px-6 sm:px-7 py-4 bg-red-600 hover:bg-red-700 text-white text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] rounded-sm overflow-hidden transition-all duration-300 shadow-xl shadow-red-950/30 cursor-pointer"
            >
              <span className="absolute inset-0 bg-white/10 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300" />

              <span className="relative">
                Explore the Opportunity
              </span>

              <FiArrowDown
                className="relative transition-transform duration-300 group-hover/btn:translate-y-1"
                size={15}
              />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("franchise-enquiry-form")}
              className="group/btn inline-flex items-center justify-center gap-3 px-6 sm:px-7 py-4 border border-white/50 hover:border-white bg-white/5 hover:bg-white text-white hover:text-[#102A55] text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] rounded-sm backdrop-blur-sm transition-all duration-300 cursor-pointer"
            >
              <span>Become a Franchise Partner</span>

              <FiArrowRight
                className="transition-transform duration-300 group-hover/btn:translate-x-1"
                size={15}
              />
            </button>

          </motion.div>

        

        </motion.div>
      </div>

      {/* RIGHT SIDE - FRANCHISE PARTNER SHOWCASE */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, delay: 0.35, ease: "easeOut" }}
        className="lg:col-span-5 relative grid grid-cols-1 sm:grid-cols-2 gap-4 lg:block lg:h-[510px] mt-4 lg:mt-0"
        aria-label="Wearaah franchise partner benefits"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          className="relative h-[260px] sm:h-[290px] w-full lg:absolute lg:-left-8 lg:top-10 lg:w-[280px] lg:h-[490px] rounded-xl overflow-hidden border border-white/20 shadow-2xl shadow-black/40 bg-[#102A55]"
        >
          <img
            src="/images/p3.png"
            alt="Wearaah contemporary menswear collection"
            className="w-full h-full object-cover object-top lg:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07172F]/75 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 lg:bottom-5 lg:left-5 lg:right-5">
            <p className="text-[9px] uppercase tracking-[0.28em] text-white/70">
              Wearaah Retail
            </p>
            <p className="text-base sm:text-lg font-semibold tracking-[0.08em] text-white mt-1">
              MODERN MEN&apos;S FASHION
            </p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          className="relative w-full lg:absolute lg:right-0 lg:top-4 lg:w-[235px] rounded-xl border border-white/60 bg-white px-5 py-4 text-[#1E1E1E] shadow-2xl shadow-black/30 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
            <div>
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#102A55] font-bold">
                Partner Benefits
              </p>
              <p className="text-[11px] text-[#777] mt-0.5">Built for growth</p>
            </div>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#102A55] text-white">
              <FiTrendingUp size={13} />
            </span>
          </div>

          {[
            ["Brand-led retail", "Launch support"],
            ["Curated collection", "Season-ready"],
            ["Growth network", "Long-term vision"],
          ].map(([title, detail]) => (
            <div key={title} className="flex items-center justify-between py-2.5 border-b border-[#F0F0F0] last:border-0">
              <div>
                <p className="text-[11px] font-semibold">{title}</p>
                <p className="text-[9px] text-[#777] mt-0.5">{detail}</p>
              </div>
              <FiCheckCircle size={13} className="text-[#102A55]" />
            </div>
          ))}
        </motion.div>

        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
          className="relative sm:col-span-2 w-full lg:absolute lg:right-[-12px] lg:bottom-1 lg:w-[285px] rounded-xl overflow-hidden border border-white/30 bg-[#102A55] shadow-2xl shadow-black/40"
        >
          <div className="h-[150px] lg:h-[145px] overflow-hidden">
            <img
              src="/assets/wearaah-boutique-partnership.jpg"
              alt="Wearaah premium retail store experience"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-[9px] uppercase tracking-[0.16em] text-white/65">
                The Store Experience
              </p>
              <p className="text-sm font-semibold text-white mt-0.5">
                Premium. Contemporary. Wearaah.
              </p>
            </div>
            <FiArrowRight size={16} className="text-white/80 shrink-0" />
          </div>
        </motion.div>

       
      </motion.div>

    </div>
  </div>

  {/* Bottom Right Editorial Label */}
  <div className="absolute bottom-6 right-8 hidden xl:flex items-center gap-3 text-white/50">
    <span className="text-[9px] uppercase tracking-[0.25em]">
      Wearaah / Established Style
    </span>
    <span className="w-8 h-px bg-red-500" />
  </div>

</section>


      {/* ─── 2. WHY PARTNER WITH WEARAAH? ─── */}
      <section id="why-wearaah" className="py-12 sm:py-24 bg-[#F7F6F2] border-b border-[#EAEAEA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
              Proposed Franchise Benefits
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#1E1E1E] mt-2 tracking-tight">
              Why Choose Wearaah?
            </h2>
            <p className="text-sm sm:text-base text-[#5A5A5A] mt-3 font-light">
              Key pillars designed to support partners looking to establish a modern
              menswear destination.
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {BENEFITS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  variants={fadeUp}
                  className="group bg-white border border-[#EAEAEA] hover:border-[#102A55]/40 p-5 sm:p-8 transition-colors duration-300"
                >
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-[11px] font-semibold tracking-[0.2em] text-[#102A55]">
                      0{idx + 1}
                    </span>
                    <Icon size={18} className="text-[#102A55]/75 group-hover:text-[#102A55] transition-colors" />
                  </div>
                  <h3 className="text-base sm:text-lg font-medium text-[#1E1E1E]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5A5A5A] mt-2.5 leading-relaxed font-light">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ─── 3. ABOUT WEARAAH ─── */}
      <section className="py-12 sm:py-24 bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-5 space-y-5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                The Brand
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#1E1E1E] leading-[1.12] tracking-tight">
                More Than Fashion. A Brand Built for Men.
              </h2>
              <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed font-light">
                Wearaah is a contemporary men&apos;s fashion brand focused on refined
                everyday silhouettes, quality presentation, and an evolving wardrobe
                across casual, denim, and tailored essentials.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#EAEAEA]">
                <div className="pt-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#102A55]">
                    Contemporary Style
                  </p>
                  <p className="text-xs text-[#5A5A5A] mt-1 font-light">
                    Curated fits for modern Indian men
                  </p>
                </div>
                <div className="pt-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#102A55]">
                    Evolving Catalog
                  </p>
                  <p className="text-xs text-[#5A5A5A] mt-1 font-light">
                    Seasonal drops &amp; core staples
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="lg:col-span-7 grid grid-cols-2 gap-4"
            >
              {[
                {
                  src: "/images/category-blazers-wearaah-collection.jpeg",
                  alt: "Wearaah Tailored Blazers",
                },
                {
                  src: "/images/shirt-main.jpg",
                  alt: "Wearaah Contemporary Shirts",
                },
                {
                  src: "/images/jacket.webp",
                  alt: "Wearaah Outerwear & Jackets",
                },
                {
                  src: "/images/jeans.jpg",
                  alt: "Wearaah Denim Collection",
                },
              ].map((img, i) => (
                <motion.div
                  key={img.src}
                  variants={fadeUp}
                  className={`overflow-hidden border border-[#EAEAEA] aspect-[4/3] ${
                    i % 2 === 1 ? "sm:translate-y-4" : ""
                  }`}
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    decoding="async"
                    onError={(e) =>
                      handleImageFallback(e, "/images/placeholder.png")
                    }
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── 4. WHAT MAKES THIS OPPORTUNITY INTERESTING? ─── */}
      <section className="py-12 sm:py-24 bg-[#14161A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-10 sm:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-white/65">
                Retail Concept &amp; Categories
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-white mt-2 tracking-tight">
                What Makes This Opportunity Interesting?
              </h2>
            </div>
            <div className="lg:col-span-5">
              <ul className="space-y-2.5 text-xs sm:text-sm text-white/80 font-light">
                {INTERESTING_POINTS.map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <FiCheckCircle className="text-white/70 shrink-0" size={14} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
            {MENS_CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={cat.to}
                onClick={() => window.scrollTo({ top: 0, behavior: "instant" })}
                className="group relative overflow-hidden bg-white/5 border border-white/10 hover:border-white/40 aspect-[3/4] transition-all duration-300"
              >
                <img
                  src={cat.image}
                  alt={`Wearaah ${cat.name}`}
                  loading="lazy"
                  decoding="async"
                  onError={(e) =>
                    handleImageFallback(e, "/images/placeholder.png")
                  }
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-medium uppercase tracking-[0.14em] text-white">
                    {cat.name}
                  </span>
                  <FiArrowRight
                    size={15}
                    className="text-white/80 transition-transform duration-300 group-hover:translate-x-1"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 4B. DYNAMIC WEARAAH PRODUCT SHOWCASE ─── */}
      <section id="wearaah-collection-showcase" className="py-12 sm:py-24 bg-[#F7F6F2] border-b border-[#EAEAEA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                Live Brand Catalogue
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#1E1E1E] mt-1.5 tracking-tight">
                Explore the Wearaah Collection
              </h2>
              <p className="text-sm sm:text-base text-[#5A5A5A] mt-1.5 font-light">
                Discover the styles that define our brand.
              </p>
            </div>

            <Link
              to={activeCategoryMeta ? activeCategoryMeta.to : "/mens"}
              onClick={() => window.scrollTo({ top: 0, behavior: "instant" })}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
            >
              <span>
                {activeCategoryMeta
                  ? `View All ${activeCategoryMeta.name}`
                  : "View Full Collection"}
              </span>
              <FiArrowRight size={14} />
            </Link>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2.5 overflow-x-auto pb-2 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedShowcaseCat("all")}
              className={`shrink-0 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] border transition-all cursor-pointer ${
                selectedShowcaseCat === "all"
                  ? "bg-[#102A55] text-white border-[#102A55]"
                  : "bg-white text-[#1E1E1E] border-[#EAEAEA] hover:border-[#102A55]"
              }`}
            >
              All
            </button>
            {showcaseCategories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedShowcaseCat(cat.slug)}
                className={`shrink-0 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] border transition-all cursor-pointer ${
                  selectedShowcaseCat === cat.slug
                    ? "bg-[#102A55] text-white border-[#102A55]"
                    : "bg-white text-[#1E1E1E] border-[#EAEAEA] hover:border-[#102A55]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Live Product Grid */}
          {isProductsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#EAEAEA] overflow-hidden animate-pulse"
                >
                  <div className="aspect-[3/4] bg-neutral-200" />
                  <div className="p-4 space-y-2">
                    <div className="h-3.5 bg-neutral-200 rounded w-3/4" />
                    <div className="h-3.5 bg-neutral-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredShowcaseProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {filteredShowcaseProducts.map((product) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#EAEAEA] p-8 text-center space-y-3">
              <p className="text-sm text-[#5A5A5A] font-light">
                Live products are currently syncing with the Wearaah catalog.
              </p>
              <Link
                to="/mens"
                onClick={() => window.scrollTo({ top: 0, behavior: "instant" })}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#102A55] text-white text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <span>Browse Men&apos;s Collection</span>
                <FiArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ─── 5. FRANCHISE PARTNERSHIP PROCESS ─── */}
      <section className="py-12 sm:py-24 bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
              Step-by-Step Process
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#1E1E1E] mt-2 tracking-tight">
              Your Journey With Wearaah
            </h2>
          </div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {PROCESS_STEPS.map((step) => (
              <motion.div
                key={step.num}
                variants={fadeUp}
                className="p-6 sm:p-7 bg-[#F7F6F2] border border-[#EAEAEA] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-2xl text-[#102A55]">
                    {step.num}
                  </span>
                  <span className="w-8 h-[1px] bg-[#102A55]/35" />
                </div>
                <h3 className="text-base sm:text-lg font-medium text-[#1E1E1E]">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5A5A5A] leading-relaxed font-light">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── 6. WHO CAN BECOME A PARTNER? ─── */}
      <section className="py-12 sm:py-20 bg-[#F7F6F2] border-y border-[#EAEAEA]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="bg-white border border-[#EAEAEA] p-5 sm:p-12">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-5 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                  Partner Profile
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1E1E1E] tracking-tight">
                  Who Can Become a Partner?
                </h2>
                <p className="text-xs sm:text-sm text-[#5A5A5A] leading-relaxed font-light">
                  We welcome enquiries from motivated individuals and business
                  owners who share a commitment to customer-first retail.
                </p>
              </div>
              <div className="md:col-span-7 divide-y divide-[#EAEAEA] border-y border-[#EAEAEA]">
                {IDEAL_PARTNERS.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 py-3.5"
                  >
                    <FiCheckCircle className="text-[#102A55] shrink-0" size={16} />
                    <span className="text-xs sm:text-sm font-normal text-[#242424]">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 7. FRANCHISE ENQUIRY CTA ─── */}
      <section className="py-12 sm:py-20 bg-[#14161A] text-white text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-5">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-white tracking-tight">
            Let&apos;s Build Something Great Together.
          </h2>
          <p className="text-sm sm:text-base text-white/75 font-light leading-relaxed">
            Interested in bringing Wearaah to your city? Tell us a little about
            yourself and our team will connect with you.
          </p>
          <button
            type="button"
            onClick={() => scrollToSection("franchise-enquiry-form")}
            className="inline-flex items-center gap-2.5 px-8 py-4 bg-white hover:bg-[#F7F6F2] text-[#102A55] text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
          >
            <span>APPLY FOR FRANCHISE</span>
            <FiArrowDown size={14} />
          </button>
        </div>
      </section>

      {/* ─── 8. FRANCHISE ENQUIRY FORM ─── */}
      <section
        id="franchise-enquiry-form"
        className="py-12 sm:py-24 bg-[#F7F6F2]"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="bg-white border border-[#EAEAEA] p-4 sm:p-10">
            <div className="border-b border-[#EAEAEA] pb-5 mb-7 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                  Official Application
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1E1E1E] mt-1">
                  Franchise Enquiry Form
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A5A5A]">
                <FiShield className="text-[#102A55]" size={14} />
                <span>Direct Team Review</span>
              </span>
            </div>

            {submitStatus && (
              <div
                className={`mb-6 p-4 rounded-xl border text-xs sm:text-sm font-medium ${
                  submitStatus.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                {submitStatus.text}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none ${
                      errors.fullName
                        ? "border-red-500"
                        : "border-neutral-300 focus:border-[#102A55]"
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Mobile Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    name="mobile"
                    maxLength={10}
                    value={formData.mobile}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none ${
                      errors.mobile
                        ? "border-red-500"
                        : "border-neutral-300 focus:border-[#102A55]"
                    }`}
                  />
                  {errors.mobile && (
                    <p className="text-xs text-red-600 mt-1">{errors.mobile}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Email Address <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none ${
                      errors.email
                        ? "border-red-500"
                        : "border-neutral-300 focus:border-[#102A55]"
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    City <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none ${
                      errors.city
                        ? "border-red-500"
                        : "border-neutral-300 focus:border-[#102A55]"
                    }`}
                  />
                  {errors.city && (
                    <p className="text-xs text-red-600 mt-1">{errors.city}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    State <span className="text-red-600">*</span>
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm bg-white focus:outline-none ${
                      errors.state
                        ? "border-red-500"
                        : "border-neutral-300 focus:border-[#102A55]"
                    }`}
                  >
                    <option value="">Select State</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {errors.state && (
                    <p className="text-xs text-red-600 mt-1">{errors.state}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Preferred Store Location <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    name="preferredLocation"
                    value={formData.preferredLocation}
                    onChange={handleChange}
                    placeholder="Market, street, or locality"
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none ${
                      errors.preferredLocation
                        ? "border-red-500"
                        : "border-neutral-300 focus:border-[#102A55]"
                    }`}
                  />
                  {errors.preferredLocation && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors.preferredLocation}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Do you currently own a business?
                  </label>
                  <select
                    name="ownsBusiness"
                    value={formData.ownsBusiness}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#102A55]"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                    Available Investment Budget (Optional)
                  </label>
                  <select
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#102A55]"
                  >
                    <option value="">Prefer to discuss with team</option>
                    <option value="₹5L – ₹10L">₹5L – ₹10L</option>
                    <option value="₹10L – ₹20L">₹10L – ₹20L</option>
                    <option value="₹20L – ₹35L">₹20L – ₹35L</option>
                    <option value="₹35L+">₹35L+</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Additional Message
                </label>
                <textarea
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your retail experience, store space, or questions..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-[#102A55]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-[#102A55] hover:bg-[#082054] disabled:opacity-60 text-white text-xs sm:text-sm font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <FiLoader className="animate-spin" size={16} />
                    <span>SUBMITTING...</span>
                  </>
                ) : (
                  <>
                    <span>SUBMIT FRANCHISE ENQUIRY</span>
                    <FiArrowRight size={15} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ─── 9. FRANCHISE FAQ ─── */}
      <section className="py-12 sm:py-24 bg-[#FFFFFF]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="text-center mb-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
              Frequently Asked Questions
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#1E1E1E] mt-2 tracking-tight">
              Franchise FAQs
            </h2>
          </div>

          <div className="divide-y divide-[#EAEAEA] border-y border-[#EAEAEA]">
            {FRANCHISE_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.q} className="bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full py-5 text-left flex items-center justify-between gap-4 hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-medium text-[#1E1E1E]">
                      {faq.q}
                    </span>
                    <FiChevronDown
                      size={18}
                      className={`text-[#102A55] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 text-xs sm:text-sm text-[#5A5A5A] leading-relaxed font-light">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 10. FINAL CTA ─── */}
      <section className="py-12 sm:py-24 bg-[#14161A] text-white text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-6">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-white tracking-tight">
            Your City. Your Business. The Wearaah Experience.
          </h2>
          <div>
            <button
              type="button"
              onClick={() => scrollToSection("franchise-enquiry-form")}
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-white hover:bg-[#F7F6F2] text-[#102A55] text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
            >
              <span>START YOUR FRANCHISE ENQUIRY</span>
              <FiArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
