import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FiTruck,
  FiGift,
  FiHeart,
  FiRotateCw,
  FiMenu,
  FiSearch,
  FiX,
  FiChevronRight,
} from "react-icons/fi";
import { LuLogIn, LuUser } from "react-icons/lu";
import { X } from "lucide-react";
import CartTrigger from "./CartTrigger";
import LoginModal from "./Login";
import NavbarMenuBannerMedia from "./NavbarMenuBannerMedia";
import { useAuth } from "../service/AuthContext";
import { MdKeyboardArrowDown } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "../../features/Category/categorySlice";
import { fatchSubCategory } from "../../features/subCategory/subCategorySlice";
import { fatchBrands } from "../../features/Brands/brandSlice";
import api, { getApiOrigin } from "../service/axios";
import { selectWishlistItems } from "../../features/Wishlist/wishlistSlice";
import { getAllReduxProducts } from "../../utils/normalizeProduct";
import { isCategoryMatch } from "../../pages/MensPage";

const MENU_LINKS = [
  { to: "/", label: "HOME", id: "home" },
  { to: "/mens", label: "MENS", id: "mens" },
  { to: "/new-arrivals", label: "NEW ARRIVALS", id: "new-arrivals" },
  { to: "/combos", label: "COMBOS", id: "combos" },
  { to: "/sale", label: "SALE", id: "sale" },
];

function MagneticNavLink({
  to,
  label,
  isSale,
  isMenuOpen,
  isActive,
  onClick,
  prefersReducedMotion,
}) {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 20 });
  const sy = useSpring(my, { stiffness: 260, damping: 20 });

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
    mx.set(dx);
    my.set(dy);
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={prefersReducedMotion ? undefined : { x: sx, y: sy }}
    >
      <Link
        to={to}
        onClick={onClick}
        className={`group py-1 transition-colors duration-200 flex items-center gap-1 relative font-semibold cursor-pointer select-none ${
          isSale
            ? "text-red-300 hover:text-white"
            : "text-white hover:text-blue-100"
        }`}
      >
        <span>{label}</span>
        {isActive && (
          <motion.span
            layoutId="wearaah-active-nav"
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className={`absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full ${
              isSale ? "bg-[#D62828]" : "bg-white"
            }`}
          />
        )}
        <span
          className={`absolute -bottom-0.5 left-0 right-0 h-[2px] transition-transform duration-250 ease-out origin-left group-hover:scale-x-100 ${
            isMenuOpen && !isActive ? "scale-x-100" : "scale-x-0"
          } ${isSale ? "bg-[#D62828]" : "bg-white/85"}`}
        />
      </Link>
    </motion.div>
  );
}

const MEGA_MENU_FALLBACK_SLIDES = {
  mens: ["/images/15.jpg", "/images/2.jpg", "/images/3.jpg"],
  newArrivals: ["/images/1.jpg", "/images/4.jpg", "/images/5.jpg"],
  sale: ["/images/12.webp", "/images/10.webp", "/images/11.webp"],
};

function MegaMenuPromoSlider({
  to,
  images,
  alt,
  fallbackImage,
  isOpen,
  onClick,
}) {
  const [slideIdx, setSlideIdx] = useState(0);

  const slides = useMemo(() => {
    const valid = (Array.isArray(images) ? images : []).filter(Boolean);
    const merged = [...valid];
    for (const fb of fallbackImage) {
      if (merged.length >= 3) break;
      if (!merged.includes(fb)) merged.push(fb);
    }
    return merged.slice(0, 3);
  }, [images, fallbackImage]);

  useEffect(() => {
    if (!isOpen || slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [isOpen, slides.length]);

  useEffect(() => {
    if (slideIdx >= slides.length) setSlideIdx(0);
  }, [slideIdx, slides.length]);

  return (
    <Link
      to={to}
      onClick={onClick}
      className="relative w-64 sm:w-72 shrink-0 aspect-[3/4] overflow-hidden bg-neutral-100 shadow-sm block group"
    >
      {slides.map((src, idx) => {
        const isVideo =
          /\.(mp4|mov|webm|m4v|ogv|ogg)(\?|#|$)/i.test(src) ||
          src.startsWith("data:video/");
        const mediaClass = `absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ease-out group-hover:scale-105 ${
          idx === slideIdx ? "opacity-100 z-10" : "opacity-0 z-0"
        }`;

        return isVideo ? (
          <video
            key={`${src}-${idx}`}
            src={src}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className={mediaClass}
          />
        ) : (
          <img
            key={`${src}-${idx}`}
            src={src}
            alt={alt}
            className={mediaClass}
            onError={(e) => {
              const fb = fallbackImage[0] || "/images/15.jpg";
              if (!e.currentTarget.src.endsWith(fb)) {
                e.currentTarget.src = fb;
              }
            }}
          />
        );
      })}

      {slides.length > 1 && (
        <div
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-[2px]"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlideIdx(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === slideIdx ? "w-5 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      )}
    </Link>
  );
}

const EMPTY_OBJECT = {};

export default function Header() {
  const BASE_URL = import.meta.env.VITE_BASE_URL || "";
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.category);
  const { subcategories } = useSelector((state) => state.subCategory);
  const { brands } = useSelector((state) => state.brands);
  const wishlistItems = useSelector(selectWishlistItems);
  const heroBanners = useSelector(
    (state) => state.banner?.banners?.["homepage-top"]
  );
  const hasHeroBanner =
    Array.isArray(heroBanners) &&
    heroBanners.some((s) => {
      const img = String(s?.images || s?.image || "").trim();
      return img && !/your-domain\.com/i.test(img);
    });
  const prefersReducedMotion = useReducedMotion();

  const { loginOpen, setLoginOpen, user } = useAuth();
  const [showAllMenu, setShowAllMenu] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileExpandedSection, setMobileExpandedSection] = useState(null);
  const [allCategory, setAllCategory] = useState([]);

  const lastScrollYRef = useRef(0);
  const isVisibleRef = useRef(true);
  const isStickyRef = useRef(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isSticky, setIsSticky] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [profileAvatar, setProfileAvatar] = useState(
    () => localStorage.getItem("wearaah_profile_avatar") || ""
  );

  useEffect(() => {
    const handleAvatarUpdate = (e) => {
      setProfileAvatar(e.detail || localStorage.getItem("wearaah_profile_avatar") || "");
    };
    window.addEventListener("profile-avatar-updated", handleAvatarUpdate);
    return () => window.removeEventListener("profile-avatar-updated", handleAvatarUpdate);
  }, []);
  const [suggestions, setSuggestions] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [desktopSearchOpen, setDesktopSearchOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  // Active mega menu hover & click dismissal states
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [suppressedMenu, setSuppressedMenu] = useState(null);
  const [navbarBanners, setNavbarBanners] = useState({
    mens: [],
    newArrivals: [],
    sale: [],
  });
  const [announcements, setAnnouncements] = useState([]);
  const [showAnnouncementBar, setShowAnnouncementBar] = useState(false);
  const lastAnnouncementFetchRef = useRef(0);
  const [navbarMenuBanners, setNavbarMenuBanners] = useState({
    mens: null,
    new_arrivals: null,
    sale: null,
    combos: null,
  });

  useEffect(() => {
    let cancelled = false;
    const resolveBannerUrl = (raw) => {
      if (!raw || typeof raw !== "string") return "";
      const trimmed = raw.trim();
      if (!trimmed) return "";
      if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) return trimmed;
      const origin = getApiOrigin();
      return `${origin}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
    };

    const normalizeMenuSlot = (rawKey) => {
      const normalized = String(rawKey || "")
        .trim()
        .toLowerCase()
        .replace(/-/g, "_");
      if (normalized === "mens" || normalized === "men" || normalized === "navbar_mens") {
        return "mens";
      }
      if (
        normalized === "new_arrivals" ||
        normalized === "newarrivals" ||
        normalized === "navbar_new_arrivals"
      ) {
        return "new_arrivals";
      }
      if (normalized === "sale" || normalized === "navbar_sale") {
        return "sale";
      }
      if (normalized === "combos" || normalized === "combo" || normalized === "navbar_combos") {
        return "combos";
      }
      return null;
    };

    const fetchAnnouncements = async (force = false) => {
      const now = Date.now();
      if (!force && now - lastAnnouncementFetchRef.current < 15000) {
        return;
      }
      lastAnnouncementFetchRef.current = now;

      try {
        const { data } = await api.get("/announcement-bar");
        if (cancelled) return;

        if (data?.success === false || data?.isVisible === false) {
          setShowAnnouncementBar(false);
          setAnnouncements([]);
          return;
        }

        const rawMessages = Array.isArray(data?.messages) ? data.messages : [];
        const activeMessages = rawMessages
          .filter(
            (item) =>
              item &&
              item.isActive !== false &&
              String(item.text || "").trim().length > 0
          )
          .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
          .map((item, idx) => ({
            id: String(item._id || item.id || idx),
            text: String(item.text).trim(),
            link: String(item.link || item.to || "").trim(),
          }));

        if (activeMessages.length === 0) {
          setShowAnnouncementBar(false);
          setAnnouncements([]);
          return;
        }

        setAnnouncements(activeMessages);
        setShowAnnouncementBar(true);
      } catch {
        if (!cancelled) {
          setShowAnnouncementBar(false);
          setAnnouncements([]);
        }
      }
    };

    fetchAnnouncements(true);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        fetchAnnouncements(false);
      }
    };
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    api
      .get("/navbar-menu-banners")
      .then(({ data }) => {
        if (cancelled) return;
        const list = Array.isArray(data?.banners)
          ? data.banners
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data)
              ? data
              : [];
        const next = {
          mens: null,
          new_arrivals: null,
          sale: null,
          combos: null,
        };
        for (const item of list) {
          if (!item || item.isActive === false) continue;
          const slot = normalizeMenuSlot(
            item.menuType ||
              item.menuKey ||
              item.slot ||
              item.menu ||
              item.position ||
              item.key ||
              item.section
          );
          if (!slot || next[slot]) continue;

          const rawMedia =
            item.mediaUrl ||
            item.url ||
            item.videoUrl ||
            item.imageUrl ||
            item.image ||
            item.video ||
            (Array.isArray(item.images) ? item.images[0] : "");
          const mediaUrl = resolveBannerUrl(rawMedia);
          if (!mediaUrl) continue;

          const rawType = String(item.mediaType || "").trim().toLowerCase();
          const isVideo =
            rawType === "video" ||
            (rawType !== "image" &&
              (/\.(mp4|mov|webm|m4v|ogv|ogg)(\?|#|$)/i.test(mediaUrl) ||
                mediaUrl.startsWith("data:video/")));

          next[slot] = {
            mediaType: isVideo ? "video" : "image",
            mediaUrl,
            title: String(item.title || "").trim(),
            link: String(item.link || item.ctaLink || "").trim(),
          };
        }
        setNavbarMenuBanners(next);
      })
      .catch(() => {
        // Gracefully preserve existing dropdown design if fetch fails
      });

    api
      .get("/banner/active", {
        params: { position: "navbar-mens,navbar-new-arrivals,navbar-sale" },
      })
      .then(({ data }) => {
        if (cancelled) return;
        const list = Array.isArray(data?.banners) ? data.banners : [];
        const next = { mens: [], newArrivals: [], sale: [] };
        for (const item of list) {
          const imgs = Array.isArray(item.images) ? item.images : [item.images];
          for (const rawImg of imgs) {
            const url = resolveBannerUrl(rawImg);
            if (!url) continue;
            if (item.position === "navbar-mens" && !next.mens.includes(url)) {
              next.mens.push(url);
            }
            if (
              item.position === "navbar-new-arrivals" &&
              !next.newArrivals.includes(url)
            ) {
              next.newArrivals.push(url);
            }
            if (item.position === "navbar-sale" && !next.sale.includes(url)) {
              next.sale.push(url);
            }
          }
        }
        setNavbarBanners(next);
      })
      .catch(() => {
        // Keep default fallback mega menu images if banner fetch fails
      });

    return () => {
      cancelled = true;
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, []);

  // Automatically dismiss any active mega-menu when location changes
  useEffect(() => {
    setHoveredMenu(null);
    setSuppressedMenu(null);
  }, [location.pathname, location.search]);

  const reduxProductsState = useSelector((state) => state.products?.products ?? EMPTY_OBJECT);

  const allLiveProducts = useMemo(
    () => getAllReduxProducts(reduxProductsState),
    [reduxProductsState]
  );

  const hasMensCategory = (catId) =>
    allLiveProducts.some((p) => isCategoryMatch(p, catId));

  const hasNewArrivalCategory = (catId) =>
    allLiveProducts.some((p) => p.isNewArrival && isCategoryMatch(p, catId));

  // Dedicated Sale mega menu categories (dynamically hides categories with zero discounted products)
  const saleCategoriesWithProducts = useMemo(() => {
    const allProducts = allLiveProducts;
    const discounted = allProducts.filter((p) => {
      const orig = Number(p.originalPrice || p.mrp || 0);
      const curr = Number(p.price || p.sellingPrice || 0);
      const disc =
        orig > curr && curr > 0
          ? Math.round(((orig - curr) / orig) * 100)
          : Number(p.discountPercent || 0);
      return disc > 0 && orig > curr;
    });

    const categories = [
      { id: "all", label: "View All Sale", to: "/sale", isPrimary: true },
      { id: "t-shirts", label: "Sale on T-Shirts", to: "/sale?category=t-shirts" },
      { id: "shirts", label: "Sale on Shirts", to: "/sale?category=shirts" },
      { id: "jeans", label: "Sale on Jeans", to: "/sale?category=jeans" },
      { id: "trousers", label: "Sale on Trousers", to: "/sale?category=trousers" },
      { id: "joggers", label: "Sale on Track Pants & Joggers", to: "/sale?category=joggers" },
      { id: "hoodies-sweatshirts", label: "Sale on Hoodies & Sweatshirts", to: "/sale?category=hoodies-sweatshirts" },
      { id: "jackets", label: "Sale on Jackets", to: "/sale?category=jackets" },
    ];

    if (allProducts.length === 0) {
      return categories.filter((cat) => cat.id === "all");
    }

    return categories.filter((cat) => {
      if (cat.id === "all") return discounted.length > 0;
      return discounted.some((p) => isCategoryMatch(p, cat.id));
    });
  }, [reduxProductsState]);

  const handleMouseEnter = (id) => {
    if (suppressedMenu !== id) {
      setHoveredMenu(id);
    }
  };

  const handleMouseLeave = (id) => {
    setHoveredMenu(null);
    if (suppressedMenu === id) {
      setSuppressedMenu(null);
    }
  };

  const handleMenuClick = (id) => {
    setHoveredMenu(null);
    setSuppressedMenu(id);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const handleSublinkClick = () => {
    setHoveredMenu(null);
    setSuppressedMenu(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const fetchSuggestions = useCallback(async (query) => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setSearchLoading(true);
    try {
      const res = await api.get(
        `/variant/autosuggest?q=${encodeURIComponent(query)}`
      );
      const rawSuggestions = res.data?.data || [];
      const forbiddenKeywords = ["innerwear", "footwear", "sleepwear", "shoes", "shoe", "boxer", "trunk", "brief", "sandal", "slipper"];
      const filtered = rawSuggestions.filter((item) => {
        const text = `${typeof item === "string" ? item : `${item.name || ""} ${item.title || ""} ${item.category || ""}`}`.toLowerCase();
        return !forbiddenKeywords.some((kw) => text.includes(kw));
      });
      setSuggestions(filtered);
      setShowSuggestions(true);
    } catch (err) {
      setSuggestions([]);
    } finally {
      setSearchLoading(false);
    }
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchSuggestions(value);
    }, 250);
  };

  const handleSearchSubmit = (queryToUse) => {
    const term = queryToUse || searchQuery;
    if (term.trim()) {
      navigate(`/productSearch?search=${encodeURIComponent(term.trim())}`);
      setShowSuggestions(false);
      setDesktopSearchOpen(false);
      setMobileSearchOpen(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    return () => clearTimeout(debounceRef.current);
  }, []);

  useEffect(() => {
    let ticking = false;

    const updateHeader = () => {
      const currentScrollY = window.scrollY;
      const lastScrollY = lastScrollYRef.current;
      const delta = currentScrollY - lastScrollY;

      let nextSticky = isStickyRef.current;
      let nextVisible = isVisibleRef.current;

      if (currentScrollY <= 80) {
        nextSticky = false;
        nextVisible = true;
      } else {
        nextSticky = true;
        if (delta > 8 && currentScrollY > 180) {
          nextVisible = false;
        } else if (delta < -6) {
          nextVisible = true;
        }
      }

      if (nextSticky !== isStickyRef.current) {
        isStickyRef.current = nextSticky;
        setIsSticky(nextSticky);
      }
      if (nextVisible !== isVisibleRef.current) {
        isVisibleRef.current = nextVisible;
        setIsVisible(nextVisible);
      }

      lastScrollYRef.current = currentScrollY;
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleImageError = useCallback((e) => {
    if (e.currentTarget.src.includes("placeholder.png")) return;
    e.currentTarget.src = "/images/placeholder.png";
  }, []);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fatchSubCategory());
    dispatch(fatchBrands());
  }, [dispatch]);

  useEffect(() => {
    if (categories?.categories) {
      setAllCategory(categories.categories);
    }
  }, [categories]);

  useEffect(() => {
    if (mobileDrawerOpen || showAllMenu) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileDrawerOpen, showAllMenu]);

  return (
    <>
      {/* ─── 1. TOP ANNOUNCEMENT BAR ─── */}
      {showAnnouncementBar && announcements.length > 0 && (() => {
        const renderAnnouncementItem = (message, key, isDuplicate = false) => {
          const content = (
            <>
              <span className="text-[#102A55] font-black text-xs sm:text-sm">&gt;</span>
              <span className="text-white/95">{message.text}</span>
              <span className="text-[#102A55] font-black text-xs sm:text-sm">&lt;</span>
            </>
          );
          const itemClass =
            "flex shrink-0 items-center gap-2 whitespace-nowrap transition-opacity duration-200 hover:opacity-80";
          const link = message.link;

          if (!link) {
            return (
              <div key={key} className={itemClass}>
                {content}
              </div>
            );
          }

          if (/^https?:\/\//i.test(link)) {
            return (
              <a
                key={key}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={message.text}
                tabIndex={isDuplicate ? -1 : undefined}
                className={`${itemClass} cursor-pointer`}
              >
                {content}
              </a>
            );
          }

          const internalTo = link.startsWith("/") ? link : `/${link}`;
          return (
            <Link
              key={key}
              to={internalTo}
              aria-label={message.text}
              tabIndex={isDuplicate ? -1 : undefined}
              className={`${itemClass} cursor-pointer`}
            >
              {content}
            </Link>
          );
        };

        if (prefersReducedMotion) {
          return (
            <div className="bg-black text-white text-[11px] sm:text-[12px] font-medium tracking-[0.16em] uppercase py-2.5 relative z-40 overflow-hidden">
              <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-2 px-4">
                {announcements.map((message, idx) =>
                  renderAnnouncementItem(message, message.id || idx, false)
                )}
              </div>
            </div>
          );
        }

        const isSingle = announcements.length === 1;
        const groupItems = isSingle
          ? announcements
          : [...announcements, ...announcements];

        return (
          <div className="bg-black text-white text-[11px] sm:text-[12px] font-medium tracking-[0.16em] uppercase py-2.5 relative z-40 overflow-hidden">
            <div className="animate-ticker will-change-transform">
              {[0, 1].map((copyIdx) => (
                <div
                  key={copyIdx}
                  aria-hidden={copyIdx === 1}
                  className={
                    isSingle
                      ? "flex min-w-[100vw] shrink-0 items-center justify-center px-6"
                      : "flex shrink-0 items-center gap-10 sm:gap-14 pr-10 sm:pr-14"
                  }
                >
                  {groupItems.map((message, msgIdx) =>
                    renderAnnouncementItem(
                      message,
                      `${copyIdx}-${message.id || msgIdx}-${msgIdx}`,
                      copyIdx === 1
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* ─── 2. MAIN HEADER ─── */}
      {(() => {
        return (
      <header
        className={`sticky top-0 left-0 right-0 w-full z-40 transition-all duration-300 ease-out will-change-transform ${
          hoveredMenu
            ? "header-transparent-open border-b border-white/15"
            : "header-transparent border-b border-white/25"
        } ${
          isSticky ? "shadow-xs" : ""
        } ${isVisible || hoveredMenu || desktopSearchOpen || mobileDrawerOpen ? "translate-y-0" : "-translate-y-full"}`}
      >
        <div className="w-full px-3 sm:px-8 lg:px-12 xl:px-16 relative flex items-center justify-between h-16 sm:h-20">
          
          {/* Left: Mobile Menu & Desktop Navigation (Positioned to the side) */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-1.5 sm:p-2 text-neutral-900 hover:text-[#102A55] focus:outline-none"
              aria-label="Open navigation menu"
            >
              <FiMenu size={22} strokeWidth={1.5} />
            </button>

            <nav className="hidden lg:flex items-center space-x-5 xl:space-x-7 text-[12px] xl:text-[13px] tracking-[0.14em] font-semibold uppercase text-neutral-900">
              {MENU_LINKS.map(({ to, label, id }) => {
                const isMens = id === "mens";
                const isNewArrival = id === "new-arrivals";
                const isCombos = id === "combos";
                const isSale = id === "sale";
                const isMenuOpen = hoveredMenu === id;
                const isActive =
                  to === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(to);
                return (
                  <div
                    key={label}
                    className="relative py-6"
                    onMouseEnter={() => handleMouseEnter(id)}
                    onMouseLeave={() => handleMouseLeave(id)}
                  >
                    <MagneticNavLink
                      to={to}
                      label={label}
                      isSale={isSale}
                      isMenuOpen={isMenuOpen}
                      isActive={isActive}
                      onClick={() => handleMenuClick(id)}
                      prefersReducedMotion={prefersReducedMotion}
                    />

                    {/* Mega Menu: MENS (Fade + Slide + Subtle Scale + Staggered Columns) */}
                    {isMens && (
                      <div
                        className={`fixed top-[64px] sm:top-[80px] left-0 right-0 w-full mega-menu-glass shadow-xl transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top z-50 ${
                          isMenuOpen
                            ? "opacity-100 translate-y-0 scale-100 visible pointer-events-auto"
                            : "opacity-0 -translate-y-2 scale-[0.985] invisible pointer-events-none"
                        }`}
                        onMouseEnter={() => handleMouseEnter(id)}
                        onMouseLeave={() => handleMouseLeave(id)}
                      >
                        <div className="w-full max-w-[1440px] mx-auto px-8 sm:px-12 lg:px-16 py-8 flex items-start gap-12 lg:gap-16">
                          {/* Left Heading */}
                          <div className="w-36 sm:w-44 shrink-0 pt-1">
                            <h3 className="text-sm uppercase tracking-[0.16em] font-semibold text-neutral-900">
                              CLOTHING
                            </h3>
                          </div>

                          {/* 4 Columns of Categories */}
                          <div className="flex-1 grid grid-cols-4 gap-x-10 lg:gap-x-14 pt-1">
                            {/* Column 1 */}
                            <div className="space-y-5">
                              <Link
                                to="/mens"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-semibold transition-colors"
                              >
                                All Products
                              </Link>
                              <Link
                                to="/mens?category=t-shirts"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                T-Shirts
                              </Link>
                              <Link
                                to="/mens?category=shirts"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                Shirts
                              </Link>
                            </div>

                            {/* Column 2 */}
                            <div className="space-y-5">
                              {hasMensCategory("jeans") && (
                                <Link
                                  to="/mens?category=jeans"
                                  onClick={handleSublinkClick}
                                  className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                                >
                                  Jeans
                                </Link>
                              )}
                              <Link
                                to="/mens?category=trousers"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                Trousers
                              </Link>
                              <Link
                                to="/mens?category=joggers"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                Track Pants &amp; Joggers
                              </Link>
                            </div>

                            {/* Column 3 */}
                            <div className="space-y-5">
                              <Link
                                to="/mens?category=hoodies-sweatshirts"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                Hoodies &amp; Sweatshirts
                              </Link>
                              <Link
                                to="/mens?category=jackets"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                Jackets
                              </Link>
                              <Link
                                to="/mens?category=sweaters"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                Sweaters
                              </Link>
                            </div>

                            {/* Column 4 */}
                            <div className="space-y-5">
                              <Link
                                to="/mens?category=shorts"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                Shorts
                              </Link>
                              <Link
                                to="/mens?category=cargo"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                Cargo
                              </Link>
                            </div>
                          </div>

                          {/* Right Model Photo Slider / Dynamic Admin Banner Media */}
                          <NavbarMenuBannerMedia
                            banner={navbarMenuBanners.mens}
                            defaultTo="/mens"
                            alt="Men's Fashion"
                            onClick={handleSublinkClick}
                            fallback={
                              <MegaMenuPromoSlider
                                to="/mens"
                                images={navbarBanners.mens}
                                alt="Men's Fashion"
                                fallbackImage={MEGA_MENU_FALLBACK_SLIDES.mens}
                                isOpen={isMenuOpen}
                                onClick={handleSublinkClick}
                              />
                            }
                          />
                        </div>
                      </div>
                    )}

                    {/* Mega Menu: NEW ARRIVALS (Fade + Slide + Subtle Scale) */}
                    {isNewArrival && (
                      <div
                        className={`fixed top-[64px] sm:top-[80px] left-0 right-0 w-full mega-menu-glass shadow-xl transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top z-50 ${
                          isMenuOpen
                            ? "opacity-100 translate-y-0 scale-100 visible pointer-events-auto"
                            : "opacity-0 -translate-y-2 scale-[0.985] invisible pointer-events-none"
                        }`}
                        onMouseEnter={() => handleMouseEnter(id)}
                        onMouseLeave={() => handleMouseLeave(id)}
                      >
                        <div className="w-full max-w-[1440px] mx-auto px-8 sm:px-12 lg:px-16 py-8 flex items-start gap-12 lg:gap-16">
                          {/* Left Heading */}
                          <div className="w-36 sm:w-44 shrink-0 pt-1">
                            <h3 className="text-sm uppercase tracking-[0.16em] font-semibold text-neutral-900">
                              NEW ARRIVALS
                            </h3>
                          </div>

                          {/* 4 Columns of Categories */}
                          <div className="flex-1 grid grid-cols-4 gap-x-10 lg:gap-x-14 pt-1">
                            {/* Column 1 */}
                            <div className="space-y-5">
                              <Link
                                to="/new-arrivals"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-semibold transition-colors"
                              >
                                View All New Arrivals
                              </Link>
                              <Link
                                to="/new-arrivals?category=t-shirts"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                New In T-Shirts
                              </Link>
                              <Link
                                to="/new-arrivals?category=shirts"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                New In Shirts
                              </Link>
                            </div>

                            {/* Column 2 */}
                            <div className="space-y-5">
                              {hasNewArrivalCategory("jeans") && (
                                <Link
                                  to="/new-arrivals?category=jeans"
                                  onClick={handleSublinkClick}
                                  className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                                >
                                  New In Jeans
                                </Link>
                              )}
                              <Link
                                to="/new-arrivals?category=trousers"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                New In Trousers
                              </Link>
                              <Link
                                to="/new-arrivals?category=joggers"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                New In Track Pants &amp; Joggers
                              </Link>
                            </div>

                            {/* Column 3 */}
                            <div className="space-y-5">
                              <Link
                                to="/new-arrivals?category=hoodies-sweatshirts"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                New In Hoodies &amp; Sweatshirts
                              </Link>
                              <Link
                                to="/new-arrivals?category=jackets"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                New In Jackets
                              </Link>
                              <Link
                                to="/new-arrivals?category=sweaters"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                New In Sweaters
                              </Link>
                            </div>

                            {/* Column 4 */}
                            <div className="space-y-5">
                              <Link
                                to="/new-arrivals?category=shorts"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                New In Shorts
                              </Link>
                              <Link
                                to="/new-arrivals?category=cargo"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                New In Cargo
                              </Link>
                            </div>
                          </div>

                          {/* Right Model Photo Slider */}
                          {/* Right New Arrivals Promo Slider / Dynamic Admin Banner Media */}
                          <NavbarMenuBannerMedia
                            banner={navbarMenuBanners.new_arrivals}
                            defaultTo="/new-arrivals"
                            alt="New Arrivals Collection"
                            onClick={handleSublinkClick}
                            fallback={
                              <MegaMenuPromoSlider
                                to="/new-arrivals"
                                images={navbarBanners.newArrivals}
                                alt="New Arrivals Collection"
                                fallbackImage={MEGA_MENU_FALLBACK_SLIDES.newArrivals}
                                isOpen={isMenuOpen}
                                onClick={handleSublinkClick}
                              />
                            }
                          />
                        </div>
                      </div>
                    )}

                    {/* Mega Menu: COMBOS */}
                    {isCombos && (
                      <div
                        className={`fixed top-[64px] sm:top-[80px] left-0 right-0 w-full mega-menu-glass shadow-xl transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top z-50 ${
                          isMenuOpen
                            ? "opacity-100 translate-y-0 scale-100 visible pointer-events-auto"
                            : "opacity-0 -translate-y-2 scale-[0.985] invisible pointer-events-none"
                        }`}
                        onMouseEnter={() => handleMouseEnter(id)}
                        onMouseLeave={() => handleMouseLeave(id)}
                      >
                        <div className="w-full max-w-[1440px] mx-auto px-8 sm:px-12 lg:px-16 py-8 flex items-start gap-12 lg:gap-16">
                          {/* Left Heading */}
                          <div className="w-36 sm:w-44 shrink-0 pt-1">
                            <h3 className="text-sm uppercase tracking-[0.16em] font-semibold text-neutral-900">
                              COMBOS
                            </h3>
                          </div>

                          {/* Combo Navigation Links */}
                          <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-x-10 lg:gap-x-14 pt-1">
                            <div className="space-y-5">
                              <Link
                                to="/combos"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-semibold transition-colors"
                              >
                                View All Combos
                              </Link>
                              <Link
                                to="/shop-the-look"
                                onClick={handleSublinkClick}
                                className="block text-[13px] sm:text-sm text-neutral-800 hover:text-[#102A55] font-normal transition-colors"
                              >
                                Shop The Look
                              </Link>
                            </div>
                          </div>

                          {/* Right Combos Dynamic Admin Banner Media */}
                          <NavbarMenuBannerMedia
                            banner={navbarMenuBanners.combos}
                            defaultTo="/combos"
                            alt="Curated Combos"
                            onClick={handleSublinkClick}
                          />
                        </div>
                      </div>
                    )}

                    {/* Mega Menu: SALE (Completely Separate, Independent Mega Menu for Sale) */}
                    {isSale && (
                      <div
                        className={`fixed top-[64px] sm:top-[80px] left-0 right-0 w-full mega-menu-glass shadow-xl transition-all duration-200 z-50 ${
                          isMenuOpen
                            ? "opacity-100 visible pointer-events-auto"
                            : "opacity-0 invisible pointer-events-none"
                        }`}
                        onMouseEnter={() => handleMouseEnter(id)}
                        onMouseLeave={() => handleMouseLeave(id)}
                      >
                        <div className="w-full max-w-[1440px] mx-auto px-8 sm:px-12 lg:px-16 py-8 flex items-start gap-12 lg:gap-16">
                          {/* Left Heading */}
                          <div className="w-36 sm:w-44 shrink-0 pt-1">
                            <h3 className="text-sm uppercase tracking-[0.16em] font-semibold text-neutral-900">
                              SALE
                            </h3>
                          </div>

                          {/* 4 Columns of Categories */}
                          <div className="flex-1 grid grid-cols-4 gap-x-10 lg:gap-x-14 pt-1">
                            {/* Column 1 */}
                            <div className="space-y-5">
                              {saleCategoriesWithProducts.some((c) => c.id === "all") && (
                                <Link
                                  to="/sale"
                                  onClick={handleSublinkClick}
                                  className="block text-[13px] sm:text-sm text-neutral-800 hover:text-red-600 font-semibold transition-colors"
                                >
                                  View All Sale
                                </Link>
                              )}
                              {saleCategoriesWithProducts.some((c) => c.id === "t-shirts") && (
                                <Link
                                  to="/sale?category=t-shirts"
                                  onClick={handleSublinkClick}
                                  className="block text-[13px] sm:text-sm text-neutral-800 hover:text-red-600 font-normal transition-colors"
                                >
                                  Sale on T-Shirts
                                </Link>
                              )}
                            </div>

                            {/* Column 2 */}
                            <div className="space-y-5">
                              {saleCategoriesWithProducts.some((c) => c.id === "shirts") && (
                                <Link
                                  to="/sale?category=shirts"
                                  onClick={handleSublinkClick}
                                  className="block text-[13px] sm:text-sm text-neutral-800 hover:text-red-600 font-normal transition-colors"
                                >
                                  Sale on Shirts
                                </Link>
                              )}
                              {saleCategoriesWithProducts.some((c) => c.id === "jeans") && (
                                <Link
                                  to="/sale?category=jeans"
                                  onClick={handleSublinkClick}
                                  className="block text-[13px] sm:text-sm text-neutral-800 hover:text-red-600 font-normal transition-colors"
                                >
                                  Sale on Jeans
                                </Link>
                              )}
                            </div>

                            {/* Column 3 */}
                            <div className="space-y-5">
                              {saleCategoriesWithProducts.some((c) => c.id === "trousers") && (
                                <Link
                                  to="/sale?category=trousers"
                                  onClick={handleSublinkClick}
                                  className="block text-[13px] sm:text-sm text-neutral-800 hover:text-red-600 font-normal transition-colors"
                                >
                                  Sale on Trousers
                                </Link>
                              )}
                              {saleCategoriesWithProducts.some((c) => c.id === "joggers") && (
                                <Link
                                  to="/sale?category=joggers"
                                  onClick={handleSublinkClick}
                                  className="block text-[13px] sm:text-sm text-neutral-800 hover:text-red-600 font-normal transition-colors"
                                >
                                  Sale on Track Pants &amp; Joggers
                                </Link>
                              )}
                            </div>

                            {/* Column 4 */}
                            <div className="space-y-5">
                              {saleCategoriesWithProducts.some((c) => c.id === "hoodies-sweatshirts") && (
                                <Link
                                  to="/sale?category=hoodies-sweatshirts"
                                  onClick={handleSublinkClick}
                                  className="block text-[13px] sm:text-sm text-neutral-800 hover:text-red-600 font-normal transition-colors"
                                >
                                  Sale on Hoodies &amp; Sweatshirts
                                </Link>
                              )}
                              {saleCategoriesWithProducts.some((c) => c.id === "jackets") && (
                                <Link
                                  to="/sale?category=jackets"
                                  onClick={handleSublinkClick}
                                  className="block text-[13px] sm:text-sm text-neutral-800 hover:text-red-600 font-normal transition-colors"
                                >
                                  Sale on Jackets
                                </Link>
                              )}
                            </div>
                          </div>

                          {/* Right Sale Promo Video / Dynamic Admin Banner Media */}
                          <NavbarMenuBannerMedia
                            banner={navbarMenuBanners.sale}
                            defaultTo="/sale"
                            alt="Sale Collection"
                            onClick={handleSublinkClick}
                            fallback={
                              <Link
                                to="/sale"
                                onClick={handleSublinkClick}
                                className="relative w-64 sm:w-72 shrink-0 aspect-[3/4] overflow-hidden bg-neutral-900 shadow-sm block group"
                              >
                                <video
                                  src="/video/jeans-video.mp4.mp4"
                                  poster={navbarBanners.sale[0] || "/images/12.webp"}
                                  autoPlay
                                  muted
                                  loop
                                  playsInline
                                  preload="metadata"
                                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                                />
                              </Link>
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Center: Brand Logo - WEARAAH (Precisely Centered like reference) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 flex items-center justify-center shrink-0 pointer-events-auto"
          >
            <Link to="/" className="py-1 flex items-center justify-center shrink-0 group" aria-label="Wearaah Home">
              <img
                src="/logo/wearaah-transparent.png"
                alt="Wearaah"
                className="h-7 min-[390px]:h-8 sm:h-14 md:h-[60px] w-auto max-w-none object-contain shrink-0 transition-transform duration-300 ease-out group-hover:scale-105"
                onError={(e) => {
                  e.currentTarget.src = "/logo/WEARAAH_Logo_4K_Transparent.png";
                }}
              />
            </Link>
          </motion.div>

          {/* Right: Minimalist Outline Utility Icons */}
          <div className="flex items-center justify-end space-x-0.5 min-[390px]:space-x-1.5 sm:space-x-6 text-neutral-900">
            {/* Search Toggle Icon */}
            <button
              onClick={() => setDesktopSearchOpen(!desktopSearchOpen)}
              className="p-1 sm:p-1.5 hover:text-[#102A55] transition-colors cursor-pointer"
              aria-label="Search"
            >
              <FiSearch size={20} strokeWidth={1.5} />
            </button>

            {/* Track Order Truck Icon (Matching Reference Screenshot) */}
            <Link
              to="/track-order"
              className="p-1 sm:p-1.5 hover:text-[#102A55] transition-colors relative hidden sm:block"
              aria-label="Track Order"
              title="Track Order"
            >
              <FiTruck size={20} strokeWidth={1.5} />
            </Link>

            {/* Wishlist Icon */}
            <Link
              to="/wishlist"
              className="group relative p-1 sm:p-1.5 hover:text-blue-200 transition-colors"
              aria-label="Wishlist"
            >
              <motion.span
                key={`heart-${wishlistItems?.length || 0}`}
                initial={false}
                animate={
                  (wishlistItems?.length || 0) > 0 && !prefersReducedMotion
                    ? { scale: [1, 1.24, 0.96, 1] }
                    : undefined
                }
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center justify-center"
              >
                <FiHeart
                  size={20}
                  strokeWidth={1.5}
                  className={`transition-all duration-250 ease-out group-hover:scale-110 ${
                    wishlistItems?.length > 0 ? "fill-current" : ""
                  }`}
                />
              </motion.span>
              {wishlistItems?.length > 0 && (
                <motion.span
                  key={`wbadge-${wishlistItems.length}`}
                  initial={prefersReducedMotion ? false : { scale: 0.75 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="absolute -top-1 -right-1 bg-[#102A55] text-white text-[10px] font-semibold rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center shadow-xs transition-transform duration-200 group-hover:scale-105"
                >
                  {wishlistItems.length > 99 ? "99+" : wishlistItems.length}
                </motion.span>
              )}
            </Link>

            {/* Shopping Cart Icon */}
            <CartTrigger
              onOpen={() =>
                navigate("/cart", {
                  state: { from: `${location.pathname}${location.search}` },
                })
              }
            />

            {/* User Profile Icon */}
            {user?.user ? (
              <Link
                to="/userprofile"
                className="p-1 sm:p-1.5 hover:text-[#102A55] transition-colors"
                aria-label="User profile"
              >
                {profileAvatar ? (
                  <img
                    src={profileAvatar}
                    alt="Profile"
                    className="w-6 h-6 rounded-full object-cover border border-white/70"
                  />
                ) : (
                  <LuUser size={20} strokeWidth={1.5} />
                )}
              </Link>
            ) : (
              <button
                onClick={() => setLoginOpen(true)}
                className="p-1 sm:p-1.5 hover:text-[#102A55] transition-colors cursor-pointer"
                aria-label="Sign In"
              >
                {profileAvatar ? (
                  <img
                    src={profileAvatar}
                    alt="Profile"
                    className="w-6 h-6 rounded-full object-cover border border-white/70"
                  />
                ) : (
                  <LuUser size={20} strokeWidth={1.5} />
                )}
              </button>
            )}
          </div>

        </div>

        {/* Desktop Search Bar Dropdown */}
          {desktopSearchOpen && (
            <div className="border-t border-neutral-100 py-3 bg-white" ref={searchRef}>
              <div className="max-w-2xl mx-auto px-4 relative">
                <div className="relative flex items-center">
                  <FiSearch className="absolute left-3.5 text-neutral-400" size={16} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSearchSubmit();
                    }}
                    placeholder="Search for Jeans, Shirts, Blazers, Trousers..."
                    className="w-full pl-10 pr-9 py-2 bg-neutral-50 text-xs sm:text-sm border border-neutral-200 outline-none focus:border-black font-normal transition-all"
                    autoFocus
                  />
                  <button
                    onClick={() => setDesktopSearchOpen(false)}
                    className="absolute right-3 text-neutral-400 hover:text-black"
                  >
                    <FiX size={16} />
                  </button>
                </div>
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-4 right-4 mt-1 bg-white border border-neutral-200 shadow-lg z-50 max-h-60 overflow-y-auto">
                    {suggestions.map((item, idx) => {
                      const label =
                        typeof item === "string"
                          ? item
                          : item?.name || item?.title || "";
                      if (!label) return null;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            setSearchQuery(label);
                            handleSearchSubmit(label);
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-neutral-50 text-xs text-neutral-800 transition-colors"
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile Search Bar Dropdown */}
          {mobileSearchOpen && (
            <div className="md:hidden py-2 border-t border-neutral-100">
              <div className="relative flex items-center">
                <FiSearch className="absolute left-3 text-neutral-400" size={16} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearchSubmit();
                  }}
                  placeholder="Search Jeans, Shirts, Blazers..."
                  className="w-full pl-9 pr-9 py-2 bg-neutral-100 text-xs outline-none"
                  autoFocus
                />
                <button
                  onClick={() => setMobileSearchOpen(false)}
                  className="absolute right-3 text-neutral-500"
                >
                  <FiX size={16} />
                </button>
              </div>
            </div>
          )}

      </header>
        );
      })()}

      {/* ─── 3. MOBILE SLIDE-OVER NAVIGATION DRAWER ─── */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-2xl z-50 flex flex-col">
            
            <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
              <Link to="/" onClick={() => setMobileDrawerOpen(false)} className="flex items-center">
                <img
                  src="/logo/WEARAAH_Logo_4K_Transparent.png"
                  alt="Wearaah"
                  className="h-8 w-auto object-contain shrink-0"
                  onError={(e) => {
                    e.currentTarget.src = "/logo/wearaah-transparent.png";
                  }}
                />
              </Link>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 text-neutral-500 hover:text-black rounded-full hover:bg-neutral-100"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-4 bg-neutral-50 border-b border-neutral-100 flex items-center justify-between">
              {user?.user ? (
                <Link
                  to="/userprofile"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 text-xs font-semibold text-neutral-800"
                >
                  <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-xs font-bold">
                    {user?.user?.name?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div className="truncate">
                    <p className="truncate font-semibold">{user?.user?.name || "My Account"}</p>
                    <span className="text-[10px] text-neutral-400 font-normal">View Profile</span>
                  </div>
                </Link>
              ) : (
                <button
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    setLoginOpen(true);
                  }}
                  className="w-full py-2.5 px-4 bg-[#102A55] hover:bg-black text-white text-xs font-black uppercase tracking-wider text-center transition-colors font-display"
                >
                  Sign In / Register
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              <Link
                to="/"
                onClick={() => setMobileDrawerOpen(false)}
                className="block w-full p-3 text-sm font-bold text-neutral-900 hover:bg-neutral-50 rounded-lg uppercase tracking-wider text-left font-display"
              >
                HOME
              </Link>
              <div>
                <div className="w-full flex items-center justify-between rounded-lg hover:bg-neutral-50">
                  <Link
                    to="/mens"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="flex-1 p-3 text-sm font-bold text-neutral-900 uppercase tracking-wider text-left font-display"
                  >
                    MENS
                  </Link>
                  <button
                    type="button"
                    aria-label="Toggle MENS categories"
                    onClick={() =>
                      setMobileExpandedSection(mobileExpandedSection === "mens" ? null : "mens")
                    }
                    className="p-3 text-neutral-500 hover:text-[#102A55] cursor-pointer"
                  >
                    <MdKeyboardArrowDown
                      className={`transition-transform duration-200 ${
                        mobileExpandedSection === "mens" ? "rotate-180 text-[#102A55]" : "text-neutral-400"
                      }`}
                      size={20}
                    />
                  </button>
                </div>
                {mobileExpandedSection === "mens" && (
                  <div className="ml-3 pl-3 border-l-2 border-[#102A55] space-y-1 py-1">
                    <Link
                      to="/mens"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs font-bold text-[#102A55] uppercase tracking-wider"
                    >
                      View All Men's →
                    </Link>
                    <Link
                      to="/mens?category=t-shirts"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      T-Shirts
                    </Link>
                    <Link
                      to="/mens?category=shirts"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      Shirts
                    </Link>
                    <Link
                      to="/mens?category=jeans"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      Jeans
                    </Link>
                    <Link
                      to="/mens?category=trousers"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      Trousers
                    </Link>
                    <Link
                      to="/mens?category=joggers"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      Track Pants &amp; Joggers
                    </Link>
                    <Link
                      to="/mens?category=hoodies-sweatshirts"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      Hoodies &amp; Sweatshirts
                    </Link>
                    <Link
                      to="/mens?category=jackets"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      Jackets
                    </Link>
                    <Link
                      to="/mens?category=shorts"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      Shorts
                    </Link>
                    <NavbarMenuBannerMedia
                      banner={navbarMenuBanners.mens}
                      defaultTo="/mens"
                      alt="Men's Fashion"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="w-full mt-2"
                    />
                  </div>
                )}
              </div>

              {/* NEW ARRIVALS Mobile Section */}
              <div>
                <button
                  onClick={() =>
                    setMobileExpandedSection(
                      mobileExpandedSection === "new-arrivals" ? null : "new-arrivals"
                    )
                  }
                  className="w-full flex items-center justify-between p-3 text-sm font-bold text-neutral-900 hover:bg-neutral-50 rounded-lg uppercase tracking-wider text-left font-display"
                >
                  <span>NEW ARRIVALS</span>
                  <MdKeyboardArrowDown
                    className={`transition-transform duration-200 ${
                      mobileExpandedSection === "new-arrivals"
                        ? "rotate-180 text-[#102A55]"
                        : "text-neutral-400"
                    }`}
                    size={20}
                  />
                </button>
                {mobileExpandedSection === "new-arrivals" && (
                  <div className="ml-3 pl-3 border-l-2 border-[#102A55] space-y-1 py-1">
                    <Link
                      to="/new-arrivals"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs font-bold text-[#102A55] uppercase tracking-wider"
                    >
                      View All New Arrivals →
                    </Link>
                    <Link
                      to="/new-arrivals?category=t-shirts"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      New In T-Shirts
                    </Link>
                    <Link
                      to="/new-arrivals?category=shirts"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      New In Shirts
                    </Link>
                    <Link
                      to="/new-arrivals?category=jeans"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      New In Jeans
                    </Link>
                    <Link
                      to="/new-arrivals?category=trousers"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      New In Trousers
                    </Link>
                    <Link
                      to="/new-arrivals?category=joggers"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      New In Track Pants &amp; Joggers
                    </Link>
                    <Link
                      to="/new-arrivals?category=hoodies-sweatshirts"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      New In Hoodies &amp; Sweatshirts
                    </Link>
                    <Link
                      to="/new-arrivals?category=jackets"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs text-neutral-600 hover:text-black"
                    >
                      New In Jackets
                    </Link>
                    <NavbarMenuBannerMedia
                      banner={navbarMenuBanners.new_arrivals}
                      defaultTo="/new-arrivals"
                      alt="New Arrivals Collection"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="w-full mt-2"
                    />
                  </div>
                )}
              </div>

              {/* SALE Mobile Section */}
              <div>
                <button
                  onClick={() =>
                    setMobileExpandedSection(
                      mobileExpandedSection === "sale" ? null : "sale"
                    )
                  }
                  className="w-full flex items-center justify-between p-3 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg uppercase tracking-wider text-left font-display"
                >
                  <span>SALE</span>
                  <MdKeyboardArrowDown
                    className={`transition-transform duration-200 ${
                      mobileExpandedSection === "sale"
                        ? "rotate-180 text-red-600"
                        : "text-red-400"
                    }`}
                    size={20}
                  />
                </button>
                {mobileExpandedSection === "sale" && (
                  <div className="ml-3 pl-3 border-l-2 border-red-600 space-y-1 py-1">
                    {saleCategoriesWithProducts.map((cat) => (
                      <Link
                        key={cat.id}
                        to={cat.to}
                        onClick={() => setMobileDrawerOpen(false)}
                        className={`block p-2 text-xs transition-colors ${
                          cat.isPrimary
                            ? "font-bold text-red-600 uppercase tracking-wider"
                            : "text-neutral-600 hover:text-red-600"
                        }`}
                      >
                        {cat.label} {cat.isPrimary && "→"}
                      </Link>
                    ))}
                    <NavbarMenuBannerMedia
                      banner={navbarMenuBanners.sale}
                      defaultTo="/sale"
                      alt="Sale Collection"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="w-full mt-2"
                    />
                  </div>
                )}
              </div>

              <div>
                <div className="w-full flex items-center justify-between rounded-lg hover:bg-neutral-50">
                  <button
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      navigate("/combos");
                    }}
                    className="flex-1 p-3 text-sm font-bold text-neutral-900 uppercase tracking-wider text-left font-display"
                  >
                    COMBOS
                  </button>
                  {navbarMenuBanners.combos && (
                    <button
                      type="button"
                      aria-label="Toggle COMBOS banner"
                      onClick={() =>
                        setMobileExpandedSection(
                          mobileExpandedSection === "combos" ? null : "combos"
                        )
                      }
                      className="p-3 text-neutral-500 hover:text-[#102A55] cursor-pointer"
                    >
                      <MdKeyboardArrowDown
                        className={`transition-transform duration-200 ${
                          mobileExpandedSection === "combos"
                            ? "rotate-180 text-[#102A55]"
                            : "text-neutral-400"
                        }`}
                        size={20}
                      />
                    </button>
                  )}
                </div>
                {mobileExpandedSection === "combos" && navbarMenuBanners.combos && (
                  <div className="ml-3 pl-3 border-l-2 border-[#102A55] space-y-1 py-1">
                    <Link
                      to="/combos"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="block p-2 text-xs font-bold text-[#102A55] uppercase tracking-wider"
                    >
                      View All Combos →
                    </Link>
                    <NavbarMenuBannerMedia
                      banner={navbarMenuBanners.combos}
                      defaultTo="/combos"
                      alt="Curated Combos"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="w-full mt-2"
                    />
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-neutral-100 mt-4 space-y-1">
                <Link
                  to="/track-order"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center gap-3 p-3 text-xs font-semibold uppercase tracking-wider text-neutral-800 hover:text-[#102A55] hover:bg-neutral-50 rounded-lg"
                >
                  <FiTruck size={17} className="text-[#102A55]" />
                  <span>Track Order</span>
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center gap-3 p-3 text-xs font-medium text-neutral-700 hover:bg-neutral-50 rounded-lg"
                >
                  <FiHeart size={16} />
                  <span>My Wishlist ({wishlistItems?.length || 0})</span>
                </Link>
                <Link
                  to="/faq"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center gap-3 p-3 text-xs font-medium text-neutral-700 hover:bg-neutral-50 rounded-lg"
                >
                  <FiGift size={16} />
                  <span>Help & Customer Care</span>
                </Link>
              </div>
            </div>

            <div className="p-4 border-t border-neutral-100 text-center text-[10px] text-neutral-400 uppercase tracking-widest font-bold">
              Wearaah Men's Denim & Contemporary Fashion
            </div>

          </div>
        </div>
      )}

      {/* ─── 5. "ALL CATEGORIES" SLIDE-OVER MODAL ─── */}
      {showAllMenu && (
        <div className="fixed inset-0 z-50">
          <div
            className="fixed inset-0 bg-black/60 transition-opacity"
            onClick={() => setShowAllMenu(false)}
          />
          <div className="fixed inset-y-0 left-0 w-full sm:w-[480px] bg-white shadow-2xl z-50 flex flex-col">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
              <div className="flex items-center gap-3">
                <img
                  src="/logo/WEARAAH_Logo_4K_Transparent.png"
                  alt="Wearaah"
                  className="h-8 w-auto object-contain shrink-0"
                  onError={(e) => {
                    e.currentTarget.src = "/logo/wearaah-transparent.png";
                  }}
                />
                <span className="text-neutral-300">|</span>
                <h3 className="font-display text-base text-neutral-900 font-black uppercase">All Categories</h3>
              </div>
              <button
                onClick={() => setShowAllMenu(false)}
                className="p-1.5 text-neutral-500 hover:text-black rounded-full hover:bg-neutral-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {subcategories?.map((item) => (
                  <Link
                    key={item._id}
                    to={`/productlist?subCategoryId=${item._id}&subCategory=${item.slug}`}
                    onClick={() => setShowAllMenu(false)}
                    className="flex flex-col items-center text-center p-3.5 rounded-xl border border-neutral-200 hover:border-[#102A55] hover:shadow-md transition-all group bg-neutral-50/50 hover:bg-white"
                  >
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-neutral-100 mb-2.5 shadow-xs">
                      <img
                        src={item?.smallimage ? `${BASE_URL}${item.smallimage}` : "/images/placeholder.png"}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        onError={handleImageError}
                      />
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider text-neutral-900 group-hover:text-[#102A55] truncate w-full font-display">
                      {item.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Global Login Modal */}
      <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}
