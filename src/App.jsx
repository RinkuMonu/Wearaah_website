import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./layout.jsx";
import Home from "./pages/Home";
import "./index.css";
import LoginModal from "./components/Header/Login.jsx";
import ScrollToTop from "./components/Scrolltop.jsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PrivacyPolicy = lazy(() => import("./pages/Privacy.jsx"));
const TermsConditions = lazy(() => import("./pages/Terms.jsx"));
const RefundPolicy = lazy(() => import("./pages/Refund.jsx"));
const UserProfilePage = lazy(() => import("./pages/Userprofile.jsx"));
const Wishlist = lazy(() => import("./pages/Wishlist.jsx"));
const ProductListingPage = lazy(() => import("./components/ProductListingPage.jsx"));
const CheckoutPage = lazy(() => import("./components/Checkout.jsx"));
const AddProductWithVariant = lazy(() =>
  import("./components/admin/addProduct.jsx").then((m) => ({
    default: m.AddProductWithVariant,
  }))
);
const ProductDetailPage = lazy(() => import("./pages/Productdetail.jsx"));
const PartnerPage = lazy(() => import("./pages/Partner.jsx"));
const Faq = lazy(() => import("./pages/Faq.jsx"));
const Kids = lazy(() => import("./pages/Kids.jsx"));
const MensPage = lazy(() => import("./pages/MensPage.jsx"));
const SalePage = lazy(() => import("./pages/SalePage.jsx"));
const NewArrivalsPage = lazy(() => import("./pages/NewArrivalsPage.jsx"));
const BecomeAPartner = lazy(() => import("./pages/BecomeAPartner.jsx"));
const BecomeARider = lazy(() => import("./pages/BecomeARider.jsx"));
const OurStory = lazy(() => import("./pages/OurStory.jsx"));
const StoreLocator = lazy(() => import("./pages/StoreLocator.jsx"));
const ShippingPolicy = lazy(() => import("./pages/ShippingPolicy.jsx"));
const TrackOrder = lazy(() => import("./pages/TrackOrder.jsx"));
const TrackingPartner = lazy(() => import("./pages/TrackingPartner.jsx"));
const ReturnOrder = lazy(() => import("./pages/ReturnOrder.jsx"));
const FranchisePage = lazy(() => import("./pages/FranchisePage.jsx"));
const ContactUs = lazy(() => import("./pages/ContactUs.jsx"));
const ComboDetailPage = lazy(() => import("./pages/ComboDetailPage.jsx"));
const OrderSuccess = lazy(() => import("./components/OrderSuccess.jsx"));
const ReviewPage = lazy(() => import("./components/Reviewpage.jsx"));
const SearchProductPage = lazy(() => import("./components/SearchProductPage.jsx"));
const CartPage = lazy(() => import("./pages/Cart.jsx"));
const OutfitDetailsPage = lazy(() => import("./pages/OutfitDetailsPage.jsx"));
const ShopTheLookPage = lazy(() => import("./pages/ShopTheLookPage.jsx"));
const GoogleCallback = lazy(() => import("./pages/GoogleCallback.jsx"));
const PaymentInfo = lazy(() => import("./pages/PaymentInfo.jsx"));
const FranchiseOpportunityPage = lazy(() => import("./pages/FranchiseOpportunityPage.jsx"));
const CombosPage = lazy(() => import("./pages/CombosPage.jsx"));
const RecentlyViewedPage = lazy(() => import("./pages/RecentlyViewedPage.jsx"));

function RouteFallback() {
  return (
    <div className="min-h-[60vh] bg-[#F7F6F2] flex items-center justify-center">
      <div className="h-9 w-9 border-3 border-[#102A55] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// Keep QueryClient singleton outside component to avoid cache loss on re-renders
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ScrollToTop />
      <ToastContainer
        position="top-right"
        style={{
          top: "8rem",
          right: "1rem",
          left: "auto",
          width: "min(320px, calc(100vw - 2rem))",
        }}
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover={false}
        theme="dark"
      />
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route
            path="login"
            element={
              <LoginModal
                isOpen={true}
                onClose={() =>
                  window.history.length > 1
                    ? window.history.back()
                    : (window.location.href = "/")
                }
              />
            }
          />
          <Route path="auth/google/callback" element={<GoogleCallback />} />
          <Route path="userprofile" element={<UserProfilePage />} />
          <Route path="reviews" element={<ReviewPage />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="productlist" element={<ProductListingPage />} />
          <Route path="productSearch" element={<SearchProductPage />} />
          <Route path="productdetail" element={<ProductDetailPage />} />
          <Route path="product/:id" element={<ProductDetailPage />} />
          <Route path="combo/:comboId" element={<ComboDetailPage />} />
          <Route path="combos" element={<CombosPage />} />
          <Route path="recently-viewed" element={<RecentlyViewedPage />} />
          <Route path="outfit/:outfitId" element={<OutfitDetailsPage />} />
          <Route path="shop-the-look" element={<ShopTheLookPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="payment-info" element={<PaymentInfo />} />
          <Route path="secure-payments" element={<PaymentInfo />} />
          <Route path="privacy" element={<PrivacyPolicy />} />
          <Route path="terms" element={<TermsConditions />} />
          <Route path="refund" element={<RefundPolicy />} />
          <Route path="shipping-policy" element={<ShippingPolicy />} />
          <Route path="our-story" element={<OurStory />} />
          <Route path="ourstory" element={<OurStory />} />
          <Route path="about" element={<OurStory />} />
          <Route path="store-locator" element={<StoreLocator />} />
          <Route path="storelocator" element={<StoreLocator />} />
          <Route path="add" element={<AddProductWithVariant />} />
          <Route path="partner" element={<PartnerPage />} />
          <Route path="faq" element={<Faq />} />
          <Route path="kids" element={<Kids />} />
          <Route path="pages/kids" element={<Kids />} />
          <Route path="mens" element={<MensPage />} />
          <Route path="mens/:categorySlug" element={<MensPage />} />
          <Route path="pages/mens" element={<MensPage />} />
          <Route path="pages/mens/:categorySlug" element={<MensPage />} />
          <Route path="new-arrivals" element={<NewArrivalsPage />} />
          <Route path="new-arrivals/:categorySlug" element={<NewArrivalsPage />} />
          <Route path="pages/new-arrivals" element={<NewArrivalsPage />} />
          <Route path="pages/new-arrivals/:categorySlug" element={<NewArrivalsPage />} />
          <Route path="sale" element={<SalePage />} />
          <Route path="sale/:categorySlug" element={<SalePage />} />
          <Route path="pages/sale" element={<SalePage />} />
          <Route path="pages/sale/:categorySlug" element={<SalePage />} />
          <Route path="track-order" element={<TrackOrder />} />
          <Route path="pages/track-order" element={<TrackOrder />} />
          <Route path="order-status" element={<TrackOrder />} />
          <Route path="tracking-partner" element={<TrackingPartner />} />
          <Route path="return-order" element={<ReturnOrder />} />
          <Route path="pages/return-order" element={<ReturnOrder />} />
          <Route path="becomeapartner" element={<BecomeAPartner />} />
          <Route path="becomearider" element={<BecomeARider />} />
          <Route path="franchise" element={<FranchisePage />} />
          <Route path="franchise-opportunity" element={<FranchiseOpportunityPage />} />
          <Route path="become-a-franchise" element={<FranchisePage />} />
          <Route path="become-a-franchise-partner" element={<FranchisePage />} />
          <Route path="pages/franchise" element={<FranchisePage />} />
          <Route path="contact-us" element={<ContactUs />} />
          <Route path="contact" element={<ContactUs />} />
          <Route path="pages/contact-us" element={<ContactUs />} />
          <Route path="order-success" element={<OrderSuccess />} />
          <Route
            path="*"
            element={
              <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-20">
                <span className="text-xs uppercase tracking-widest text-[#102A55] font-semibold mb-2">Error 404</span>
                <h1 className="text-6xl md:text-8xl font-serif text-[#102A55] font-bold mb-4">404</h1>
                <p className="text-lg text-neutral-500 max-w-md mb-8">
                  The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
                </p>
                <a
                  href="/"
                  className="inline-flex items-center px-8 py-3 bg-[#102A55] text-white text-xs uppercase tracking-wider font-semibold rounded-none hover:bg-[#0A1D3D] transition-colors duration-300"
                >
                  Return to Home
                </a>
              </div>
            }
          />
        </Route>
      </Routes>
      </Suspense>
    </QueryClientProvider>
  );
}

export default App;
