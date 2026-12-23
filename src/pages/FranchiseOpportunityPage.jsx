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
  FiRotateCw,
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
    image: "/assets/wearaah-three-models.png",
    imageAlt: "Wearaah contemporary menswear collection",
  },
  {
    icon: FiAward,
    title: "Exclusive Brand Identity",
    desc: "Operate under Wearaah's established brand identity and signature visual presentation.",
    image: "/images/15.jpg",
    imageAlt: "Wearaah menswear editorial",
  },
  {
    icon: FiLayers,
    title: "Curated Product Collection",
    desc: "Offer customers a thoughtfully curated collection of contemporary men's fashion.",
    image: "/images/category-blazers-wearaah-collection.jpeg",
    imageAlt: "Wearaah curated blazer collection",
  },
  {
    icon: FiCompass,
    title: "Marketing Support",
    desc: "Explore brand marketing and promotional support aligned with Wearaah campaigns.",
    image: "/assets/wearaah-denim-collage.png",
    imageAlt: "Wearaah denim campaign and product details",
  },
  {
    icon: FiBriefcase,
    title: "Business Guidance",
    desc: "Get guidance from our team throughout the franchise evaluation and setup process.",
    image: "/images/category-new-in-sporty-tee.png",
    imageAlt: "Wearaah model wearing a contemporary sporty tee",
  },
  {
    icon: FiUsers,
    title: "Long-Term Partnership",
    desc: "Build a collaborative, long-term business relationship with the Wearaah team.",
    image: "/images/shirt-main.jpg",
    imageAlt: "Wearaah model wearing a men's shirt",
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
  const [flippedBenefits, setFlippedBenefits] = useState({});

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






  const TimelineCard = ({ step, index }) => (
  <motion.div
    whileHover={{ y: -6 }}
    transition={{ duration: 0.35 }}
    className="relative group w-full p-5 sm:p-7 bg-white rounded-2xl border border-[#102A55]/10 shadow-[0_5px_25px_rgba(16,42,85,0.04)] hover:border-red-500/40 hover:shadow-[0_15px_40px_rgba(16,42,85,0.10)] transition-all duration-500 overflow-hidden"
  >
    {/* Hover Accent */}
    <div className="absolute top-0 left-0 w-0 h-[3px] bg-gradient-to-r from-red-500 to-orange-400 group-hover:w-full transition-all duration-700" />

    <div className="flex justify-between items-center mb-5">
      <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-red-600">
        Step {step.num}
      </span>

      <span className="text-[11px] font-medium text-neutral-300 tracking-widest">
        0{index + 1}
      </span>
    </div>

    <h3 className="text-base sm:text-xl font-semibold uppercase tracking-wide text-[#102A55] group-hover:text-red-600 transition-colors duration-300">
      {step.title}
    </h3>

    <div className="w-9 h-[2px] bg-red-500 my-4 group-hover:w-16 transition-all duration-500" />

    <p className="text-xs sm:text-sm text-neutral-500 leading-[1.9]">
      {step.desc}
    </p>

    <div className="flex items-center gap-2 mt-6">
      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
      <span className="text-[9px] uppercase tracking-[0.2em] text-neutral-400">
        Wearaah Journey
      </span>
    </div>
  </motion.div>
  );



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

            <h1 className="text-4xl sm:text-5xl lg:text-[58px] xl:text-[66px] font-semibold uppercase tracking-[0.035em] leading-[1.08] text-white">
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
          <motion.p
            variants={fadeUp}
            className="text-lg sm:text-xl lg:text-[22px] font-medium text-blue-100 tracking-wide leading-relaxed"
          >
            Bring a Modern Men&apos;s Fashion Destination to Your City.
          </motion.p>

          {/* Description */}
          <motion.p
            variants={fadeUp}
            className="text-sm sm:text-base text-white/75 leading-7 max-w-xl"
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

          {/* Brand Signature */}
          <motion.div
            variants={fadeUp}
            className="pt-3 flex items-center gap-4"
          >
            <span className="w-10 h-px bg-red-500" />

            <span className="text-[10px] uppercase tracking-[0.25em] text-white/55 font-medium">
              Redefining Modern Men&apos;s Fashion
            </span>
          </motion.div>

        </motion.div>
      </div>

      {/* RIGHT SIDE - ANIMATED FASHION VISUAL */}
      <motion.div
        initial={{ opacity: 0, x: 70, scale: 0.9 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{
          duration: 1.3,
          delay: 0.5,
          ease: "easeOut",
        }}
        className="lg:col-span-5 relative flex items-center justify-center mt-5 lg:mt-0"
      >

        {/* Ambient Glow */}
        <div className="absolute w-64 h-64 sm:w-80 sm:h-80 bg-red-600/20 rounded-full blur-[90px]" />

        {/* Decorative Circle */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 35,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute w-[85%] aspect-square rounded-full border border-dashed border-white/15"
        />

        {/* Animated GIF Frame */}
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative z-10 w-full max-w-[420px] aspect-[4/5] rounded-2xl overflow-hidden border border-white/20 shadow-2xl shadow-black/40 bg-[#102A55]/60"
        >

          <img
            src="/assets/wearaah-fashion-motion.gif"
            alt="Wearaah men's fashion campaign"
            className="w-full h-full object-cover"
          />

          {/* Image Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#07172F]/85 via-transparent to-[#07172F]/10 pointer-events-none" />

          {/* Top Label */}
          <div className="absolute top-5 left-5">
            <span className="text-[9px] uppercase tracking-[0.25em] text-white/80 border border-white/30 bg-black/10 backdrop-blur-md px-3 py-2">
              The Fashion Collection
            </span>
          </div>

          {/* Bottom Label */}
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">

            <div>
              <p className="text-[9px] uppercase tracking-[0.25em] text-white/70">
                The Wearaah Edit
              </p>

              <p className="text-xl sm:text-2xl font-semibold tracking-[0.12em] text-white mt-1">
                OWN YOUR STYLE.
              </p>
            </div>


          </div>
        </motion.div>

        {/* Decorative Corner Accents */}
        <div className="absolute -top-4 right-0 sm:right-2 w-16 h-16 border-t-2 border-r-2 border-red-500/70 rounded-tr-2xl pointer-events-none" />

        <div className="absolute -bottom-4 left-0 sm:left-2 w-16 h-16 border-b-2 border-l-2 border-white/30 rounded-bl-2xl pointer-events-none" />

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





<section className="relative overflow-hidden bg-[#F8F8F6] py-20 sm:py-28">
  {/* Background Decoration */}
  <div className="absolute top-0 right-0 w-[450px] h-[450px] rounded-full bg-[#102A55]/[0.025] blur-3xl pointer-events-none" />

  <div className="relative max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14">

    {/* Section Header */}
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="flex items-center justify-between mb-12 sm:mb-16"
    >
      <div className="flex items-center gap-3">
        <span className="w-8 h-[1px] bg-red-600" />
        <span className="text-[10px] sm:text-xs tracking-[0.35em] uppercase font-bold text-[#102A55]">
          Discover Wearaah
        </span>
      </div>

      <span className="hidden sm:block text-[10px] tracking-[0.25em] text-neutral-400 uppercase">
        Est. In Style — Everyday
      </span>
    </motion.div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

      {/* LEFT CONTENT */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="lg:col-span-5 relative z-10"
      >
        <span className="inline-block text-[10px] font-semibold tracking-[0.3em] uppercase text-red-600 mb-6">
          The Art of Dressing Well
        </span>

        <h2 className="text-[38px] sm:text-5xl xl:text-[64px] font-medium uppercase leading-[1.12] tracking-[-0.045em] text-[#102A55]">
          MORE THAN
          <br />
          FASHION.
          <br />
          <span className="font-serif italic font-normal text-red-600 normal-case tracking-normal">
            A way of life.
          </span>
        </h2>

        <div className="flex items-center gap-4 my-8">
          <div className="w-12 h-[2px] bg-red-600" />
          <span className="text-[10px] tracking-[0.25em] uppercase text-neutral-400">
            Designed for Him
          </span>
        </div>

        <p className="text-sm sm:text-base leading-[1.9] text-neutral-600 max-w-lg">
          Wearaah is a contemporary menswear brand built around the
          art of effortless dressing. From refined everyday essentials
          to statement-making styles, every collection brings together
          modern silhouettes, timeless appeal and a distinctive sense
          of confidence.
        </p>

        {/* Feature Cards */}
        <div className="grid grid-cols-2 gap-3 mt-10">
          <motion.div
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
            className="group p-5 bg-white border border-neutral-200/80 hover:border-[#102A55]/30 transition-all duration-300"
          >
            <span className="text-[10px] tracking-[0.2em] text-red-600 uppercase font-semibold">
              01 / STYLE
            </span>
            <h3 className="text-sm font-semibold text-[#102A55] mt-3 uppercase tracking-wide">
              Contemporary Fits
            </h3>
            <p className="text-xs leading-relaxed text-neutral-500 mt-2">
              Modern silhouettes for the everyday man.
            </p>
          </motion.div>

          <motion.div
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
            className="group p-5 bg-white border border-neutral-200/80 hover:border-[#102A55]/30 transition-all duration-300"
          >
            <span className="text-[10px] tracking-[0.2em] text-red-600 uppercase font-semibold">
              02 / COLLECTION
            </span>
            <h3 className="text-sm font-semibold text-[#102A55] mt-3 uppercase tracking-wide">
              Curated Essentials
            </h3>
            <p className="text-xs leading-relaxed text-neutral-500 mt-2">
              From timeless classics to fresh arrivals.
            </p>
          </motion.div>
        </div>

        {/* Bottom Brand Signature */}
        <div className="flex items-center gap-4 mt-10">
          <div className="w-10 h-10 rounded-full border border-[#102A55]/20 flex items-center justify-center">
            <span className="font-serif italic text-lg text-[#102A55]">W.</span>
          </div>
          <div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#102A55]">
              WEARAAH
            </p>
            <p className="text-[9px] tracking-[0.2em] uppercase text-neutral-400 mt-1">
              Redefining Everyday Menswear
            </p>
          </div>
        </div>
      </motion.div>

      {/* RIGHT IMAGE COLLAGE */}
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="lg:col-span-7 relative"
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-5">

          {/* Main Image */}
          <motion.div
            variants={fadeUp}
            className="relative col-span-2 overflow-hidden group h-[250px] sm:h-[360px] lg:h-[390px]"
          >
            <img
              src="/images/category-blazers-wearaah-collection.jpeg"
              alt="Wearaah premium menswear collection"
              loading="lazy"
              decoding="async"
              onError={(e) =>
                handleImageFallback(e, "/images/placeholder.png")
              }
              className="w-full h-full object-cover object-center transition-transform duration-[1200ms] ease-out group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#08172E]/60 via-transparent to-transparent" />

            <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8">
              <span className="text-[9px] tracking-[0.3em] uppercase text-white/70">
                The Collection
              </span>
              <h3 className="font-serif italic text-2xl sm:text-4xl text-white mt-2">
                Made to Stand Out.
              </h3>
            </div>

            <div className="absolute top-5 right-5 border border-white/50 px-4 py-2 backdrop-blur-sm">
              <span className="text-[9px] tracking-[0.25em] uppercase text-white">
                WEARAAH / 001
              </span>
            </div>
          </motion.div>

          {/* Secondary Image 1 */}
          <motion.div
            variants={fadeUp}
            className="relative overflow-hidden group h-[180px] sm:h-[240px]"
          >
            <img
              src="/images/shirt-main.jpg"
              alt="Wearaah contemporary shirts"
              loading="lazy"
              decoding="async"
              onError={(e) =>
                handleImageFallback(e, "/images/placeholder.png")
              }
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all duration-500" />
            <span className="absolute bottom-4 left-4 text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-white font-semibold drop-shadow-lg">
              Modern Classics
            </span>
          </motion.div>

          {/* Secondary Image 2 */}
          <motion.div
            variants={fadeUp}
            className="relative overflow-hidden group h-[180px] sm:h-[240px]"
          >
            <img
              src="/images/jacket.webp"
              alt="Wearaah jackets and outerwear"
              loading="lazy"
              decoding="async"
              onError={(e) =>
                handleImageFallback(e, "/images/placeholder.png")
              }
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-all duration-500" />
            <span className="absolute bottom-4 left-4 text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-white font-semibold drop-shadow-lg">
              Elevated Layers
            </span>
          </motion.div>

        </div>

        {/* Decorative Corner */}
        <div className="absolute -bottom-5 -right-3 sm:-right-6 w-20 h-20 border-b border-r border-red-600/50 pointer-events-none" />
      </motion.div>

    </div>
  </div>
</section>


      {/* ─── 2. WHY PARTNER WITH WEARAAH? ─── */}
      <section id="why-wearaah" className="py-14 sm:py-20 bg-[#F0F5FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-600">
              Proposed Franchise Benefits
            </span>
            <h2 className="text-2xl sm:text-4xl font-semibold uppercase tracking-[0.06em] text-[#102A55] mt-2">
              WHY CHOOSE WEARAAH?
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 mt-3">
              Key pillars designed to support partners looking to establish a modern
              menswear destination.
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#102A55]/60 mt-4">
              Hover, tap, or focus a card to explore
            </p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {BENEFITS.map((item, index) => {
              const Icon = item.icon;
              const isFlipped = Boolean(flippedBenefits[item.title]);
              return (
                <motion.div
                  key={item.title}
                  variants={fadeUp}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.25 }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${isFlipped ? "Show front of" : "Explore"} ${item.title}`}
                  onClick={() =>
                    setFlippedBenefits((current) => ({
                      ...current,
                      [item.title]: !current[item.title],
                    }))
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setFlippedBenefits((current) => ({
                        ...current,
                        [item.title]: !current[item.title],
                      }));
                    }
                  }}
                  className={`benefit-flip-card cursor-pointer rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#102A55] ${
                    isFlipped ? "is-flipped" : ""
                  }`}
                >
                  <div className="benefit-flip-card-inner">
                    <div className="benefit-flip-card-face rounded-2xl border border-neutral-200 bg-white p-6 sm:p-7 shadow-sm transition-shadow duration-300 hover:shadow-xl">
                      <div className="flex items-center justify-between mb-9">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
                          Benefit {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="w-12 h-12 rounded-xl bg-[#102A55] text-white flex items-center justify-center">
                          <Icon size={22} />
                        </div>
                      </div>
                      <h3 className="text-base sm:text-lg font-semibold text-neutral-900">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-neutral-600 mt-2 leading-relaxed">
                        {item.desc}
                      </p>
                      <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#102A55] mt-6">
                        <FiRotateCw size={13} />
                        Discover more
                      </span>
                    </div>
                    <div className="benefit-flip-card-face benefit-flip-card-back rounded-2xl overflow-hidden shadow-xl">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#071A35]/95 via-[#102A55]/55 to-[#102A55]/10" />
                      <div className="relative z-10 h-full min-h-[300px] flex flex-col justify-end p-6 sm:p-7 text-white">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-100">
                          Wearaah Franchise Advantage
                        </span>
                        <h3 className="text-lg sm:text-xl font-semibold mt-2">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/85 mt-2 leading-relaxed">
                          {item.desc}
                        </p>
                        <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white mt-5">
                          <FiRotateCw size={13} />
                          Flip back
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ─── 3. ABOUT WEARAAH ─── */}
 




      {/* ─── 4. WHAT MAKES THIS OPPORTUNITY INTERESTING? ─── */}

<section className="relative overflow-hidden bg-[#102A55] text-white py-20 sm:py-28">

  {/* Background Effects */}
  <div className="absolute inset-0 pointer-events-none overflow-hidden">
    <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-blue-400/[0.06] blur-[120px]" />
    <div className="absolute -bottom-40 -left-40 w-[450px] h-[450px] rounded-full bg-red-500/[0.05] blur-[120px]" />
    <div className="absolute inset-0 opacity-[0.035]"
      style={{
        backgroundImage: "radial-gradient(#fff 0.7px, transparent 0.7px)",
        backgroundSize: "22px 22px",
      }}
    />
  </div>

  <div className="relative max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-14">

    {/* SECTION HEADER */}
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-14 sm:mb-20"
    >

      {/* Heading */}
      <div className="lg:col-span-7">

        <div className="flex items-center gap-3 mb-7">
          <span className="w-10 h-[1px] bg-red-400" />
          <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.35em] text-red-300">
            The Wearaah Experience
          </span>
        </div>

        <h2 className="text-[36px] sm:text-5xl lg:text-[65px] font-medium uppercase leading-[1.12] tracking-[-0.035em]">
          MORE THAN
          <br />
          JUST A
          <span className="font-serif italic font-normal text-red-300 normal-case tracking-normal ml-3">
            Collection.
          </span>
        </h2>

        <div className="flex items-center gap-4 mt-7">
          <div className="w-14 h-[2px] bg-red-400" />
          <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.3em] text-blue-200/60">
            Retail Concept & Categories
          </span>
        </div>

      </div>

      {/* Right Description */}
      <div className="lg:col-span-5 lg:pl-8">

        <p className="text-sm sm:text-base text-blue-100/80 leading-[1.9] mb-7 max-w-lg">
          A thoughtfully curated world of menswear, bringing together
          contemporary style, timeless essentials and versatile
          wardrobe choices for the modern man.
        </p>

        <div className="space-y-3 border-t border-white/15 pt-5">
          {INTERESTING_POINTS.map((point, index) => (
            <motion.div
              key={point}
              initial={{ opacity: 0, x: 15 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.12, duration: 0.5 }}
              className="flex items-center gap-3 group"
            >
              <FiCheckCircle
                className="text-red-300 shrink-0 group-hover:scale-125 transition-transform duration-300"
                size={16}
              />
              <span className="text-xs sm:text-sm text-blue-100/90 group-hover:text-white transition-colors duration-300">
                {point}
              </span>
            </motion.div>
          ))}
        </div>

      </div>
    </motion.div>


    {/* CATEGORY COLLECTION */}
    <motion.div
      variants={stagger}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
    >

      {MENS_CATEGORIES.map((cat, index) => (
        <motion.div
          key={cat.name}
          variants={fadeUp}
          className="h-full"
        >
          <Link
            to={cat.to}
            onClick={() =>
              window.scrollTo({ top: 0, behavior: "instant" })
            }
            className="group relative block overflow-hidden rounded-xl sm:rounded-2xl bg-white/5 border border-white/15 hover:border-red-300/70 aspect-[3/4] shadow-lg hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all duration-500 hover:-translate-y-2"
          >

            {/* Category Image */}
            <img
              src={cat.image}
              alt={`Wearaah ${cat.name}`}
              loading="lazy"
              decoding="async"
              onError={(e) =>
                handleImageFallback(e, "/images/placeholder.png")
              }
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
            />

            {/* Image Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#07162F] via-[#102A55]/15 to-black/10 opacity-90 group-hover:opacity-100 transition-opacity duration-500" />
            {/* Animated Red-Orange Hover Glow */}
<div
  className="absolute bottom-0 left-0 right-0 h-1/2
  bg-gradient-to-t from-[#FF3D00]/80 via-[#F4511E]/35 to-transparent
  opacity-0 translate-y-8
  group-hover:opacity-100 group-hover:translate-y-0
  transition-all duration-700 ease-out
  pointer-events-none"
/>

            {/* Top Number & Line */}
            <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-2">
              <span className="text-[10px] sm:text-xs font-medium tracking-[0.2em] text-white/80">
                0{index + 1}
              </span>
              <span className="w-6 sm:w-9 h-[1px] bg-red-300/80 group-hover:w-14 transition-all duration-500" />
            </div>

            {/* Hover Corner Decoration */}
            <div className="absolute top-4 right-4 w-7 h-7 border-t border-r border-white/0 group-hover:border-white/70 transition-all duration-500" />

            {/* Bottom Content */}
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">

              <span className="block text-[8px] sm:text-[9px] uppercase tracking-[0.3em] text-red-300 mb-2 opacity-80 group-hover:opacity-100 transition-opacity">
                Explore Collection
              </span>

              <div className="flex items-center justify-between gap-2">

                <h3 className="text-sm sm:text-lg lg:text-xl font-semibold uppercase tracking-[0.08em] text-white leading-tight group-hover:translate-x-1 transition-transform duration-500">
                  {cat.name}
                </h3>

                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-white/40 flex items-center justify-center shrink-0 bg-white/5 backdrop-blur-sm group-hover:bg-red-400 group-hover:border-red-400 transition-all duration-500">
                  <FiArrowRight
                    size={16}
                    className="text-white transition-transform duration-500 group-hover:rotate-[-45deg]"
                  />
                </div>

              </div>

              <div className="w-0 h-[1px] bg-red-300 mt-4 group-hover:w-full transition-all duration-700" />

            </div>

            {/* Hover Light Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

          </Link>
        </motion.div>
      ))}

    </motion.div>


    {/* BOTTOM SIGNATURE */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
      className="flex flex-col sm:flex-row items-center justify-between gap-5 mt-12 sm:mt-16 pt-7 border-t border-white/15"
    >

      <div className="flex items-center gap-3">
        <span className="font-serif italic text-3xl text-red-300">W.</span>
        <div className="w-[1px] h-8 bg-white/20" />
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white">
            WEARAAH
          </p>
          <p className="text-[8px] uppercase tracking-[0.2em] text-blue-200/50 mt-1">
            The Modern Man's Wardrobe
          </p>
        </div>
      </div>

      <p className="text-[9px] uppercase tracking-[0.3em] text-blue-200/50">
        Style is an attitude. Wear it well.
      </p>

    </motion.div>

  </div>
</section>


      {/* ─── 4B. DYNAMIC WEARAAH PRODUCT SHOWCASE ─── */}
      <section id="wearaah-collection-showcase" className="py-14 sm:py-20 bg-[#F0F5FC] border-b border-[#102A55]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-600">
                Live Brand Catalogue
              </span>
              <h2 className="text-2xl sm:text-4xl font-semibold uppercase tracking-[0.05em] text-[#102A55] mt-1.5">
                EXPLORE THE WEARAAH COLLECTION
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 mt-1.5">
                Discover the styles that define our brand.
              </p>
            </div>

            <Link
              to={activeCategoryMeta ? activeCategoryMeta.to : "/mens"}
              onClick={() => window.scrollTo({ top: 0, behavior: "instant" })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#102A55] hover:bg-[#082054] text-white text-xs font-bold uppercase tracking-wider transition-colors"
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
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                selectedShowcaseCat === "all"
                  ? "bg-[#102A55] text-white border-[#102A55] shadow-xs"
                  : "bg-white text-neutral-700 border-neutral-200 hover:border-[#102A55]"
              }`}
            >
              All
            </button>
            {showcaseCategories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedShowcaseCat(cat.slug)}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                  selectedShowcaseCat === cat.slug
                    ? "bg-[#102A55] text-white border-[#102A55] shadow-xs"
                    : "bg-white text-neutral-700 border-neutral-200 hover:border-[#102A55]"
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
                  className="bg-white rounded-xl border border-neutral-200 overflow-hidden animate-pulse"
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
                  whileHover={{ y: -4 }}
                  className="transition-shadow duration-300"
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center space-y-3">
              <p className="text-sm text-neutral-600">
                Live products are currently syncing with the Wearaah catalog.
              </p>
              <Link
                to="/mens"
                onClick={() => window.scrollTo({ top: 0, behavior: "instant" })}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#102A55] text-white text-xs font-bold uppercase tracking-wider"
              >
                <span>Browse Men&apos;s Collection</span>
                <FiArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ─── 5. FRANCHISE PARTNERSHIP PROCESS ─── */}
     <section className="relative overflow-hidden bg-[#F8F9FC] py-20 sm:py-28">

  {/* Background Decoration */}
  <div className="absolute top-0 right-0 w-96 h-96 bg-[#102A55]/[0.025] blur-3xl rounded-full pointer-events-none" />
  <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-500/[0.025] blur-3xl rounded-full pointer-events-none" />

  <div className="relative max-w-6xl mx-auto px-5 sm:px-8 lg:px-12">

    {/* HEADER */}
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="text-center max-w-2xl mx-auto mb-20"
    >
      <div className="flex items-center justify-center gap-3 mb-5">
        <span className="w-9 h-[1px] bg-red-600" />
        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.35em] text-red-600">
          The Wearaah Experience
        </span>
        <span className="w-9 h-[1px] bg-red-600" />
      </div>

      <h2 className="text-3xl sm:text-5xl font-medium uppercase tracking-tight text-[#102A55]">
        YOUR JOURNEY WITH
        <span className="block font-serif italic font-normal text-red-600 normal-case mt-2">
          Wearaah.
        </span>
      </h2>

      <p className="text-sm text-neutral-500 leading-relaxed mt-5">
        Every great experience begins with a simple step.
        Here's how your journey with Wearaah unfolds.
      </p>
    </motion.div>


    {/* VERTICAL TIMELINE */}
    <div className="relative">

      {/* CENTRAL TIMELINE LINE - DESKTOP */}
      <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-[#102A55]/10 overflow-hidden">
        <motion.div
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 2.5, ease: "easeInOut" }}
          className="w-full h-full origin-top bg-gradient-to-b from-[#102A55] via-red-500 to-[#102A55]"
        />
      </div>

      {/* MOBILE TIMELINE LINE */}
      <div className="md:hidden absolute left-[19px] top-0 bottom-0 w-[2px] bg-[#102A55]/10 overflow-hidden">
        <motion.div
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 2.5, ease: "easeInOut" }}
          className="w-full h-full origin-top bg-gradient-to-b from-[#102A55] via-red-500 to-[#102A55]"
        />
      </div>


      {/* TIMELINE STEPS */}
      <div className="space-y-12 md:space-y-0">

        {PROCESS_STEPS.map((step, index) => {
          const isLeft = index % 2 === 0;

          return (
            <div
              key={step.num}
              className="relative grid grid-cols-[40px_1fr] md:grid-cols-[1fr_80px_1fr] items-center md:min-h-[230px]"
            >

              {/* LEFT CONTENT */}
              <div
                className={`hidden md:flex ${
                  isLeft
                    ? "justify-end pr-12"
                    : "justify-end pr-12"
                }`}
              >
                {isLeft && (
                  <motion.div
                    initial={{ opacity: 0, x: -80 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.8,
                      ease: [0.22, 1, 0.36, 1],
                      delay: 0.1,
                    }}
                    className="w-full max-w-md"
                  >
                    <TimelineCard step={step} index={index} />
                  </motion.div>
                )}
              </div>


              {/* CENTRAL TIMELINE NODE */}
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative z-10 flex justify-center items-center"
              >
                <div className="relative w-10 h-10 rounded-full bg-white border-2 border-[#102A55] flex items-center justify-center shadow-[0_4px_20px_rgba(16,42,85,0.12)] group/node hover:border-red-500 hover:shadow-[0_0_25px_rgba(239,68,68,0.3)] transition-all duration-500">
                  <span className="text-xs font-bold text-[#102A55]">
                    {step.num}
                  </span>

                  <span className="absolute inset-[-5px] rounded-full border border-red-500/30 animate-pulse" />

                  <span className="absolute w-2.5 h-2.5 bg-red-500 rounded-full -top-1 -right-1 border-2 border-white" />
                </div>
              </motion.div>


              {/* RIGHT CONTENT */}
              <div className="hidden md:flex pl-12">
                {!isLeft && (
                  <motion.div
                    initial={{ opacity: 0, x: 80 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.8,
                      ease: [0.22, 1, 0.36, 1],
                      delay: 0.1,
                    }}
                    className="w-full max-w-md"
                  >
                    <TimelineCard step={step} index={index} />
                  </motion.div>
                )}
              </div>


              {/* MOBILE CONTENT */}
              <motion.div
                initial={{
                  opacity: 0,
                  x: isLeft ? -45 : 45,
                }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.7,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="md:hidden pl-4"
              >
                <TimelineCard step={step} index={index} />
              </motion.div>

            </div>
          );
        })}

      </div>
    </div>

  </div>
</section>

      {/* ─── 6. WHO CAN BECOME A PARTNER? ─── */}
    
<section className="py-14 sm:py-18 bg-[#F0F5FC] border-y border-[#102A55]/10">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="relative bg-white rounded-2xl border border-[#102A55]/10 p-6 sm:p-10 shadow-sm overflow-hidden">

      {/* Subtle decorative accent */}
      <div className="absolute top-0 left-0 w-1 h-full bg-[#102A55]" />
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#F0F5FC] blur-2xl pointer-events-none" />

      <div className="relative grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">

        {/* Left Content */}
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-[2px] bg-red-600" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-600">
              Partner Profile
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-semibold uppercase tracking-[0.04em] leading-tight text-[#102A55]">
            WHO CAN BECOME A <span className="text-red-600">PARTNER?</span>
          </h2>

          <p className="text-xs sm:text-sm text-neutral-600 leading-7 max-w-sm">
            We welcome enquiries from motivated individuals and business
            owners who share a commitment to customer-first retail.
          </p>

          <div className="pt-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-600" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
              Become a part of Wearaah
            </span>
          </div>
        </div>

        {/* Right Partner Points */}
        <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {IDEAL_PARTNERS.map((item, index) => (
            <div
              key={item}
              className="group flex items-start gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-neutral-200/80 hover:border-[#102A55]/30 hover:bg-[#F0F5FC] hover:shadow-sm transition-all duration-300"
            >
              <div className="w-8 h-8 shrink-0 rounded-lg bg-[#102A55]/[0.07] flex items-center justify-center group-hover:bg-[#102A55] transition-colors duration-300">
                <FiCheckCircle
                  className="text-[#102A55] group-hover:text-white transition-colors duration-300"
                  size={17}
                />
              </div>

              <div className="space-y-1">
                <span className="block text-[10px] font-bold tracking-widest text-red-600">
                  0{index + 1}
                </span>
                <span className="text-xs sm:text-sm font-medium text-neutral-800 leading-relaxed">
                  {item}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  </div>
</section>


      {/* ─── 7. FRANCHISE ENQUIRY CTA ─── */}
      <section className="relative isolate overflow-hidden py-14 sm:py-20 bg-[#102A55] text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/assets/wearaah-denim-details.png')" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#102A55]/95 via-[#102A55]/80 to-[#D62828]/65"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-5 text-left">
            <h2 className="text-2xl sm:text-4xl font-semibold uppercase tracking-[0.06em] text-white">
              LET&apos;S BUILD SOMETHING GREAT TOGETHER.
            </h2>
            <p className="max-w-xl text-sm sm:text-base text-blue-100/90 leading-relaxed">
              Interested in bringing Wearaah to your city? Tell us a little about
              yourself and our team will connect with you.
            </p>
            <button
              type="button"
              onClick={() => scrollToSection("franchise-enquiry-form")}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold uppercase tracking-[0.14em] shadow-lg transition-all cursor-pointer"
            >
              <span>APPLY FOR FRANCHISE</span>
              <FiArrowDown size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* ─── 8. FRANCHISE ENQUIRY FORM ─── */}
      <section
        id="franchise-enquiry-form"
        className="py-14 sm:py-20 bg-[#F0F5FC]"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 sm:p-10">
            <div className="border-b border-neutral-200 pb-5 mb-7 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-red-600">
                  Official Application
                </span>
                <h2 className="text-xl sm:text-2xl font-semibold uppercase tracking-wide text-[#102A55] mt-1">
                  Franchise Enquiry Form
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500">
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
     


<section className="py-14 sm:py-20 bg-[#F7F9FC]">
  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

    <div className="grid grid-cols-1 md:grid-cols-10 gap-8 md:gap-12">

      {/* Left Side - 30% */}
      <div className="md:col-span-3 md:sticky md:top-24 md:self-start">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-8 h-[2px] bg-red-600" />
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-600">
            Need Help?
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-semibold uppercase tracking-[0.04em] leading-tight text-[#102A55]">
          Frequently Asked Questions
        </h2>

        <p className="text-xs sm:text-sm text-neutral-500 mt-4 leading-7">
          Everything you need to know about becoming a Wearaah franchise
          partner. Explore our frequently asked questions to learn more.
        </p>

        <div className="mt-6 pt-5 border-t border-[#102A55]/10">
          <p className="text-xs font-semibold text-[#102A55]">
            Still have questions?
          </p>
          <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
            Our team is happy to help you.
          </p>
        </div>
      </div>

      {/* Right Side - 70% */}
      <div className="md:col-span-7 space-y-3">
        {FRANCHISE_FAQS.map((faq, idx) => (
          <div
            key={faq.q}
            className="group bg-white rounded-xl border border-neutral-200 hover:border-[#102A55]/30 hover:shadow-md hover:shadow-[#102A55]/5 overflow-hidden transition-all duration-300"
          >
            <div className="px-4 sm:px-6 py-5 flex items-center gap-4 cursor-pointer">
              <span className="text-xs font-bold tracking-wider text-neutral-400 group-hover:text-red-600 transition-colors">
                {String(idx + 1).padStart(2, "0")}
              </span>

              <span className="flex-1 text-sm sm:text-base font-semibold text-neutral-800 group-hover:text-[#102A55] transition-colors">
                {faq.q}
              </span>

              <span className="w-8 h-8 rounded-full bg-[#F0F5FC] text-[#102A55] flex items-center justify-center shrink-0 group-hover:bg-[#102A55] group-hover:text-white transition-all duration-300">
                <FiChevronDown
                  size={17}
                  className="transition-transform duration-300 group-hover:rotate-180"
                />
              </span>
            </div>

            {/* Answer on Hover */}
            <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-in-out">
              <div className="overflow-hidden">
                <div className="pl-11 sm:pl-14 pr-5 sm:pr-8 pb-5">
                  <div className="border-l-2 border-red-500/50 pl-4">
                    <p className="text-xs sm:text-sm text-neutral-600 leading-7">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  </div>
</section>




      {/* ─── 10. FINAL CTA ─── */}
      <section className="py-14 sm:py-18 bg-[#102A55] text-white text-center border-t border-white/15">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <h2 className="text-2xl sm:text-4xl font-semibold uppercase tracking-[0.06em] text-white">
            YOUR CITY. YOUR BUSINESS. THE WEARAAH EXPERIENCE.
          </h2>
          <div>
            <button
              type="button"
              onClick={() => scrollToSection("franchise-enquiry-form")}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold uppercase tracking-[0.14em] shadow-lg transition-all cursor-pointer"
            >
              <span>START YOUR FRANCHISE ENQUIRY</span>
              <FiArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
