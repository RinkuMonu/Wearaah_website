import { useLocation, useNavigate } from "react-router-dom";
import CartOffCanvas from "../components/Header/CartOffCanvas.jsx";

export default function CartPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const previousPage = location.state?.from;

  const returnToShopping = () => {
    navigate(
      typeof previousPage === "string" && previousPage !== "/cart"
        ? previousPage
        : "/"
    );
  };

  return (
    <CartOffCanvas
      isOpen={true}
      isFullPage={true}
      onClose={returnToShopping}
    />
  );
}
