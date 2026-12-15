import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import { Outlet, useLocation } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import CookieConsentBanner from "./components/common/CookieConsentBanner";

export default function Layout() {
  const location = useLocation();
  
  // Check if the current route should hide header/footer based on state or path
  const shouldHideHeaderFooter = 
    location.pathname === '/order-success' || 
    location.state?.hideLayout === true;
  
  return (
    <Provider store={store}>
      <div className="min-h-screen flex flex-col overflow-x-clip">
        {!shouldHideHeaderFooter && <Header />}
        <main className="flex-1">
          <Outlet />
        </main>
        {!shouldHideHeaderFooter && <Footer />}
        <CookieConsentBanner />
      </div>
    </Provider>
  );
}