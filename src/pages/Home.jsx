import { lazy, Suspense, useEffect, useState } from "react";
import HeroBanner from "../components/Home/HeroBanner";
import CategoryStories from "../components/Home/CategoryStories";
import TopProducts from "../components/Home/TopProducts";
import CombosSection from "../components/Home/CombosSection";
import JoggersSection from "../components/Home/JoggersSection";
import CategoriesSection from "../components/Home/CategoriesSection";
import HoddiesSection from "../components/Home/HoddiesSection";
import CasualTrousers from "../components/Home/CasualTrousers";
import Blazercoat from "../components/Home/Blazercoat";
import DesignerShirts from "../components/Home/Kurtasets";
import CountdownBanner from "../components/Home/BlackFriday";
import Home_FAQ from "../components/FAQ/Home_FAQ";
import TrendingCategorie from "../components/Home/TrendingCategorie";
import FranchiseOpportunity from "../components/Home/FranchiseOpportunity";
import RecentlyViewedSection from "../components/Home/RecentlyViewedSection";
import api from "../components/service/axios";

const HangingWardrobeSection = lazy(() =>
  import("../components/Home/HangingWardrobeSection")
);
const CampaignVideoSection = lazy(() =>
  import("../components/Home/CampaignVideoSection")
);

export default function Home() {
  const [festivalOffer, setFestivalOffer] = useState(undefined);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/festival-offer")
      .then((res) => {
        if (!cancelled) {
          setFestivalOffer(res?.data?.offer ?? null);
        }
      })
      .catch(() => {
        // Keep undefined so CountdownBanner uses fallback
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const placement = festivalOffer?.placement || "after-joggers";
  const renderFestivalOffer = (slot) =>
    placement === slot ? <CountdownBanner offer={festivalOffer} /> : null;

  return (
    <>
      <HeroBanner />
      {renderFestivalOffer("after-hero")}
      <CategoryStories />
      {renderFestivalOffer("after-categories-strip")}
      <Suspense fallback={null}>
        <HangingWardrobeSection />
      </Suspense>
      <TopProducts />
      <RecentlyViewedSection />
      {renderFestivalOffer("after-top-products")}
      <CategoriesSection />
      {renderFestivalOffer("after-top-categories")}
      <Suspense fallback={null}>
        <CampaignVideoSection />
      </Suspense>
      {renderFestivalOffer("after-trending")}
      {renderFestivalOffer("after-popular")}
      <CombosSection />
      <JoggersSection />
      {renderFestivalOffer("after-joggers")}
      <TrendingCategorie />
      <HoddiesSection />
      {renderFestivalOffer("after-hoodies")}
      <CasualTrousers />
      {renderFestivalOffer("after-trousers")}
      <Blazercoat />
      {renderFestivalOffer("after-blazers")}
      <DesignerShirts />
      {renderFestivalOffer("after-shirts")}
      {renderFestivalOffer("before-faq")}
      <FranchiseOpportunity />
      <Home_FAQ />
    </>
  );
}
