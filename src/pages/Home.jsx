import { lazy, Suspense, useEffect, useState } from "react";
import HeroBanner from "../components/Home/HeroBanner";
import CategoryStories from "../components/Home/CategoryStories";
import TopProducts from "../components/Home/TopProducts";
import PopularProducts from "../components/Home/PopularProducts";
import JoggersSection from "../components/Home/JoggersSection";
import CategoriesSection from "../components/Home/CategoriesSection";
import HoddiesSection from "../components/Home/HoddiesSection";
import CasualTrousers from "../components/Home/CasualTrousers";
import Blazercoat from "../components/Home/Blazercoat";
import DesignerShirts from "../components/Home/Kurtasets";
import CountdownBanner from "../components/Home/BlackFriday";
import Discount from "../components/Home/Discount";
import Home_FAQ from "../components/FAQ/Home_FAQ";
import ComboOffers from "../components/ComboOffers";
import TrendingCategorie from "../components/Home/TrendingCategorie";
import api from "../components/service/axios";

const WearaahRack = lazy(() => import("../components/Home/WearaahRack"));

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
      <TopProducts />
      {renderFestivalOffer("after-top-products")}
      <CategoriesSection />
      {renderFestivalOffer("after-top-categories")}
      <Discount />
      {renderFestivalOffer("after-trending")}
      <PopularProducts />
      {renderFestivalOffer("after-popular")}
      <ComboOffers mode="home" />
      <JoggersSection />
      {renderFestivalOffer("after-joggers")}
      <TrendingCategorie />
      <Suspense fallback={null}>
        <WearaahRack />
      </Suspense>
      <HoddiesSection />
      {renderFestivalOffer("after-hoodies")}
      <CasualTrousers />
      {renderFestivalOffer("after-trousers")}
      <Blazercoat />
      {renderFestivalOffer("after-blazers")}
      <DesignerShirts />
      {renderFestivalOffer("after-shirts")}
      {renderFestivalOffer("before-faq")}
      <Home_FAQ />
    </>
  );
}
