import axios from "axios";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { PRODUCTS as FALLBACK_PRODUCTS } from "../data/products";
import { authDataContext } from "./authContext";

// eslint-disable-next-line react-refresh/only-export-components
export const shopDataContext = createContext();

const CART_STORAGE_KEY = "onecart_bag_v1";
const WISHLIST_STORAGE_KEY = "onecart_wishlist_v1";

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const normalizeApiProduct = (item) => {
  const images = [item.image1, item.image2, item.image3, item.image4].filter(
    Boolean
  );
  return {
    id: item._id,
    name: item.name,
    description:
      item.description ||
      "Thoughtfully tailored everyday essential crafted for enduring comfort.",
    category: item.category,
    subCategory: item.subCategory,
    price: Number(item.price),
    originalPrice: item.originalPrice ? Number(item.originalPrice) : null,
    rating: 4.8,
    reviews: 24,
    badge: item.badge || (item.bestseller ? "Bestseller" : ""),
    bestseller: Boolean(item.bestseller),
    image: item.image1,
    images: images.length > 0 ? images : [item.image1].filter(Boolean),
    sizes: Array.isArray(item.sizes) && item.sizes.length > 0 ? item.sizes : ["M"],
    date: item.date || Date.now(),
  };
};

const enrichFallback = (item) => ({
  ...item,
  description:
    item.description ||
    "Crafted with breathable natural fibers, clean tailoring, and reinforced seams built for effortless everyday styling.",
  images: item.images || [item.image],
  bestseller: item.badge === "Bestseller",
});

function ShopContext({ children }) {
  const { serverUrl } = useContext(authDataContext) || {};
  const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";

  const [products, setProducts] = useState(() =>
    FALLBACK_PRODUCTS.map(enrichFallback)
  );
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartItems, setCartItems] = useState(() =>
    readStorage(CART_STORAGE_KEY, [])
  );
  const [wishlist, setWishlist] = useState(() =>
    readStorage(WISHLIST_STORAGE_KEY, [])
  );
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const res = await axios.get(`${apiBase}/api/product/list`);
      const apiProducts = (res.data?.products || []).map(normalizeApiProduct);
      if (apiProducts.length > 0) {
        setProducts(apiProducts);
      }
    } catch {
      // Keep curated fallback catalog if backend is offline or empty
    } finally {
      setLoadingProducts(false);
    }
  }, [apiBase]);

  useEffect(() => {
    let active = true;
    axios
      .get(`${apiBase}/api/product/list`)
      .then((res) => {
        if (!active) return;
        const apiProducts = (res.data?.products || []).map(normalizeApiProduct);
        if (apiProducts.length > 0) {
          setProducts(apiProducts);
        }
      })
      .catch(() => {
        // Keep curated fallback catalog if backend is offline or empty
      });

    return () => {
      active = false;
    };
  }, [apiBase]);

  const addToCart = useCallback((product, size, quantity = 1) => {
    const chosenSize = size || product.sizes?.[0] || "M";
    const qtyToAdd = Math.max(1, Number(quantity) || 1);

    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.id === product.id && item.size === chosenSize
      );
      if (existing) {
        return prev.map((item) =>
          item.id === product.id && item.size === chosenSize
            ? { ...item, qty: item.qty + qtyToAdd }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size: chosenSize,
          qty: qtyToAdd,
        },
      ];
    });
  }, []);

  const updateCartQty = useCallback((id, size, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id && item.size === size
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((id, size) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.id === id && item.size === size))
    );
  }, []);

  const updateCartItemSize = useCallback((id, oldSize, newSize) => {
    if (!newSize || oldSize === newSize) return;
    setCartItems((prev) => {
      const target = prev.find((i) => i.id === id && i.size === oldSize);
      if (!target) return prev;
      const existingNew = prev.find((i) => i.id === id && i.size === newSize);

      if (existingNew) {
        return prev
          .filter((i) => !(i.id === id && i.size === oldSize))
          .map((i) =>
            i.id === id && i.size === newSize
              ? { ...i, qty: i.qty + target.qty }
              : i
          );
      }

      return prev.map((i) =>
        i.id === id && i.size === oldSize ? { ...i, size: newSize } : i
      );
    });
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const value = {
    products,
    loadingProducts,
    fetchProducts,
    searchQuery,
    setSearchQuery,
    cartItems,
    cartCount,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateCartQty,
    updateCartItemSize,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
  };

  return (
    <shopDataContext.Provider value={value}>
      {children}
    </shopDataContext.Provider>
  );
}

export default ShopContext;
