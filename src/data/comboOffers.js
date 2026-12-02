// Temporary preview-only data. Replace with approved backend products and
// variants ({ _id, stock, size, color, price }) before enabling cart additions.
// The current cart supports only regular item prices, so live combos must have
// no combo discount and a comboPrice equal to the selected variant-price sum.
const DEMO_PRODUCTS = {
  tee: {
    productId: "demo-tee",
    name: "Essential Crew T-Shirt",
    category: "t-shirts",
    image: "/images/tee1.jpg",
    price: 1299,
    sizes: ["S", "M", "L", "XL"],
    colors: ["White", "Black", "Navy"],
    variants: [],
    previewOnly: true,
  },
  shirt: {
    productId: "demo-shirt",
    name: "Classic Casual Shirt",
    category: "shirts",
    image: "/images/shirts.avif",
    price: 1699,
    sizes: ["S", "M", "L", "XL"],
    colors: ["White", "Blue", "Olive"],
    variants: [],
    previewOnly: true,
  },
  jeans: {
    productId: "demo-jeans",
    name: "Slim Fit Jeans",
    category: "jeans",
    image: "/images/jeans.avif",
    price: 2499,
    sizes: ["30", "32", "34", "36"],
    colors: ["Blue", "Black", "Grey"],
    variants: [],
    previewOnly: true,
  },
  trousers: {
    productId: "demo-trousers",
    name: "Tailored Trousers",
    category: "trousers",
    image: "/images/pants.avif",
    price: 2199,
    sizes: ["30", "32", "34", "36"],
    colors: ["Black", "Beige", "Navy"],
    variants: [],
    previewOnly: true,
  },
  joggers: {
    productId: "demo-joggers",
    name: "Everyday Joggers",
    category: "joggers",
    image: "/images/joggers.avif",
    price: 1599,
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Grey", "Navy"],
    variants: [],
    previewOnly: true,
  },
};

export const COMBO_OFFERS = [
  {
    comboId: "demo-tee-jeans",
    title: "T-Shirt + Jeans",
    description:
      "An effortless everyday pairing featuring our Essential Crew T-Shirt and Slim Fit Jeans.",
    productIds: ["demo-tee", "demo-jeans"],
    products: [DEMO_PRODUCTS.tee, DEMO_PRODUCTS.jeans],
    comboPrice: 3798,
    discount: 0,
    categories: ["t-shirts", "jeans"],
    active: true,
    previewOnly: true,
  },
  {
    comboId: "demo-shirt-trousers",
    title: "Shirt + Trousers",
    description:
      "A refined smart-casual combination pairing the Classic Casual Shirt with Tailored Trousers.",
    productIds: ["demo-shirt", "demo-trousers"],
    products: [DEMO_PRODUCTS.shirt, DEMO_PRODUCTS.trousers],
    comboPrice: 3898,
    discount: 0,
    categories: ["shirts", "trousers"],
    active: true,
    previewOnly: true,
  },
  {
    comboId: "demo-tee-joggers",
    title: "T-Shirt + Joggers",
    description:
      "A relaxed off-duty set combining the Essential Crew T-Shirt with Everyday Joggers.",
    productIds: ["demo-tee", "demo-joggers"],
    products: [DEMO_PRODUCTS.tee, DEMO_PRODUCTS.joggers],
    comboPrice: 2898,
    discount: 0,
    categories: ["t-shirts", "joggers"],
    active: true,
    previewOnly: true,
  },
  {
    comboId: "demo-shirt-jeans",
    title: "Shirt + Jeans",
    description:
      "A versatile day-to-night look pairing the Classic Casual Shirt with Slim Fit Jeans.",
    productIds: ["demo-shirt", "demo-jeans"],
    products: [DEMO_PRODUCTS.shirt, DEMO_PRODUCTS.jeans],
    comboPrice: 4198,
    discount: 0,
    categories: ["shirts", "jeans"],
    active: true,
    previewOnly: true,
  },
];

export function getComboById(comboId) {
  if (!comboId) return null;
  const target = String(comboId).trim().toLowerCase();
  return (
    COMBO_OFFERS.find(
      (combo) => combo.active && String(combo.comboId).toLowerCase() === target
    ) || null
  );
}

export function getComboProductById(idOrSlug) {
  if (!idOrSlug) return null;
  const target = String(idOrSlug).trim().toLowerCase();
  const match = Object.values(DEMO_PRODUCTS).find(
    (p) => String(p.productId || "").toLowerCase() === target
  );
  if (!match) return null;
  return {
    id: match.productId,
    _id: match.productId,
    slug: match.productId,
    name: match.name,
    brand: "Wearaah",
    category: match.category,
    categoryLabel: match.category,
    price: match.price,
    originalPrice: match.price,
    front: match.image,
    back: match.image,
    gallery: [match.image],
    sizes: match.sizes || [],
    colors: match.colors || [],
    isSoldOut: false,
  };
}
