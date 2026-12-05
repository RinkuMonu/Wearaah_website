import React from "react";
import { Link } from "react-router-dom";

const STORY_CATEGORIES = [
  {
    name: "JEANS",
    tag: "DENIM",
    image: "/images/category-jeans-denim-details.png",
    link: "/mens?category=jeans",
    isHot: true,
  },
  {
    name: "SHIRTS",
    tag: "CASUAL",
    image: "/images/category-shirts-piped-blue-side.png",
    link: "/mens?category=shirts",
  },
  {
    name: "FORMAL WEAR",
    tag: "OFFICE",
    image: "/images/category-formal-light-blue-dress-shirt.png",
    link: "/mens?category=formal-wear",
  },
  {
    name: "BLAZERS",
    tag: "SUITS",
    image: "/images/category-blazers-wearaah-collection.jpeg",
    link: "/mens?category=blazers",
  },
  {
    name: "NEW IN",
    tag: "FRESH",
    image: "/images/category-new-in-sporty-tee.png",
    link: "/new-arrivals",
    isNew: true,
  },
  {
    name: "50% OFF",
    tag: "DEALS",
    image: "/images/category-sale-black-w-logo-hoodie.png",
    link: "/sale?discount=50",
    isSale: true,
  },
];

export default function CategoryStories() {
  return (
    <section className="bg-white border-b border-neutral-200 py-4 sm:py-6 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-start lg:justify-center gap-4 sm:gap-6 lg:gap-8 overflow-x-auto no-scrollbar scroll-smooth py-1">
          {STORY_CATEGORIES.map((item) => (
            <Link
              key={item.name}
              to={item.link}
              className="flex flex-col items-center group shrink-0 min-w-[56px] min-h-[44px]"
            >
              <div className="relative p-[2.5px] rounded-full bg-gradient-to-tr from-neutral-300 via-neutral-200 to-neutral-400 group-hover:from-[#ED1C24] group-hover:to-[#000000] transition-all duration-300 shadow-sm group-hover:shadow-md">
                <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full overflow-hidden p-0.5 bg-white">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.src = "/images/1.jpg";
                    }}
                  />
                </div>
                {item.isHot && (
                  <span className="absolute -top-1 -right-1 bg-[#ED1C24] text-white text-[9px] font-normal uppercase px-1.5 py-0.5 rounded-full tracking-wider shadow-xs">
                    HOT
                  </span>
                )}
                {item.isSale && (
                  <span className="absolute -top-1 -right-1 bg-black text-white text-[9px] font-normal uppercase px-1.5 py-0.5 rounded-full tracking-wider shadow-xs">
                    SALE
                  </span>
                )}
              </div>
              <span className="mt-2 text-[10px] sm:text-xs font-normal uppercase tracking-wider text-neutral-800 group-hover:text-black transition-colors text-center">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
