import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiCheck, FiShoppingBag } from "react-icons/fi";
import { toast } from "react-toastify";
import { getComboById } from "../data/comboOffers";
import { resolveImageUrl } from "../utils/resolveImage";
import {
  getCartItems,
  setCartItems,
  CART_UPDATED_EVENT,
} from "../utils/cartStorage";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export default function ComboDetailPage() {
  const { comboId } = useParams();
  const navigate = useNavigate();
  const combo = getComboById(comboId);

  const [selections, setSelections] = useState({});
  const [isAddedToCart, setIsAddedToCart] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelections({});
    setIsAddedToCart(false);
  }, [comboId]);

  const handleBackToCombos = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/#shop-combos");
    }
  };

  if (!combo) {
    return (
      <section className="min-h-[60vh] bg-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center border border-neutral-200 p-8 sm:p-12">
          <h1 className="text-xl sm:text-2xl font-normal uppercase tracking-[0.14em] text-neutral-900">
            Combo Not Found
          </h1>
          <p className="mt-3 text-sm text-neutral-600">
            The requested combo could not be found or is no longer available.
          </p>
          <Link
            to="/#shop-combos"
            className="mt-6 inline-flex items-center gap-2 bg-[#08266B] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#061d52] transition-colors"
          >
            <FiArrowLeft size={14} />
            <span>Back to Combos</span>
          </Link>
        </div>
      </section>
    );
  }

  const products = combo.products || [];
  const individualTotal = products.reduce(
    (sum, item) => sum + Number(item.price || 0),
    0
  );
  const displayComboPrice =
    Number(combo.comboPrice) > 0 ? Number(combo.comboPrice) : individualTotal;
  const hasVerifiedSavings = Number(combo.discount) > 0;

  const getProductSelection = (product) => {
    const pid = product.productId || product.id;
    const current = selections[pid] || {};
    const size =
      current.size || (Array.isArray(product.sizes) ? product.sizes[0] : "") || "M";
    const color =
      current.color ||
      (Array.isArray(product.colors) ? product.colors[0] : "") ||
      "Standard";
    return { size, color };
  };

  const updateProductSelection = (product, field, value) => {
    const pid = product.productId || product.id;
    const current = getProductSelection(product);
    setSelections((prev) => ({
      ...prev,
      [pid]: {
        ...current,
        [field]: value,
      },
    }));
  };

  const handleAddComboToCart = () => {
    if (!products.length) return;

    const existing = getCartItems();

    products.forEach((product, idx) => {
      const pid = product.productId || product.id;
      const { size, color } = getProductSelection(product);
      const price = Number(product.price || 0);
      const mrp = Number(product.originalPrice || product.mrp || price);
      const image = resolveImageUrl(product.image);

      const existingIndex = existing.findIndex(
        (item) =>
          (item.productId === pid || item.id === pid) &&
          item.size === size &&
          item.color === color
      );

      if (existingIndex > -1) {
        existing[existingIndex].quantity =
          Number(existing[existingIndex].quantity || 1) + 1;
      } else {
        existing.push({
          lineId: `${pid}-${size}-${color}-${Date.now()}-${idx}`,
          productId: pid,
          id: pid,
          quantity: 1,
          size,
          color,
          price,
          mrp,
          name: product.name,
          image,
        });
      }
    });

    setCartItems(existing);
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));

    setIsAddedToCart(true);
    toast.success(`Added ${combo.title} (${products.length} items) to your cart`);
    setTimeout(() => setIsAddedToCart(false), 2000);
  };

  return (
    <section className="min-h-screen bg-white py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Navigation & Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center text-xs text-neutral-500"
          >
            <Link to="/" className="hover:text-black transition-colors">
              Home
            </Link>
            <span className="mx-2 text-neutral-300">/</span>
            <Link
              to="/#shop-combos"
              className="hover:text-black transition-colors"
            >
              Shop Combos
            </Link>
            <span className="mx-2 text-neutral-300">/</span>
            <span className="text-neutral-900 font-medium">{combo.title}</span>
          </nav>

          <button
            type="button"
            onClick={handleBackToCombos}
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-neutral-800 hover:text-[#ED1C24] transition-colors cursor-pointer"
          >
            <FiArrowLeft size={14} />
            <span>Back to Combos</span>
          </button>
        </div>

        {/* Combo Header */}
        <div className="mb-8">
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#ED1C24] font-medium">
            Wearaah Curated Combo
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-normal uppercase tracking-[0.12em] text-neutral-900">
            {combo.title}
          </h1>
          {combo.description && (
            <p className="mt-2 max-w-2xl text-sm text-neutral-600 leading-relaxed">
              {combo.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Included Products */}
          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
              Included in This Combo ({products.length} Items)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {products.map((product, index) => {
                const pid = product.productId || product.id;
                const productUrl = `/product/${pid}`;
                const sizes = Array.isArray(product.sizes) ? product.sizes : [];
                const colors = Array.isArray(product.colors) ? product.colors : [];
                const { size: selectedSize, color: selectedColor } =
                  getProductSelection(product);

                return (
                  <article
                    key={pid || index}
                    onClick={() => navigate(productUrl)}
                    className="group border border-neutral-200 bg-white overflow-hidden flex flex-col hover:border-neutral-400 hover:shadow-sm transition-all duration-200 cursor-pointer"
                  >
                    <Link
                      to={productUrl}
                      onClick={(e) => e.stopPropagation()}
                      className="block aspect-[3/4] w-full bg-neutral-100 overflow-hidden"
                    >
                      <img
                        src={resolveImageUrl(product.image)}
                        alt={product.name}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        {product.category && (
                          <span className="text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                            {product.category}
                          </span>
                        )}
                        <h3 className="mt-1 text-sm sm:text-base font-medium uppercase tracking-wide text-neutral-900">
                          <Link
                            to={productUrl}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:text-[#ED1C24] group-hover:text-[#ED1C24] transition-colors"
                          >
                            {product.name}
                          </Link>
                        </h3>
                        {Number(product.price) > 0 && (
                          <p className="mt-1.5 text-sm font-semibold text-[#ED1C24]">
                            ₹{CURRENCY_FORMATTER.format(Number(product.price))}
                          </p>
                        )}
                      </div>

                      <div
                        className="space-y-3 border-t border-neutral-100 pt-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {sizes.length > 0 && (
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-neutral-500 mb-1.5">
                              Select Size
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {sizes.map((size) => (
                                <button
                                  key={size}
                                  type="button"
                                  onClick={() =>
                                    updateProductSelection(product, "size", size)
                                  }
                                  className={`px-2.5 py-1 border text-xs transition-colors cursor-pointer ${
                                    selectedSize === size
                                      ? "bg-black text-white border-black font-medium"
                                      : "bg-neutral-50 text-neutral-800 border-neutral-200 hover:border-black"
                                  }`}
                                >
                                  {size}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {colors.length > 0 && (
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-neutral-500 mb-1.5">
                              Select Colour
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {colors.map((color) => (
                                <button
                                  key={color}
                                  type="button"
                                  onClick={() =>
                                    updateProductSelection(product, "color", color)
                                  }
                                  className={`px-2.5 py-1 border text-xs transition-colors cursor-pointer ${
                                    selectedColor === color
                                      ? "bg-black text-white border-black font-medium"
                                      : "bg-white text-neutral-800 border-neutral-200 hover:border-black"
                                  }`}
                                >
                                  {color}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Combo Pricing & Add to Cart */}
          <aside className="lg:col-span-4 border border-neutral-200 bg-neutral-50 p-6 lg:sticky lg:top-24">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-neutral-900 pb-3 border-b border-neutral-200">
              Combo Summary
            </h2>

            <div className="mt-4 space-y-3">
              {products.map((product) => {
                const { size, color } = getProductSelection(product);
                return (
                  <div
                    key={product.productId}
                    className="flex items-baseline justify-between gap-3 text-xs text-neutral-700"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-neutral-900">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        Size: {size} · Colour: {color}
                      </p>
                    </div>
                    {Number(product.price) > 0 && (
                      <span className="shrink-0 font-medium text-neutral-900">
                        ₹{CURRENCY_FORMATTER.format(Number(product.price))}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-neutral-200 space-y-2">
              {displayComboPrice > 0 && (
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-wider text-neutral-600">
                    Combo Price
                  </span>
                  <span className="text-lg font-semibold text-neutral-900">
                    ₹{CURRENCY_FORMATTER.format(displayComboPrice)}
                  </span>
                </div>
              )}

              {hasVerifiedSavings && (
                <div className="flex items-baseline justify-between text-xs font-medium text-green-700">
                  <span>Combo Savings</span>
                  <span>Save ₹{CURRENCY_FORMATTER.format(combo.discount)}</span>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={handleAddComboToCart}
                className={`w-full py-3.5 sm:py-4 px-6 text-sm font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-xs ${
                  isAddedToCart
                    ? "bg-green-700 text-white"
                    : "bg-[#08266B] hover:bg-[#061d52] text-white"
                }`}
              >
                {isAddedToCart ? (
                  <>
                    <FiCheck size={18} /> ADDED TO CART
                  </>
                ) : (
                  <>
                    <FiShoppingBag size={18} /> ADD TO CART
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBackToCombos}
                className="w-full border border-neutral-300 bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-neutral-800 hover:border-black hover:text-black transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <FiArrowLeft size={14} />
                <span>Back to Combos</span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
