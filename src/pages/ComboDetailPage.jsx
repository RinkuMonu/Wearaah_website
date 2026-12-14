
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  FiArrowLeft,
  FiCheck,
  FiShoppingBag,
  FiPackage,
  FiShield,
  FiTruck,
  FiChevronRight,
  FiMinus,
  FiPlus,
} from "react-icons/fi";
import { toast } from "react-toastify";

import { addToCart } from "../features/Cart/cartSlice";
import { useAuth } from "../components/service/AuthContext";
import { resolveImageUrl } from "../utils/resolveImage";
import { getCartItems, setCartItems } from "../utils/cartStorage";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const API_BASE_URL = (
  import.meta.env.VITE_BASE_URL || "http://localhost:5001/api"
).replace(/\/+$/, "");

const money = (value) => `₹${CURRENCY_FORMATTER.format(Number(value || 0))}`;

function getProductId(product) {
  return String(product?._id || product?.productId || product?.id || "");
}

function getVariantId(variant) {
  return String(variant?._id || variant?.variantId || "");
}

function getVariantSize(variant) {
  return String(variant?.size || variant?.attributes?.size || "");
}

function getVariantColor(variant) {
  return String(variant?.color || variant?.attributes?.color || "");
}

function getVariantPrice(variant) {
  return Number(
    variant?.price ??
    variant?.pricing?.sellingPrice ??
    variant?.sellingPrice ??
    0
  );
}

function getVariantMrp(variant) {
  return Number(
    variant?.mrp ?? variant?.pricing?.mrp ?? getVariantPrice(variant)
  );
}

function getAvailableVariants(product) {
  return (product?.variants || []).filter(
    (variant) =>
      getVariantId(variant) &&
      getVariantSize(variant) &&
      getVariantColor(variant) &&
      Number(variant.stock) > 0 &&
      getVariantPrice(variant) > 0
  );
}

function getImageValue(image) {
  if (typeof image === "string") return image;
  return image?.url || image?.image || image?.path || "";
}

function getProductImages(product, variant) {
  const images = [
    ...(Array.isArray(variant?.variantImages)
      ? variant.variantImages
      : []),
    ...(Array.isArray(product?.productImage)
      ? product.productImage
      : product?.productImage
        ? [product.productImage]
        : []),
  ]
    .map(getImageValue)
    .filter(Boolean);

  return [...new Set(images.map((image) => resolveImageUrl(image)))];
}

function getComboTitle(combo) {
  return combo?.name || combo?.title || "Wearaah Combo";
}

function getSelectedVariant(product, selections) {
  const productId = getProductId(product);
  const variants = getAvailableVariants(product);
  const current = selections[productId];

  return (
    variants.find(
      (variant) => getVariantId(variant) === current?.variantId
    ) ||
    variants.find(
      (variant) =>
        getVariantSize(variant) === current?.size &&
        getVariantColor(variant) === current?.color
    ) ||
    variants[0] ||
    null
  );
}

export default function ComboDetailPage() {
  const { comboId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useAuth();

  const [combo, setCombo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selections, setSelections] = useState({});
  const [selectedImages, setSelectedImages] = useState({});
  const [addingToCart, setAddingToCart] = useState(false);
  const [isAddedToCart, setIsAddedToCart] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelections({});
    setSelectedImages({});
    setIsAddedToCart(false);
  }, [comboId]);

  useEffect(() => {
    let isMounted = true;

    const fetchCombo = async () => {
      try {
        setLoading(true);
        setLoadError("");
        setCombo(null);

        const response = await fetch(`${API_BASE_URL}/combos`);
        const data = await response.json();

        if (!response.ok || data?.success !== true) {
          throw new Error(data?.message || "Unable to fetch combos.");
        }

        const combos = Array.isArray(data.combos) ? data.combos : [];
        const foundCombo = combos.find(
          (item) => String(item._id) === String(comboId)
        );

        if (!foundCombo) {
          throw new Error("The requested combo could not be found.");
        }

        if (!Array.isArray(foundCombo.products) || foundCombo.products.length !== 2) {
          throw new Error("This combo does not have two available products.");
        }

        const formattedCombo = {
          ...foundCombo,
          title: getComboTitle(foundCombo),
          products: foundCombo.products.map((product) => ({
            ...product,
            productId: getProductId(product),
            name: product?.name || "Product",
            variants: Array.isArray(product?.variants)
              ? product.variants
              : [],
          })),
        };

        if (isMounted) setCombo(formattedCombo);
      } catch (error) {
        console.error("Fetch Combo Detail Error:", error);
        if (isMounted) {
          setLoadError(error?.message || "Unable to load this combo.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCombo();

    return () => {
      isMounted = false;
    };
  }, [comboId]);

  const products = combo?.products || [];

  const selectedItems = useMemo(
    () =>
      products.map((product) => {
        const variant = getSelectedVariant(product, selections);
        return {
          product,
          variant,
          price: variant ? getVariantPrice(variant) : 0,
          mrp: variant ? getVariantMrp(variant) : 0,
        };
      }),
    [products, selections]
  );

  const individualTotal = selectedItems.reduce(
    (sum, item) => sum + item.price,
    0
  );

  const totalMrp = selectedItems.reduce(
    (sum, item) => sum + item.mrp,
    0
  );

  const totalSavings = Math.max(totalMrp - individualTotal, 0);

  const allProductsAvailable =
    products.length === 2 &&
    selectedItems.every(
      ({ variant }) =>
        variant &&
        getVariantId(variant) &&
        Number(variant.stock) > 0
    );

  const handleBackToCombos = () => {
    navigate("/#shop-combos");
  };

  const updateProductSelection = (product, field, value) => {
    const productId = getProductId(product);
    const variants = getAvailableVariants(product);
    const currentVariant = getSelectedVariant(product, selections);

    const currentSize = currentVariant ? getVariantSize(currentVariant) : "";
    const currentColor = currentVariant ? getVariantColor(currentVariant) : "";

    const matchingVariant = variants.find((variant) => {
      const selectedMatches =
        field === "size"
          ? getVariantSize(variant) === value
          : getVariantColor(variant) === value;

      const otherMatches =
        field === "size"
          ? getVariantColor(variant) === currentColor
          : getVariantSize(variant) === currentSize;

      return selectedMatches && otherMatches;
    });

    const fallbackVariant = variants.find((variant) =>
      field === "size"
        ? getVariantSize(variant) === value
        : getVariantColor(variant) === value
    );

    const nextVariant = matchingVariant || fallbackVariant;
    if (!nextVariant) return;

    setSelections((previous) => ({
      ...previous,
      [productId]: {
        variantId: getVariantId(nextVariant),
        size: getVariantSize(nextVariant),
        color: getVariantColor(nextVariant),
      },
    }));

    setSelectedImages((previous) => ({
      ...previous,
      [productId]: 0,
    }));

    setIsAddedToCart(false);
  };

  const handleAddComboToCart = async () => {
    if (!allProductsAvailable) {
      toast.error("Please select an available size and colour for both products.");
      return;
    }

    setAddingToCart(true);

    try {
      if (user) {
        for (const { product, variant } of selectedItems) {
          await dispatch(
            addToCart({
              variantId: getVariantId(variant),
              quantity: 1,
            })
          ).unwrap();
        }
      } else {
        const updatedCart = getCartItems();

        for (const { product, variant, price, mrp } of selectedItems) {
          const productId = getProductId(product);
          const variantId = getVariantId(variant);
          const size = getVariantSize(variant);
          const color = getVariantColor(variant);
          const stock = Number(variant.stock);

          const existingIndex = updatedCart.findIndex(
            (item) => String(item.variantId || "") === variantId
          );

          if (
            existingIndex > -1 &&
            Number(updatedCart[existingIndex].quantity || 1) + 1 > stock
          ) {
            toast.error(`Only ${stock} item(s) available for ${product.name}.`);
            return;
          }

          if (existingIndex > -1) {
            updatedCart[existingIndex].quantity =
              Number(updatedCart[existingIndex].quantity || 1) + 1;
          } else {
            updatedCart.push({
              lineId: `${productId}-${variantId}`,
              productId,
              id: productId,
              variantId,
              quantity: 1,
              size,
              color,
              price,
              mrp,
              name: product.name,
              image: getProductImages(product, variant)[0] || "",
              stock,
            });
          }
        }

        setCartItems(updatedCart);
        window.dispatchEvent(new Event("cart-updated"));
      }

      setIsAddedToCart(true);
      toast.success(`${combo.title} added to your cart.`);
    } catch (error) {
      console.error("Add Combo To Cart Error:", error);
      toast.error(error?.message || "Unable to add combo to cart.");
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <section className="min-h-[65vh] grid place-items-center bg-[#faf9f6] px-4">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-neutral-200 border-t-[#b18a48]" />
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
            Preparing your Wearaah edit...
          </p>
          <Link
            to="/#shop-combos"
            className="mt-6 inline-flex items-center gap-2 bg-[#0B2868] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#081F54] transition-colors"
          >
            <FiArrowLeft size={14} />
            <span>Back to Combos</span>
          </Link>
        </div>
      </section>
    );
  }

  if (!combo || loadError) {
    return (
      <section className="min-h-[60vh] bg-[#faf9f6] px-4 py-20">
        <div className="mx-auto max-w-xl border border-neutral-200 bg-white p-10 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-[#b18a48]">
            Wearaah Private Collection
          </p>
          <h1 className="mt-3 text-2xl uppercase tracking-wider text-neutral-900">
            Combo Not Found
          </h1>
          <p className="mt-3 text-sm text-neutral-500">{loadError}</p>
          <button
            onClick={handleBackToCombos}
            className="mt-7 bg-black px-7 py-3 text-xs uppercase tracking-widest text-white"
          >
            Back to Combos
          </button>
        </div>
      </section>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] pb-16">
      <div className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider text-neutral-400">
            <Link to="/" className="hover:text-black">Home</Link>
            <FiChevronRight />
            <button onClick={handleBackToCombos} className="hover:text-black">
              Combos
            </button>
            <FiChevronRight />
            <span className="text-neutral-900">{combo.title}</span>
          </nav>

          <button
            onClick={handleBackToCombos}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-wider text-neutral-700 hover:text-[#b18a48]"
          >
            <FiArrowLeft /> Back
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-9 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#a78345]">
            Wearaah · Curated Together
          </p>
          <h1 className="mt-3 text-2xl font-normal uppercase tracking-[0.15em] text-neutral-900 sm:text-4xl">
            {combo.title}
          </h1>
          <div className="mx-auto mt-4 h-px w-16 bg-[#b18a48]" />
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-neutral-500">
            Two thoughtfully paired pieces. One complete look. Discover every
            detail and choose your preferred fit.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-9 lg:grid-cols-12">
          <div className="space-y-9 lg:col-span-8">
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
              {products.map((product, index) => {
                const productId = getProductId(product);
                const variants = getAvailableVariants(product);
                const selectedVariant = getSelectedVariant(product, selections);
                const images = getProductImages(product, selectedVariant);
                const activeImageIndex = selectedImages[productId] || 0;
                const activeImage =
                  images[activeImageIndex] || images[0] || "";

                const sizes = [...new Set(variants.map(getVariantSize))];
                const colors = [...new Set(variants.map(getVariantColor))];

                const selectedSize = selectedVariant
                  ? getVariantSize(selectedVariant)
                  : "";
                const selectedColor = selectedVariant
                  ? getVariantColor(selectedVariant)
                  : "";

                const price = selectedVariant
                  ? getVariantPrice(selectedVariant)
                  : 0;
                const mrp = selectedVariant
                  ? getVariantMrp(selectedVariant)
                  : 0;

                return (
                  <article
                    key={productId}
                    className="overflow-hidden border border-neutral-200 bg-white"
                  >
                    <div className="relative bg-[#f1efeb]">
                      {activeImage ? (
                        <img
                          src={activeImage}
                          alt={product.name}
                          className="aspect-[4/5] w-full object-cover object-top"
                        />
                      ) : (
                        <div className="grid aspect-[4/5] place-items-center text-sm text-neutral-400">
                          Image unavailable
                        </div>
                      )}

                      <span className="absolute left-4 top-4 bg-white/95 px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-neutral-700">
                        Look {index + 1}
                      </span>

                      {mrp > price && (
                        <span className="absolute right-4 top-4 bg-[#a78345] px-3 py-2 text-[10px] uppercase tracking-wider text-white">
                          {Math.round(((mrp - price) / mrp) * 100)}% Off
                        </span>
                      )}
                    </div>

                    {images.length > 1 && (
                      <div className="flex gap-2 overflow-x-auto border-b border-neutral-100 p-3">
                        {images.map((image, imageIndex) => (
                          <button
                            key={`${image}-${imageIndex}`}
                            onClick={() =>
                              setSelectedImages((previous) => ({
                                ...previous,
                                [productId]: imageIndex,
                              }))
                            }
                            className={`h-16 w-14 shrink-0 overflow-hidden border ${activeImageIndex === imageIndex
                              ? "border-[#a78345]"
                              : "border-neutral-200"
                              }`}
                          >
                            <img
                              src={image}
                              alt={`${product.name} ${imageIndex + 1}`}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="p-5 sm:p-6">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#a78345]">
                        Included Product {index + 1}
                      </p>

                      <h2 className="mt-2 text-base font-medium uppercase tracking-wide text-neutral-900">
                        {product.name}
                      </h2>

                      {product.description && (
                        <p className="mt-3 text-xs leading-6 text-neutral-500">
                          {product.description}
                        </p>
                      )}

                      <div className="mt-4 flex items-center gap-3">
                        <span className="text-xl font-semibold text-neutral-900">
                          {money(price)}
                        </span>
                        {mrp > price && (
                          <span className="text-sm text-neutral-400 line-through">
                            {money(mrp)}
                          </span>
                        )}
                      </div>

                      <div className="mt-6 space-y-5 border-t border-neutral-100 pt-5">
                        <div>
                          <div className="mb-3 flex items-center justify-between">
                            <span className="text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                              Choose Size
                            </span>
                            <span className="text-xs text-neutral-800">
                              {selectedSize}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {sizes.map((size) => (
                              <button
                                key={size}
                                onClick={() =>
                                  updateProductSelection(product, "size", size)
                                }
                                className={`min-w-10 border px-3 py-2 text-xs transition ${selectedSize === size
                                  ? "border-black bg-black text-white"
                                  : "border-neutral-200 text-neutral-700 hover:border-black"
                                  }`}
                              >
                                {size}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="mb-3 block text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                            Choose Colour
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {colors.map((color) => (
                              <button
                                key={color}
                                onClick={() =>
                                  updateProductSelection(product, "color", color)
                                }
                                className={`border px-3 py-2 text-xs transition ${selectedColor === color
                                  ? "border-black bg-black text-white"
                                  : "border-neutral-200 text-neutral-700 hover:border-black"
                                  }`}
                              >
                                {color}
                              </button>
                            ))}
                          </div>
                        </div>

                        {selectedVariant && (
                          <p className="text-[11px] text-neutral-500">
                            {selectedVariant.stock} item(s) available
                          </p>
                        )}

                        {!variants.length && (
                          <p className="text-xs text-red-600">
                            Currently unavailable
                          </p>
                        )}
                      </div>

                      <Link
                        to={`/product/${productId}`}
                        className="mt-6 inline-flex items-center gap-2 border-b border-neutral-300 pb-1 text-[10px] font-medium uppercase tracking-[0.18em] text-neutral-700 hover:border-[#a78345] hover:text-[#a78345]"
                      >
                        View Full Product Details <FiChevronRight />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 border border-neutral-200 bg-white p-5 sm:grid-cols-3 sm:p-6">
              <div className="flex items-center gap-3">
                <FiPackage className="text-xl text-[#a78345]" />
                <div>
                  <p className="text-xs font-medium text-neutral-900">Two Products</p>
                  <p className="text-[10px] text-neutral-500">Complete outfit pair</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FiTruck className="text-xl text-[#a78345]" />
                <div>
                  <p className="text-xs font-medium text-neutral-900">Delivery</p>
                  <p className="text-[10px] text-neutral-500">As per checkout details</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FiShield className="text-xl text-[#a78345]" />
                <div>
                  <p className="text-xs font-medium text-neutral-900">Secure Shopping</p>
                  <p className="text-[10px] text-neutral-500">Wearaah checkout</p>
                </div>
              </div>
            </div>
          </div>

          <aside className="border border-neutral-200 bg-white p-5 sm:p-7 lg:sticky lg:top-24 lg:col-span-4">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#a78345]">
              Your Selected Edit
            </p>
            <h2 className="mt-2 text-lg font-normal uppercase tracking-[0.12em] text-neutral-900">
              Combo Summary
            </h2>

            <div className="my-6 space-y-4">
              {selectedItems.map(({ product, variant, price }) => {
                const image = getProductImages(product, variant)[0];

                return (
                  <div
                    key={getProductId(product)}
                    className="flex items-center gap-3"
                  >
                    <div className="h-20 w-16 shrink-0 bg-neutral-100">
                      {image && (
                        <img
                          src={image}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-medium uppercase text-neutral-900">
                        {product.name}
                      </p>
                      <p className="mt-1 text-[10px] text-neutral-500">
                        {variant
                          ? `${getVariantSize(variant)} / ${getVariantColor(variant)}`
                          : "Unavailable"}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-neutral-900">
                      {money(price)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3 border-t border-neutral-200 pt-5">
              <div className="flex justify-between text-xs text-neutral-600">
                <span>Number of Products</span>
                <span>02</span>
              </div>
              <div className="flex justify-between text-xs text-neutral-600">
                <span>Combined MRP</span>
                <span>{money(totalMrp)}</span>
              </div>
              {totalSavings > 0 && (
                <div className="flex justify-between text-xs text-green-700">
                  <span>You Save</span>
                  <span>-{money(totalSavings)}</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-neutral-200 pt-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
                  Total Price
                </span>
                <span className="text-2xl font-semibold text-neutral-900">
                  {money(individualTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddComboToCart}
              disabled={addingToCart}
              className={`mt-7 flex w-full items-center justify-center gap-2 px-5 py-4 text-xs font-semibold uppercase tracking-[0.18em] transition ${isAddedToCart
                ? "bg-green-700 text-white"
                : "bg-[#0B2868] text-white hover:bg-[#081F54] disabled:cursor-not-allowed disabled:bg-neutral-300"
                }`}
            >
              {addingToCart ? (
                "Adding to Bag..."
              ) : isAddedToCart ? (
                <>
                  <FiCheck size={17} /> Added to Bag
                </>
              ) : (
                <>
                  <FiShoppingBag size={17} /> Add Both to Bag
                </>
              )}
            </button>

            <p className="mt-3 text-center text-[10px] leading-5 text-neutral-400">
              Both selected products will be added to your shopping bag.
            </p>

            <button
              type="button"
              onClick={handleBackToCombos}
              className="mt-5 flex w-full items-center justify-center gap-2 border border-neutral-200 py-3 text-[10px] font-medium uppercase tracking-[0.15em] text-neutral-700 hover:border-black"
            >
              <FiArrowLeft /> Continue Exploring Combos
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
