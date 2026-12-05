export const OUTFIT_LOOKS = [
  {
    id: "tv-jeans",
    videoUrl: "/video/jeans-video.mp4.mp4",
    poster: "/images/jeans.jpg",
    title: "The Modern Denim Edit",
    description:
      "A clean, considered pairing built around everyday denim and an easy-to-style shirt.",
    productIds: ["m-109", "m-112"],
  },
  {
    id: "tv-tshirts",
    videoUrl: "/video/tshirt-video.mp4.mp4",
    poster: "/images/tee1.jpg",
    title: "Off-Duty, Done Right",
    description:
      "A relaxed T-shirt and jogger combination made for effortless everyday movement.",
    productIds: ["m-115", "m-104"],
  },
  {
    id: "tv-formal",
    videoUrl: "/video/formal-video.mp4",
    poster: "/images/3.jpg",
    title: "The Refined Workday",
    description:
      "A sharp checked shirt and tailored trouser pairing for a polished, modern look.",
    productIds: ["m-136", "m-117"],
  },
  {
    id: "tv-sweaters",
    videoUrl: "/video/sweater-video.mp4",
    poster: "/images/1.jpg",
    title: "Layered for the Season",
    description:
      "A fine-knit sweater meets classic denim for a versatile cool-weather outfit.",
    productIds: ["m-127", "m-110"],
  },
];

export function getOutfitLookById(outfitId) {
  return OUTFIT_LOOKS.find((look) => look.id === outfitId) || null;
}
