import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fatchBrands } from "../../features/Brands/brandSlice";
import { fetchBanner } from "../../features/Banner/bannerSlice";
import { fetchProducts } from "../../features/Productlist/ProductSlice";
import ProductCard from "../common/ProductCard";
import { FiArrowRight } from "react-icons/fi";
import { resolveImageUrl, DEFAULT_PRODUCT_IMAGES } from "../../utils/resolveImage";
import { ALL_PRODUCTS } from "../../data/allProducts";

const TopProducts = React.memo(function TopProducts() {
  const BASE_URL = import.meta.env.VITE_BASE_URL || "";
  const dispatch = useDispatch();
  const newArrivalKey = JSON.stringify({ isNewArrival: true });
  const liveNewArrivals = useSelector(
    (state) => state.products?.products?.[newArrivalKey]
  );

  const banners = useSelector(
    (state) => state.banner?.banners?.["summer-sale"] || []
  );

  useEffect(() => {
    dispatch(fatchBrands());
    dispatch(fetchProducts({ isNewArrival: true }));
    dispatch(
      fetchBanner({
        position: "summer-sale",
        deviceType: "desktop",
      })
    );
  }, [dispatch]);

  const displayProducts = React.useMemo(() => {
    const productsById = new Map();

    if (Array.isArray(liveNewArrivals) && liveNewArrivals.length > 0) {
      liveNewArrivals.forEach((p, idx) => {
        const id = p._id || p.id;
        if (!id || productsById.has(String(id))) return;
        const fallbackFront = DEFAULT_PRODUCT_IMAGES[idx % DEFAULT_PRODUCT_IMAGES.length];
        const defaultCv =
          Array.isArray(p.colorVariants) && p.colorVariants.length > 0
            ? p.colorVariants.find((c) => c.isDefault) || p.colorVariants[0]
            : null;
        const cvImages = defaultCv?.images?.map((i) => i.url).filter(Boolean) || [];
        const rawFront = cvImages[0] || (Array.isArray(p.productImage) ? p.productImage[0] : p.productImage);
        const rawBack = cvImages[1] || (Array.isArray(p.productImage) ? p.productImage[1] : null);
        const front = resolveImageUrl(rawFront, fallbackFront);
        const back = rawBack ? resolveImageUrl(rawBack, front) : front;

        productsById.set(String(id), {
          ...p,
          id,
          _id: id,
          brand: p.brand?.name || p.brand || "Wearaah",
          price: p.startingPrice || p.price || 0,
          originalPrice: p.mrp || p.originalPrice || 0,
          front,
          back,
          isNewArrival: true,
        });
      });
    }

    ALL_PRODUCTS.forEach((product) => {
      const id = product.id || product._id;
      if (product.isNewArrival && id && !productsById.has(String(id))) {
        productsById.set(String(id), {
          ...product,
          id,
          _id: product._id || id,
        });
      }
    });
    return [...productsById.values()].slice(0, 8);
  }, [liveNewArrivals]);

  const promoBanner = banners?.[0]?.images
    ? resolveImageUrl(banners[0].images, "/images/centerbanner.webp")
    : "/images/centerbanner.webp";

  return (
    <section className="w-full py-10 sm:py-16 bg-white border-b border-neutral-100 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between gap-3 mb-6 sm:mb-8 pb-3 border-b border-neutral-200">
          <div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-normal text-neutral-900 uppercase tracking-[0.1em] sm:tracking-[0.14em]">
              New Arrival Products
            </h2>
            <p className="text-[11px] sm:text-xs text-neutral-400 tracking-wider mt-1 uppercase">
              Shop now for ultimate comfort
            </p>
          </div>
          <Link
            to="/productlist?isNewArrival=true"
            className="min-h-[44px] lg:min-h-0 shrink-0 text-xs font-normal uppercase tracking-[0.12em] sm:tracking-[0.15em] text-neutral-900 hover:text-[#ED1C24] pb-0.5 border-b border-neutral-900 hover:border-[#ED1C24] transition-all inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        {/* 4-column balanced Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
          {displayProducts.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      {/* Promotional Editorial Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 sm:mt-16">
        <Link
          to="/productlist?category=sale"
          className="relative block w-full overflow-hidden group shadow-sm"
        >
          <img
            src={promoBanner}
            alt="Wearaah Promotional Showcase"
            className="w-full min-h-[224px] h-56 sm:h-64 md:h-80 object-cover object-center transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = "/images/centerbanner.webp";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/20 sm:via-black/40 sm:to-transparent flex items-center px-4 sm:px-8 md:px-12">
            <div className="text-white w-full sm:max-w-lg">
              <span className="text-[10px] sm:text-xs font-normal tracking-[0.25em] text-[#ED1C24] uppercase block mb-1">
                LIMITED TIME EDIT
              </span>
              <h3 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-normal uppercase mb-3 sm:mb-4 text-white leading-tight tracking-wider">
                UP TO 50% OFF SELECTED MENSWEAR
              </h3>
              <span className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-[#ED1C24] text-white text-xs font-medium uppercase tracking-wider group-hover:bg-white group-hover:text-black transition-all">
                Shop The Sale &rarr;
              </span>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
});

export default TopProducts;
