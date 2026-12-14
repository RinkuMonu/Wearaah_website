import React, { useMemo } from "react";

const SUBCATEGORY_MAP = {
  all: [
    { id: "all", label: "All" },
    { id: "t-shirts", label: "T-Shirts" },
    { id: "shirts", label: "Shirts" },
    { id: "jeans", label: "Jeans" },
    { id: "trousers", label: "Trousers" },
    { id: "formal-wear", label: "Formal Wear" },
    { id: "blazers", label: "Blazers & Coats" },
    { id: "jackets", label: "Jackets" },
    { id: "joggers", label: "Lowers" },
    { id: "hoodies", label: "Hoodie" },
    { id: "sweaters", label: "Sweaters" },
    { id: "shorts", label: "Shorts" },
  ],
  "t-shirts": [
    { id: "all", label: "All" },
    { id: "oversized", label: "Oversized" },
    { id: "printed", label: "Printed" },
    { id: "plain", label: "Plain" },
    { id: "polo", label: "Polo" },
    { id: "slim-fit", label: "Slim Fit" },
    { id: "crew-neck", label: "Crew Neck" },
  ],
  shirts: [
    { id: "all", label: "All" },
    { id: "casual-shirts", label: "Casual Shirts" },
    { id: "formal-shirts", label: "Formal Shirts" },
    { id: "printed-shirts", label: "Printed Shirts" },
    { id: "linen-shirts", label: "Linen Shirts" },
    { id: "checks", label: "Checks" },
    { id: "kurtas", label: "Kurtas" },
  ],
  jeans: [
    { id: "all", label: "All" },
    { id: "slim-fit", label: "Slim Fit" },
    { id: "straight-fit", label: "Straight Fit" },
    { id: "relaxed-fit", label: "Relaxed Fit" },
    { id: "baggy-jeans", label: "Baggy Jeans" },
    { id: "skinny-fit", label: "Skinny Fit" },
    { id: "loose-fit", label: "Loose Fit" },
  ],
  trousers: [
    { id: "all", label: "All" },
    { id: "formal-trousers", label: "Formal Trousers" },
    { id: "casual-trousers", label: "Casual Trousers" },
    { id: "chinos", label: "Chinos" },
    { id: "cargo-trousers", label: "Cargo Trousers" },
  ],
  "formal-wear": [
    { id: "all", label: "All" },
    { id: "blazers-suits", label: "Blazers & Suits" },
    { id: "formal-trousers", label: "Formal Trousers" },
    { id: "formal-shirts", label: "Formal Shirts" },
  ],
  blazers: [
    { id: "all", label: "All" },
    { id: "blazers", label: "Blazers" },
    { id: "suits-tuxedos", label: "Suits & Tuxedos" },
    { id: "coats", label: "Coats" },
  ],
  jackets: [
    { id: "all", label: "All" },
    { id: "hooded-jackets", label: "Hooded Jackets" },
    { id: "denim-shackets", label: "Denim & Shackets" },
  ],
  joggers: [
    { id: "all", label: "All" },
    { id: "cargo-joggers", label: "Cargo Joggers" },
    { id: "track-pants", label: "Track Pants" },
    { id: "cotton-joggers", label: "Cotton Joggers" },
  ],
  sweaters: [
    { id: "all", label: "All" },
    { id: "crewneck", label: "Crewneck" },
    { id: "pullover", label: "Pullover" },
    { id: "half-zip", label: "Half-Zip" },
  ],
  shorts: [
    { id: "all", label: "All" },
    { id: "chino-shorts", label: "Chino Shorts" },
    { id: "sweat-shorts", label: "Sweat Shorts" },
    { id: "cargo-shorts", label: "Cargo Shorts" },
  ],
};

function textOf(p) {
  return `${p.name || ""} ${p.description || ""} ${p.fit || ""} ${p.style || ""} ${p.material || ""} ${p.category || ""}`.toLowerCase();
}

export function matchesSubcategory(product, selectedCategory, subId) {
  if (!subId || subId === "all") return true;
  const raw = textOf(product);
  const name = (product.name || "").toLowerCase();
  const cat = (product.category || "").toLowerCase();
  const fit = (product.fit || "").toLowerCase();

  if (selectedCategory === "all") {
    switch (subId) {
      case "t-shirts":
        return cat === "t-shirts" || cat === "tshirt" || name.includes("t-shirt") || name.includes("tee");
      case "shirts":
        return (cat === "shirts" || cat === "shirt" || name.includes("shirt")) && !name.includes("t-shirt") && !name.includes("sweatshirt") && !name.includes("shacket");
      case "jeans":
        return (
          (cat === "jeans" || cat === "denim" || name.includes("jeans") || name.includes("denim")) &&
          !/\b(shirt|t-shirt|tshirt|tee|jacket|shacket|hoodie|blazer|coat)\b/.test(name)
        );
      case "trousers":
        return cat === "trousers" || name.includes("trouser") || name.includes("chinos") || (name.includes("pant") && !name.includes("track pant"));
      case "formal-wear":
        return cat === "formal-wear" || cat === "trousers" || cat === "blazers" || name.includes("formal") || name.includes("suit") || name.includes("blazer") || name.includes("trouser");
      case "blazers":
        return cat === "blazers" || cat === "suits" || name.includes("blazer") || name.includes("suit") || name.includes("tuxedo") || name.includes("coat");
      case "jackets":
        return (cat === "jackets" || name.includes("jacket") || name.includes("shacket") || name.includes("hoodie") || name.includes("sweatshirt"));
      case "joggers":
        return cat === "joggers" || name.includes("jogger") || name.includes("track pant") || name.includes("lower");
      case "hoodies":
        return cat === "hoodies" || cat === "hoodies-sweatshirts" || name.includes("hoodie");
      case "sweaters":
        return cat === "sweaters" || name.includes("sweater") || name.includes("knit") || name.includes("pullover");
      case "shorts":
        return cat === "shorts" || name.includes("shorts");
      default:
        return true;
    }
  }

  switch (subId) {
    // T-Shirts
    case "oversized":
      return fit.includes("oversized") || fit.includes("boxy") || name.includes("oversized");
    case "printed":
      return raw.includes("printed") || raw.includes("print") || raw.includes("graphic") || raw.includes("striped");
    case "plain":
      return raw.includes("solid") || raw.includes("plain") || raw.includes("minimal") || (!raw.includes("printed") && !raw.includes("graphic") && !raw.includes("striped") && !raw.includes("polo"));
    case "polo":
      return name.includes("polo") || raw.includes("polo collar");
    case "crew-neck":
      return raw.includes("crew");
    case "slim-fit":
      return fit.includes("slim") || name.includes("slim");

    // Shirts
    case "casual-shirts":
      return !name.includes("formal") && !name.includes("kurta") && !name.includes("evening") && !name.includes("french cuff");
    case "formal-shirts":
      return raw.includes("formal") || raw.includes("oxford") || raw.includes("silk") || raw.includes("french cuff") || raw.includes("egyptian cotton") || raw.includes("office");
    case "printed-shirts":
      return raw.includes("printed") || raw.includes("resort") || raw.includes("botanical") || raw.includes("palm") || raw.includes("hawaiian");
    case "linen-shirts":
      return raw.includes("linen") || raw.includes("flax");
    case "checks":
      return raw.includes("check") || raw.includes("gingham") || raw.includes("plaid");
    case "kurtas":
      return name.includes("kurta");

    // Jeans
    case "straight-fit":
      return fit.includes("straight") || name.includes("straight");
    case "relaxed-fit":
      return fit.includes("relaxed") || name.includes("relaxed");
    case "baggy-jeans":
      return fit.includes("baggy") || fit.includes("wide leg") || name.includes("baggy");
    case "skinny-fit":
      return fit.includes("skinny") || name.includes("skinny");
    case "loose-fit":
      return fit.includes("loose") || fit.includes("skater") || name.includes("loose");

    // Trousers & Formal Wear
    case "formal-trousers":
      return (cat === "trousers" || name.includes("trouser") || name.includes("pant")) && (raw.includes("formal") || raw.includes("wool") || raw.includes("pleated") || raw.includes("tailored") || raw.includes("sartorial"));
    case "casual-trousers":
      return (cat === "trousers" || name.includes("trouser") || name.includes("pant")) && (raw.includes("cotton") || raw.includes("linen") || raw.includes("drawstring") || raw.includes("casual") || raw.includes("chino"));
    case "chinos":
      return raw.includes("chino");
    case "cargo-trousers":
      return raw.includes("cargo");
    case "blazers-suits":
      return cat === "blazers" || cat === "suits" || name.includes("blazer") || name.includes("suit") || name.includes("tuxedo") || name.includes("coat");

    // Blazers & Outerwear
    case "blazers":
      return name.includes("blazer");
    case "suits-tuxedos":
      return name.includes("suit") || name.includes("tuxedo");
    case "coats":
      return name.includes("coat");

    // Jackets
    case "hooded-jackets":
      return name.includes("hood") || name.includes("zip");
    case "denim-shackets":
      return name.includes("denim") || name.includes("shacket");

    // Joggers
    case "cargo-joggers":
      return name.includes("cargo");
    case "track-pants":
      return name.includes("track pant");
    case "cotton-joggers":
      return raw.includes("cotton") && name.includes("jogger");

    // Sweaters
    case "crewneck":
      return name.includes("crewneck");
    case "pullover":
      return name.includes("pullover");
    case "half-zip":
      return name.includes("half-zip");

    // Shorts
    case "chino-shorts":
      return name.includes("chino");
    case "sweat-shorts":
      return name.includes("sweat");
    case "cargo-shorts":
      return name.includes("cargo");

    default:
      return true;
  }
}

export default function CategorySubNav({
  selectedCategory = "all",
  products = [],
  selectedSubcategory = "all",
  onSelectSubcategory,
}) {
  const chips = useMemo(() => {
    const definitions = SUBCATEGORY_MAP[selectedCategory] || SUBCATEGORY_MAP.all;
    if (!definitions || !products.length) return [];

    return definitions.filter((chip) => {
      if (chip.id === "all") return true;
      return products.some((p) => matchesSubcategory(p, selectedCategory, chip.id));
    });
  }, [selectedCategory, products]);

  // Don't render if only "All" is available
  if (chips.length <= 1) return null;

  return (
    <div
      aria-label="Category styles navigation"
      className="mb-5 -mx-1 px-1 overflow-x-auto no-scrollbar scroll-smooth"
    >
      <div className="flex items-center gap-2 min-w-max py-0.5">
        {chips.map((chip) => {
          const isActive = selectedSubcategory === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => onSelectSubcategory(chip.id)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-medium tracking-wide border transition-colors cursor-pointer ${
                isActive
                  ? "bg-white text-[#0B2868] border-white font-semibold shadow-sm"
                  : "bg-white/10 text-white border-white/25 hover:bg-white/20"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
