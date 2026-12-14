import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addToCart } from "../features/Cart/cartSlice";
import { fetchProducts } from "../features/Productlist/ProductSlice";
import { COMBO_OFFERS } from "../data/comboOffers";
import { useAuth } from "./service/AuthContext";
import { getCartItems, setCartItems } from "../utils/cartStorage";
import { resolveImageUrl } from "../utils/resolveImage";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});
const OBJECT_ID_PATTERN = /^[0-9a-f]{24}$/i;

function getCategory(value) {
  const text = `${value?.category?.name || value?.category || ""} ${
    value?.name || value?.title || ""
  }`.toLowerCase();
  if (/\bt[\s-]?shirts?\b|\btees?\b/.test(text)) return "t-shirts";
  if (/\bshirts?\b/.test(text)) return "shirts";
  if (/\bjeans?\b|\bdenim\b/.test(text)) return "jeans";
  if (/\bjoggers?\b|\btrack[\s-]pants?\b/.test(text)) return "joggers";
  if (/\btrousers?\b|\bchinos?\b|\bpants?\b/.test(text)) return "trousers";
  return "";
}

function getProductId(item) {
  const id = item?.product?._id || item?.productId || item?.id;
  return String(typeof id === "object" ? id?._id || "" : id || "");
}

function getCartCategories(cartItems) {
  return new Set(
    (cartItems || [])
      .map((item) =>
        getCategory({
          category: item.product?.category,
          name: item.product?.title || item.product?.name || item.name,
        })
      )
      .filter(Boolean)
  );
}

function getVariantId(variant) {
  return String(variant.variantId || variant._id || "");
}

function getVariantSize(variant) {
  return variant.size || variant.attributes?.size || "";
}

function getVariantColor(variant) {
  return variant.color || variant.attributes?.color || "";
}

function getVariantPrice(variant) {
  return Number(
    variant.price ?? variant.pricing?.sellingPrice ?? variant.sellingPrice ?? 0
  );
}

function getAvailableVariants(product) {
  return (product.variants || []).filter(
    (variant) =>
      getVariantId(variant) &&
      Number.isFinite(Number(variant.stock)) &&
      Number(variant.stock) > 0 &&
      getVariantSize(variant) &&
      getVariantColor(variant) &&
      Number.isFinite(getVariantPrice(variant)) &&
      getVariantPrice(variant) > 0
  );
}

function getSelection(product, selections) {
  const availableVariants = getAvailableVariants(product);
  const current = selections[product.productId];
  if (availableVariants.length) {
    const variant =
      availableVariants.find(
        (item) =>
          getVariantSize(item) === current?.size &&
          getVariantColor(item) === current?.color
      ) || availableVariants[0];
    return {
      size: getVariantSize(variant),
      color: getVariantColor(variant),
      variant,
    };
  }

  return {
    size: product.sizes.includes(current?.size) ? current.size : product.sizes[0],
    color: product.colors.includes(current?.color) ? current.color : product.colors[0],
    variant: null,
  };
}

function isRealComboReady(combo, selections, visibleProducts) {
  if (
    combo.previewOnly ||
    visibleProducts.length !== combo.products.length ||
    combo.products.some((product) => product.previewOnly)
  ) {
    return false;
  }

  const allVariantsAvailable = combo.products.every((product) => {
    if (!OBJECT_ID_PATTERN.test(product.productId)) return false;
    const selection = getSelection(product, selections);
    const variant = selection.variant;
    return (
      variant &&
      OBJECT_ID_PATTERN.test(getVariantId(variant)) &&
      Number(variant.stock) > 0
    );
  });
  if (!allVariantsAvailable || Number(combo.discount) !== 0) return false;

  const selectedProductsTotal = combo.products.reduce(
    (total, product) =>
      total +
      (getSelection(product, selections).variant
        ? getVariantPrice(getSelection(product, selections).variant)
        : 0),
    0
  );
  return selectedProductsTotal === Number(combo.comboPrice);
}

function getProductPrice(product, selection) {
  return selection.variant
    ? getVariantPrice(selection.variant)
    : Number(product.price);
}

export default function ComboOffers({ mode, cartItems = [] }) {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [selections, setSelections] = useState({});
  const [addingComboId, setAddingComboId] = useState("");
  const allProductsMap = useSelector((state) => state.products.products);
  const liveQueryParams = useMemo(() => ({ page: 1, limit: 40 }), []);
  const liveQueryKey = useMemo(() => JSON.stringify(liveQueryParams), [liveQueryParams]);
  const liveProducts = allProductsMap?.[liveQueryKey] || [];

  useEffect(() => {
    if (!liveProducts.length) {
      dispatch(fetchProducts(liveQueryParams));
    }
  }, [dispatch, liveProducts.length, liveQueryParams]);

  const visibleCombos = useMemo(() => {
    const liveByCategory = {};
    for (const lp of liveProducts) {
      const cat = getCategory(lp);
      if (cat && !liveByCategory[cat]) {
        liveByCategory[cat] = lp;
      }
    }

    const activeCombos = COMBO_OFFERS.filter((combo) => combo.active).map((combo) => ({
      ...combo,
      products: combo.products.map((product) => {
        const lp = liveByCategory[product.category];
        if (!lp) return product;
        const liveImg =
          (Array.isArray(lp.productImage) ? lp.productImage[0] : lp.productImage) ||
          (Array.isArray(lp.variants?.[0]?.images)
            ? lp.variants[0].images[0]
            : lp.variants?.[0]?.images);
        return {
          ...product,
          productId: lp._id || product.productId,
          name: lp.name || product.name,
          fallbackImage: product.image,
          image: resolveImageUrl(liveImg, product.image),
          price: Number(lp.startingPrice || lp.price || product.price),
          variants: lp.variants?.length ? lp.variants : product.variants,
        };
      }),
    }));

    if (mode === "cart" && cartItems.length > 0) {
      const idsInCart = new Set(cartItems.map(getProductId));
      const categoriesInCart = getCartCategories(cartItems);
      return activeCombos
        .map((combo) => ({
          ...combo,
          visibleProducts: combo.products.filter(
            (product) =>
              !idsInCart.has(product.productId) &&
              !categoriesInCart.has(product.category)
          ),
        }))
        .filter((combo) => combo.visibleProducts.length > 0);
    }

    return activeCombos.map((combo) => ({
      ...combo,
      visibleProducts: combo.products,
    }));
  }, [cartItems, mode, liveProducts]);

  const heading =
    mode === "home"
      ? "Shop Combos – More Style, Better Value"
      : "Complete Your Outfit";

  const updateSelection = (product, field, value, combo) => {
    const variants = getAvailableVariants(product);
    const current = getSelection(product, selections);
    let updated = { size: current.size, color: current.color };

    if (variants.length) {
      const variant =
        variants.find(
          (item) =>
            (field === "size"
              ? getVariantSize(item)
              : getVariantColor(item)) === value &&
            (field === "size"
              ? getVariantColor(item)
              : getVariantSize(item)) === current[field === "size" ? "color" : "size"]
        ) ||
        variants.find((item) =>
          (field === "size"
            ? getVariantSize(item)
            : getVariantColor(item)) === value
        );
      if (!variant) return;
      updated = {
        size: getVariantSize(variant),
        color: getVariantColor(variant),
      };
    } else {
      updated[field] = value;
    }

    setSelections((previous) => ({
      ...previous,
      [product.productId]: updated,
    }));
    setAddingComboId((value) => (value === combo.comboId ? "" : value));
  };

  const addComboToCart = async (combo, visibleProducts) => {
    if (!isRealComboReady(combo, selections, visibleProducts)) return;

    const items = combo.products.map((product) => {
      const { variant } = getSelection(product, selections);
      return { product, variant };
    });

    setAddingComboId(combo.comboId);
    try {
      if (user) {
        let addedCount = 0;
        for (const { variant } of items) {
          try {
            await dispatch(
              addToCart({ variantId: getVariantId(variant), quantity: 1 })
            ).unwrap();
            addedCount += 1;
          } catch (error) {
            toast.error(
              addedCount
                ? `${addedCount} item(s) added. ${error?.message || "The next item could not be added."}`
                : error?.message || "Unable to add this combo to your cart."
            );
            return;
          }
        }
      } else {
        const updatedCart = getCartItems();
        for (const { product, variant } of items) {
          const variantId = getVariantId(variant);
          const existingIndex = updatedCart.findIndex(
            (item) =>
              String(item.variantId || "") === variantId ||
              (String(item.productId || item.id || "") === product.productId &&
                item.size === getVariantSize(variant) &&
                item.color === getVariantColor(variant))
          );
          const stock = Number(variant.stock);

          if (
            existingIndex > -1 &&
            Number(updatedCart[existingIndex].quantity || 1) + 1 > stock
          ) {
            toast.error(`Only ${stock} item(s) available for ${product.name}.`);
            return;
          }

          const price = getProductPrice(product, { variant });
          if (existingIndex > -1) {
            updatedCart[existingIndex].quantity =
              Number(updatedCart[existingIndex].quantity || 1) + 1;
          } else {
            updatedCart.push({
              lineId: `${product.productId}-${variantId}`,
              productId: product.productId,
              variantId,
              quantity: 1,
              size: getVariantSize(variant),
              color: getVariantColor(variant),
              price,
              mrp: Number(variant.mrp ?? variant.pricing?.mrp ?? price),
              name: product.name,
              image: resolveImageUrl(
                variant.image || variant.variantImages?.[0] || product.image
              ),
              stock,
            });
          }
        }
        setCartItems(updatedCart);
      }

      toast.success(`${combo.title} added to your cart.`);
    } finally {
      setAddingComboId("");
    }
  };

  if (!visibleCombos.length) return null;

  return (
    <section
      id={mode === "home" ? "shop-combos" : undefined}
      className={
        mode === "home"
          ? "border-b border-white/15 bg-[#0B2868] py-12 sm:py-16"
          : "mt-8 min-w-0 border-t border-neutral-200 pt-6"
      }
    >
      <div className={mode === "home" ? "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" : ""}>
        <div
          className={`mb-6 flex flex-wrap items-baseline justify-between gap-3 pb-3 ${
            mode === "home" ? "border-b border-white/20" : "border-b border-neutral-200"
          }`}
        >
          <h2
            className={`text-xl font-normal uppercase tracking-[0.14em] sm:text-2xl ${
              mode === "home" ? "text-white" : "text-neutral-900"
            }`}
          >
            {heading}
          </h2>
        </div>

        <div
          className={
            mode === "cart"
              ? "space-y-4"
              : "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          }
        >
          {visibleCombos.map((combo) => {
            const products = combo.visibleProducts || combo.products;
            const isFullCombo = products.length === combo.products.length;
            const purchasable = isRealComboReady(combo, selections, products);
            const selectedProductsTotal = products.reduce(
              (total, product) =>
                total + getProductPrice(product, getSelection(product, selections)),
              0
            );

            return (
              <article
                key={combo.comboId}
                className={`min-w-0 border border-neutral-200 bg-white ${
                  mode === "cart" ? "p-4 sm:p-5" : "p-3 sm:p-4"
                }`}
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="text-sm font-medium uppercase tracking-wide text-neutral-900">
                    {combo.title}
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {products.map((product) => {
                    const selection = getSelection(product, selections);
                    const validVariants = getAvailableVariants(product);
                    const sizes = [...new Set(validVariants.map(getVariantSize))];
                    const colors = [...new Set(validVariants.map(getVariantColor))];

                    return (
                      <div
                        key={product.productId}
                        className="min-w-0"
                      >
                        <img
                          src={resolveImageUrl(product.image)}
                          alt={product.name}
                          loading="lazy"
                          onError={(e) => {
                            if (product.fallbackImage) {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = resolveImageUrl(product.fallbackImage);
                            }
                          }}
                          className={`block aspect-[3/4] w-full bg-neutral-100 object-cover object-top ${
                            mode === "cart" ? "mx-auto max-w-[180px]" : ""
                          }`}
                        />
                        <div className="min-w-0 pt-2">
                          <p className="line-clamp-2 text-[11px] uppercase tracking-wide text-neutral-800">
                            {product.name}
                          </p>
                          <p className="mt-1 text-[13px] font-medium text-[#ED1C24]">
                            ₹{CURRENCY_FORMATTER.format(
                              getProductPrice(product, selection)
                            )}
                          </p>

                          {mode !== "home" && validVariants.length > 0 && (
                            <div className="mt-2 grid grid-cols-2 gap-2">
                              <label className="min-w-0 text-[9px] uppercase tracking-wide text-neutral-500">
                                Size
                                <select
                                  value={selection.size}
                                  onChange={(event) =>
                                    updateSelection(
                                      product,
                                      "size",
                                      event.target.value,
                                      combo
                                    )
                                  }
                                  className="mt-1 block w-full min-w-0 border border-neutral-300 bg-white px-1.5 py-1.5 text-xs text-neutral-800"
                                >
                                  {sizes.map((size) => (
                                    <option key={size} value={size}>
                                      {size}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label className="min-w-0 text-[9px] uppercase tracking-wide text-neutral-500">
                                Colour
                                <select
                                  value={selection.color}
                                  onChange={(event) =>
                                    updateSelection(
                                      product,
                                      "color",
                                      event.target.value,
                                      combo
                                    )
                                  }
                                  className="mt-1 block w-full min-w-0 border border-neutral-300 bg-white px-1.5 py-1.5 text-xs text-neutral-800"
                                >
                                  {colors.map((color) => (
                                    <option key={color} value={color}>
                                      {color}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 border-t border-neutral-100 pt-3">
                  {mode === "home" || isFullCombo ? (
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className="text-[10px] uppercase tracking-wide text-neutral-500">
                        {combo.previewOnly
                          ? "Combined price"
                          : mode === "home"
                            ? "Combo price"
                            : "Combined price"}
                      </span>
                      <span className="text-sm font-semibold text-neutral-900">
                        ₹
                        {CURRENCY_FORMATTER.format(
                          combo.previewOnly
                            ? selectedProductsTotal
                            : combo.comboPrice
                        )}
                      </span>
                      {!combo.previewOnly && combo.discount > 0 && (
                        <span className="w-full text-xs font-medium text-green-700">
                          Save ₹{CURRENCY_FORMATTER.format(combo.discount)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-neutral-600">
                      Combined price: ₹
                      {CURRENCY_FORMATTER.format(selectedProductsTotal)}
                    </p>
                  )}

                  {mode === "home" ? (
                    <Link
                      to={`/combo/${combo.comboId}`}
                      className="mt-3 inline-flex w-full items-center justify-center bg-[#0B2868] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#081F54]"
                    >
                      Shop Combo
                    </Link>
                  ) : (
                    purchasable && (
                      <button
                        type="button"
                        disabled={addingComboId === combo.comboId}
                        onClick={() => addComboToCart(combo, products)}
                        className="mt-3 w-full bg-[#0B2868] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#081F54] disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-600"
                      >
                        {addingComboId === combo.comboId
                          ? "Adding..."
                          : "Add Combo to Cart"}
                      </button>
                    )
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
