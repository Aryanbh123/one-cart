import { useContext } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import CartDrawer from "./components/CartDrawer";
import { shopDataContext } from "./context/ShopContext";
import About from "./pages/about";
import Cart from "./pages/cart";
import Collections from "./pages/collections";
import Contact from "./pages/contact";
import Home from "./pages/home";
import Login from "./pages/login";
import Product from "./pages/product";
import Registration from "./pages/registration";

function App() {
  const { pathname } = useLocation();
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useContext(shopDataContext) || {};

  const isAuthPage =
    pathname === "/login" || pathname === "/signup" || pathname === "/cart";

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/product" element={<Product />} />
        <Route path="/product/:productId" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/signup" element={<Registration />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isAuthPage && (
        <CartDrawer
          isOpen={Boolean(isCartOpen)}
          onClose={() => setIsCartOpen?.(false)}
          items={cartItems || []}
          onUpdateQty={updateCartQty}
          onRemoveItem={removeFromCart}
          onClearCart={clearCart}
        />
      )}
    </>
  );
}

export default App;
