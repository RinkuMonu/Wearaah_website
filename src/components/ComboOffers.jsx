import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { addToCart } from "../features/Cart/cartSlice";
import { useAuth } from "../components/service/AuthContext";
import { getCartItems, setCartItems } from "../utils/cartStorage";
import { resolveImageUrl } from "../utils/resolveImage";

const CURRENCY_FORMATTER = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const API_BASE_URL = (
  import.meta.env.VITE_BASE_URL || "http://localhost:5001/api"
).replace(/\/+$/, "");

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

function getProductImage(product) {
  const variantImage = product?.variants?.[0]?.variantImages?.[0];
  const productImage = Array.isArray(product?.productImage)
    ? product.productImage[0]
    : product?.productImage;

  return resolveImageUrl(
    variantImage || productImage || product?.image || ""
  );
}

function getComboTitle(combo) {
  return combo?.name || combo?.title || "Wearaah Combo";
}

function getCategory(value) {
  const text = `${value?.category?.name || value?.category || ""} ${value?.name || value?.title || ""
    }`.toLowerCase();

  if (/\bt[\s-]?shirts?\b|\btees?\b/.test(text)) return "t-shirts";
  if (/\bshirts?\b/.test(text)) return "shirts";
  if (/\bjeans?\b|\bdenim\b/.test(text)) return "jeans";
  if (/\bjoggers?\b|\btrack[\s-]pants?\b/.test(text)) return "joggers";
  if (/\btrousers?\b|\bchinos?\b|\bpants?\b/.test(text)) return "trousers";

  return "";
}

function getCartProductId(item) {
  const id = item?.product?._id || item?.productId || item?.id;
  return String(typeof id === "object" ? id?._id || "" : id || "");
}

function getCartCategories(items) {
  return new Set(
    (items || [])
      .map((item) =>
        getCategory({
          category: item?.product?.category,
          name: item?.product?.title || item?.product?.name || item?.name,
        })
      )
      .filter(Boolean)
  );
}

function getSelection(product, selections) {
  const productId = getProductId(product);
  const variants = getAvailableVariants(product);
  const current = selections[productId];

  const selectedVariant =
    variants.find((variant) => getVariantId(variant) === current?.variantId) ||
    variants.find(
      (variant) =>
        getVariantSize(variant) === current?.size &&
        getVariantColor(variant) === current?.color
    ) ||
    variants[0] ||
    null;

  return {
    variant: selectedVariant,
    size: selectedVariant ? getVariantSize(selectedVariant) : "",
    color: selectedVariant ? getVariantColor(selectedVariant) : "",
  };
}

function getProductPrice(product, selection) {
  return selection?.variant ? getVariantPrice(selection.variant) : 0;
}

export default function ComboOffers({ mode, cartItems = [] }) {
  const dispatch = useDispatch();
  const { user } = useAuth();

  const [combos, setCombos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selections, setSelections] = useState({});
  const [addingComboId, setAddingComboId] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchCombos = async () => {
      try {
        setLoading(true);

        const response = await fetch(`${API_BASE_URL}/combos`);
        const data = await response.json();

        if (!response.ok || data?.success !== true) {
          throw new Error(data?.message || "Unable to fetch combos.");
        }

        const apiCombos = Array.isArray(data.combos) ? data.combos : [];

        const formattedCombos = apiCombos
          .filter(
            (combo) =>
              combo?.isActive !== false &&
              Array.isArray(combo.products) &&
              combo.products.length === 2
          )
          .map((combo) => ({
            ...combo,
            comboId: String(combo._id),
            title: getComboTitle(combo),
            products: combo.products.map((product) => ({
              ...product,
              productId: getProductId(product),
              name: product?.name || "Product",
              image: getProductImage(product),
              variants: Array.isArray(product?.variants)
                ? product.variants
                : [],
            })),
          }));

        if (isMounted) {
          setCombos(formattedCombos);
        }
      } catch (error) {
        console.error("Fetch Combos Error:", error);

        if (isMounted) {
          setCombos([]);
          toast.error(error?.message || "Unable to load combos.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCombos();

    return () => {
      isMounted = false;
    };
  }, []);

  const visibleCombos = useMemo(() => {
    if (mode !== "cart" || !cartItems.length) {
      return combos.map((combo) => ({
        ...combo,
        visibleProducts: combo.products,
      }));
    }

    const idsInCart = new Set(cartItems.map(getCartProductId));
    const categoriesInCart = getCartCategories(cartItems);

    return combos
      .map((combo) => ({
        ...combo,
        visibleProducts: combo.products.filter((product) => {
          const productId = getProductId(product);
          const category = getCategory(product);

          return (
            !idsInCart.has(productId) &&
            (!category || !categoriesInCart.has(category))
          );
        }),
      }))
      .filter((combo) => combo.visibleProducts.length > 0);
  }, [combos, cartItems, mode]);

  const heading =
    mode === "home"
      ? "Shop Combos – More Style, Better Value"
      : "Complete Your Outfit";

  const updateSelection = (product, field, value, combo) => {
    const productId = getProductId(product);
    const variants = getAvailableVariants(product);
    const current = getSelection(product, selections);

    const matchingVariant = variants.find((variant) => {
      const fieldMatches =
        field === "size"
          ? getVariantSize(variant) === value
          : getVariantColor(variant) === value;

      const otherFieldMatches =
        field === "size"
          ? getVariantColor(variant) === current.color
          : getVariantSize(variant) === current.size;

      return fieldMatches && otherFieldMatches;
    });

    const fallbackVariant = variants.find((variant) =>
      field === "size"
        ? getVariantSize(variant) === value
        : getVariantColor(variant) === value
    );

    const selectedVariant = matchingVariant || fallbackVariant;

    if (!selectedVariant) return;

    setSelections((previous) => ({
      ...previous,
      [productId]: {
        variantId: getVariantId(selectedVariant),
        size: getVariantSize(selectedVariant),
        color: getVariantColor(selectedVariant),
      },
    }));

    setAddingComboId((previous) =>
      previous === String(combo._id) ? "" : previous
    );
  };

  const addComboToCart = async (combo, products) => {
    const selectedItems = products.map((product) => ({
      product,
      selection: getSelection(product, selections),
    }));

    const unavailableItem = selectedItems.find(
      ({ product, selection }) =>
        !selection.variant ||
        !getVariantId(selection.variant) ||
        Number(selection.variant.stock) < 1
    );

    if (unavailableItem) {
      toast.error(
        `Please select an available size and colour for ${unavailableItem.product.name}.`
      );
      return;
    }

    setAddingComboId(String(combo._id));

    try {
      if (user) {
        for (const { product, selection } of selectedItems) {
          try {
            await dispatch(
              addToCart({
                variantId: getVariantId(selection.variant),
                quantity: 1,
              })
            ).unwrap();
          } catch (error) {
            toast.error(
              error?.message ||
              `Unable to add ${product.name} to your cart.`
            );
            return;
          }
        }
      } else {
        const updatedCart = getCartItems();

        for (const { product, selection } of selectedItems) {
          const variant = selection.variant;
          const variantId = getVariantId(variant);
          const productId = getProductId(product);
          const size = getVariantSize(variant);
          const color = getVariantColor(variant);
          const stock = Number(variant.stock);

          const existingIndex = updatedCart.findIndex(
            (item) =>
              String(item.variantId || "") === variantId ||
              (String(item.productId || item.id || "") === productId &&
                item.size === size &&
                item.color === color)
          );

          if (
            existingIndex > -1 &&
            Number(updatedCart[existingIndex].quantity || 1) + 1 > stock
          ) {
            toast.error(`Only ${stock} item(s) available for ${product.name}.`);
            return;
          }

          const price = getVariantPrice(variant);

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
              mrp: getVariantMrp(variant),
              name: product.name,
              image: resolveImageUrl(
                variant.variantImages?.[0] || product.image
              ),
              stock,
            });
          }
        }

        setCartItems(updatedCart);
      }

      toast.success(`${getComboTitle(combo)} added to your cart.`);
    } finally {
      setAddingComboId("");
    }
  };

  if (loading) {
    return (
      <section
        id={mode === "home" ? "shop-combos" : undefined}
        className={
          mode === "home"
            ? "border-b border-neutral-100 bg-white py-12 sm:py-16"
            : "mt-8 border-t border-neutral-200 pt-6"
        }
      >
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-neutral-500">
          Loading combos...
        </div>
      </section>
    );
  }

  if (!visibleCombos.length) return null;

  return (
    <section
      id={mode === "home" ? "shop-combos" : undefined}
      className={
        mode === "home"
          ? "border-b border-white/15 bg-[#102A55] py-12 sm:py-16"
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

            const selectedProductsTotal = products.reduce(
              (total, product) =>
                total +
                getProductPrice(product, getSelection(product, selections)),
              0
            );

            const allVariantsAvailable = products.every((product) => {
              const selection = getSelection(product, selections);
              return (
                selection.variant &&
                Number(selection.variant.stock) > 0 &&
                getVariantId(selection.variant)
              );
            });

            return (
              <article
                key={combo.comboId}
                className={`min-w-0 border border-neutral-200 bg-white ${mode === "cart" ? "p-4 sm:p-5" : "p-3 sm:p-4"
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
                    const sizes = [
                      ...new Set(validVariants.map(getVariantSize)),
                    ];
                    const colors = [
                      ...new Set(validVariants.map(getVariantColor)),
                    ];

                    return (
                      <div key={product.productId} className="min-w-0">
                        <Link
                          to={`/product/${product.productId}`}
                          className="block"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            className={`block aspect-[3/4] w-full bg-neutral-100 object-cover object-top ${mode === "cart" ? "mx-auto max-w-[180px]" : ""
                              }`}
                          />
                        </Link>

                        <div className="min-w-0 pt-2">
                          <Link
                            to={`/product/${product.productId}`}
                            className="line-clamp-2 text-[11px] uppercase tracking-wide text-neutral-800 hover:text-[#ED1C24]"
                          >
                            {product.name}
                          </Link>

                          <p className="mt-1 text-[13px] font-medium text-[#ED1C24]">
                            ₹
                            {CURRENCY_FORMATTER.format(
                              getProductPrice(product, selection)
                            )}
                          </p>

                          {mode !== "home" && (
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
                                  disabled={!sizes.length}
                                  className="mt-1 block w-full min-w-0 border border-neutral-300 bg-white px-1.5 py-1.5 text-xs text-neutral-800"
                                >
                                  {!sizes.length && (
                                    <option value="">Unavailable</option>
                                  )}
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
                                  disabled={!colors.length}
                                  className="mt-1 block w-full min-w-0 border border-neutral-300 bg-white px-1.5 py-1.5 text-xs text-neutral-800"
                                >
                                  {!colors.length && (
                                    <option value="">Unavailable</option>
                                  )}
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
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-[10px] uppercase tracking-wide text-neutral-500">
                      Combined price
                    </span>
                    <span className="text-sm font-semibold text-neutral-900">
                      ₹{CURRENCY_FORMATTER.format(selectedProductsTotal)}
                    </span>
                  </div>

                  {mode === "home" ? (
                    <Link
                      to={`/combo/${combo.comboId}`}
                      className="mt-3 inline-flex w-full items-center justify-center bg-[#102A55] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#0A1D3D]"
                    >
                      Shop Combo
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={addingComboId === combo.comboId}
                      onClick={() => addComboToCart(combo, products)}
                      className="mt-3 w-full bg-[#102A55] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#0A1D3D] disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-600"
                    >
                      {addingComboId === combo.comboId
                        ? "Adding..."
                        : "Add Combo to Cart"}
                    </button>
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