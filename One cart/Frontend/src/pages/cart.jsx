import axios from "axios";
import { useContext, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import Footer from "../components/Footer";
import Nav from "../components/Nav";
import { authDataContext } from "../context/authContext";
import { shopDataContext } from "../context/ShopContext";
import { userDataContext } from "../context/UserContext";

const FREE_SHIPPING_THRESHOLD = 999;
const DELIVERY_FEE = 99;
const COUPON_CODE = "ONECART15";
const COUPON_DISCOUNT_RATE = 0.15;

const PAYMENT_OPTIONS = [
  {
    id: "COD",
    label: "Cash on Delivery",
    hint: "Pay with cash or UPI at your doorstep",
    badge: assets.codBadge,
  },
  {
    id: "UPI",
    label: "UPI Instant Pay",
    hint: "GPay, PhonePe, Paytm & BHIM",
    badge: assets.upiBadge,
  },
  {
    id: "Razorpay",
    label: "Cards & Netbanking",
    hint: "Visa, Mastercard, RuPay via Razorpay",
    badge: assets.razorpayBadge,
  },
];

const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function Cart() {
  const navigate = useNavigate();
  const { serverUrl } = useContext(authDataContext) || {};
  const { userData } = useContext(userDataContext) || {};
  const {
    products = [],
    cartItems = [],
    cartCount = 0,
    addToCart,
    updateCartQty,
    updateCartItemSize,
    removeFromCart,
    clearCart,
    wishlist = [],
    toggleWishlist,
  } = useContext(shopDataContext) || {};

  const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";
  const checkoutSectionRef = useRef(null);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponFeedback, setCouponFeedback] = useState(null);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [addressOverrides, setAddressOverrides] = useState({});
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [bagNotice, setBagNotice] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const address = useMemo(() => {
    const fullName = (userData?.name || "").trim();
    const parts = fullName ? fullName.split(/\s+/) : [];
    const defaultFirst = parts[0] || "";
    const defaultLast = parts.slice(1).join(" ");

    return {
      firstName: addressOverrides.firstName ?? defaultFirst,
      lastName: addressOverrides.lastName ?? defaultLast,
      email: addressOverrides.email ?? (userData?.email || ""),
      street: addressOverrides.street ?? "",
      city: addressOverrides.city ?? "",
      state: addressOverrides.state ?? "",
      zipcode: addressOverrides.zipcode ?? "",
      country: addressOverrides.country ?? "India",
      phone: addressOverrides.phone ?? "",
    };
  }, [addressOverrides, userData]);

  const productsById = useMemo(() => {
    const map = new Map();
    for (const item of products) {
      map.set(item.id, item);
    }
    return map;
  }, [products]);

  const enrichedCartItems = useMemo(
    () =>
      cartItems.map((item) => {
        const catalogProduct = productsById.get(item.id);
        const unitPrice = Number(item.price || 0);
        const originalUnitPrice = Math.max(
          Number(catalogProduct?.originalPrice || unitPrice),
          unitPrice
        );
        const discountPct =
          originalUnitPrice > unitPrice
            ? Math.round(
                ((originalUnitPrice - unitPrice) / originalUnitPrice) * 100
              )
            : 0;
        const sizes =
          Array.isArray(catalogProduct?.sizes) && catalogProduct.sizes.length > 0
            ? catalogProduct.sizes
            : [item.size || "M"];

        return {
          ...item,
          category: catalogProduct?.category || "Fashion",
          subCategory: catalogProduct?.subCategory || "Apparel",
          originalPrice: originalUnitPrice,
          discountPct,
          sizes,
          isWishlisted: wishlist.includes(item.id),
        };
      }),
    [cartItems, productsById, wishlist]
  );

  const pricing = useMemo(() => {
    const totalMrp = enrichedCartItems.reduce(
      (sum, item) => sum + item.originalPrice * item.qty,
      0
    );
    const sellingSubtotal = enrichedCartItems.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );
    const productDiscount = Math.max(0, totalMrp - sellingSubtotal);
    const couponDiscount =
      appliedCoupon === COUPON_CODE
        ? Math.round(sellingSubtotal * COUPON_DISCOUNT_RATE)
        : 0;
    const discountedSubtotal = Math.max(0, sellingSubtotal - couponDiscount);
    const qualifiesFreeShipping =
      discountedSubtotal >= FREE_SHIPPING_THRESHOLD;
    const deliveryFee =
      enrichedCartItems.length === 0 || qualifiesFreeShipping
        ? 0
        : DELIVERY_FEE;
    const totalAmount = discountedSubtotal + deliveryFee;
    const totalSavings =
      productDiscount +
      couponDiscount +
      (enrichedCartItems.length > 0 && qualifiesFreeShipping
        ? DELIVERY_FEE
        : 0);
    const remainingForFreeShipping = Math.max(
      0,
      FREE_SHIPPING_THRESHOLD - discountedSubtotal
    );
    const freeShippingProgress = Math.min(
      100,
      Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
    );

    return {
      totalMrp,
      sellingSubtotal,
      productDiscount,
      couponDiscount,
      discountedSubtotal,
      deliveryFee,
      totalAmount,
      totalSavings,
      qualifiesFreeShipping,
      remainingForFreeShipping,
      freeShippingProgress,
    };
  }, [appliedCoupon, enrichedCartItems]);

  const savedWishlistProducts = useMemo(() => {
    const inCartIds = new Set(cartItems.map((item) => item.id));
    return products.filter(
      (product) => wishlist.includes(product.id) && !inCartIds.has(product.id)
    );
  }, [cartItems, products, wishlist]);

  const handleAddressChange = (field, value) => {
    setOrderError("");
    setAddressOverrides((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyCoupon = (rawCode) => {
    const code = (rawCode ?? couponInput).trim().toUpperCase();
    if (!code) {
      setCouponFeedback({
        type: "error",
        text: "Enter a coupon code to apply.",
      });
      return;
    }
    if (code === COUPON_CODE) {
      setAppliedCoupon(COUPON_CODE);
      setCouponInput(COUPON_CODE);
      setCouponFeedback({
        type: "success",
        text: "ONECART15 applied — 15% extra savings unlocked.",
      });
      return;
    }
    setCouponFeedback({
      type: "error",
      text: `Code "${code}" is invalid. Try ONECART15 for 15% off.`,
    });
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon("");
    setCouponInput("");
    setCouponFeedback(null);
  };

  const handleSaveForLater = (item) => {
    if (!item.isWishlisted) {
      toggleWishlist?.(item.id);
    }
    removeFromCart?.(item.id, item.size);
    setBagNotice(`Moved "${item.name}" to your Saved for Later list.`);
  };

  const handleMoveToBag = (product) => {
    const defaultSize = product.sizes?.[0] || "M";
    addToCart?.(product, defaultSize, 1);
    setBagNotice(`Added "${product.name}" (Size ${defaultSize}) back to bag.`);
  };

  const openCheckoutStep = () => {
    if (!userData?.name) {
      navigate("/login");
      return;
    }
    setShowCheckoutForm(true);
    setOrderError("");
    setTimeout(() => {
      checkoutSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  };

  const validateAddress = () => {
    const required = [
      ["firstName", "First name"],
      ["lastName", "Last name"],
      ["email", "Email address"],
      ["phone", "Mobile number"],
      ["street", "Street address"],
      ["city", "City"],
      ["state", "State"],
      ["zipcode", "PIN code"],
    ];

    for (const [key, label] of required) {
      if (!String(address[key] || "").trim()) {
        return `Please enter your ${label}.`;
      }
    }

    if (String(address.phone).replace(/\D/g, "").length < 10) {
      return "Please enter a valid 10-digit mobile number.";
    }
    if (String(address.zipcode).replace(/\D/g, "").length < 5) {
      return "Please enter a valid PIN / Postal code.";
    }
    return "";
  };

  const handlePlaceOrder = async (e) => {
    if (e) e.preventDefault();

    if (!userData?.name) {
      navigate("/login");
      return;
    }

    if (!showCheckoutForm) {
      openCheckoutStep();
      return;
    }

    const validationMessage = validateAddress();
    if (validationMessage) {
      setOrderError(validationMessage);
      checkoutSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }

    try {
      setIsPlacingOrder(true);
      setOrderError("");

      const payload = {
        items: enrichedCartItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          size: item.size,
          qty: item.qty,
        })),
        amount: pricing.totalAmount,
        address,
        paymentMethod,
      };

      const res = await axios.post(`${apiBase}/api/order/place`, payload, {
        withCredentials: true,
      });

      const orderRecord = res.data?.order;
      setPlacedOrder({
        orderId:
          orderRecord?._id || `OC-${Date.now().toString().slice(-6)}`,
        amount: pricing.totalAmount,
        paymentMethod,
        address: { ...address },
        itemCount: cartCount,
        items: enrichedCartItems,
      });
      clearCart?.();
      setAppliedCoupon("");
      setShowCheckoutForm(false);
    } catch (err) {
      if (err?.response?.status === 401) {
        setOrderError("Your session has expired. Please sign in again.");
      } else {
        setOrderError(
          err?.response?.data?.message ||
            "Could not place your order right now. Please try again."
        );
      }
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F1F3F6] text-[#081B20] flex flex-col">
      <Nav />

      <main className="flex-1 w-full px-3 sm:px-5 lg:px-6 py-4 sm:py-5">
        {/* Order Confirmed View */}
        {placedOrder ? (
          <section className="w-full rounded-xl bg-white border border-slate-200 p-5 sm:p-8 shadow-xs">
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-8 space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-lg">
                    ✓
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0D9488]">
                      Order Confirmed
                    </p>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#081B20]">
                      Thank you, {placedOrder.address.firstName}! Your order is placed.
                    </h1>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3 rounded-lg bg-[#F1F3F6] p-4 text-xs sm:text-sm">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Order ID
                    </p>
                    <p className="mt-1 font-mono font-bold text-[#081B20] break-all">
                      {placedOrder.orderId}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Total Paid / Payable
                    </p>
                    <p className="mt-1 font-bold text-[#081B20]">
                      {formatINR(placedOrder.amount)} ({placedOrder.paymentMethod})
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Delivering To
                    </p>
                    <p className="mt-1 font-semibold text-[#081B20]">
                      {placedOrder.address.city}, {placedOrder.address.state}{" "}
                      {placedOrder.address.zipcode}
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {placedOrder.items.map((item) => (
                    <div
                      key={`${item.id}-${item.size}`}
                      className="flex items-center gap-4 p-3.5"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-14 rounded-md object-cover bg-slate-100 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#081B20] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Size: {item.size} &middot; Qty: {item.qty}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-[#081B20]">
                        {formatINR(item.price * item.qty)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/collections"
                    className="rounded-lg bg-[#081B20] px-5 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-white hover:bg-[#0D9488] transition"
                  >
                    Continue Shopping
                  </Link>
                  <Link
                    to="/"
                    className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#081B20] hover:border-[#081B20] transition"
                  >
                    Back to Home
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-xl bg-[#081B20] text-white p-5 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#86D7E5]">
                  Shipping Summary
                </p>
                <p className="text-sm font-semibold">
                  {placedOrder.address.firstName} {placedOrder.address.lastName}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {placedOrder.address.street}
                  <br />
                  {placedOrder.address.city}, {placedOrder.address.state} -{" "}
                  {placedOrder.address.zipcode}
                  <br />
                  {placedOrder.address.country}
                </p>
                <p className="text-xs text-slate-300">
                  Phone: {placedOrder.address.phone}
                </p>
                <div className="pt-3 border-t border-white/15 flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                  <span>Estimated Dispatch: Within 24 hours</span>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <>
            {/* Top Header Strip */}
            <div className="w-full rounded-lg bg-white border border-slate-200 px-4 py-3 mb-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <Link to="/" className="hover:text-[#081B20] font-medium">
                  Home
                </Link>
                <span>/</span>
                <span className="font-semibold text-[#081B20]">
                  Shopping Cart ({cartCount})
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs">
                {userData?.name ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#081B20] px-3 py-1 font-semibold text-white">
                    <span className="h-2 w-2 rounded-full bg-[#86D7E5]" />
                    Deliver to {userData.name}
                  </span>
                ) : (
                  <Link
                    to="/login"
                    className="rounded-md bg-[#F97316] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ea660c] transition"
                  >
                    Sign in for faster checkout
                  </Link>
                )}
                {cartItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => clearCart?.()}
                    className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition cursor-pointer"
                  >
                    Clear Cart
                  </button>
                )}
              </div>
            </div>

            {bagNotice && (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs sm:text-sm font-medium text-teal-900">
                <span>{bagNotice}</span>
                <button
                  type="button"
                  onClick={() => setBagNotice("")}
                  className="text-xs font-bold text-teal-700 hover:text-teal-950 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Empty Bag State */}
            {enrichedCartItems.length === 0 ? (
              <section className="w-full rounded-xl bg-white border border-slate-200 p-8 sm:p-12 text-center shadow-xs">
                <img
                  src={assets.emptyCart}
                  alt="Empty One Cart bag"
                  className="mx-auto h-40 w-40 object-contain"
                />
                <h1 className="mt-4 font-display text-2xl font-bold text-[#081B20]">
                  Your One Cart bag is empty
                </h1>
                <p className="mt-1.5 max-w-md mx-auto text-sm text-slate-500">
                  Looks like you haven&apos;t added any garments yet. Explore our
                  latest Men, Women & Kids collections.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/collections"
                    className="rounded-lg bg-[#081B20] px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-white hover:bg-[#0D9488] transition"
                  >
                    Shop All Collections
                  </Link>
                  <Link
                    to="/"
                    className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#081B20] hover:border-[#081B20] transition"
                  >
                    Back to Home
                  </Link>
                </div>
              </section>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* LEFT COLUMN: Free Shipping Meter, Cart Items, Checkout Form */}
                <div className="lg:col-span-8 space-y-4">
                  {/* Free Shipping Progress Banner */}
                  <div className="rounded-lg bg-white border border-slate-200 px-4 py-3.5 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                      <p className="font-semibold text-[#081B20]">
                        {pricing.qualifiesFreeShipping ? (
                          <span className="text-emerald-700">
                            ✓ Yay! Your order qualifies for FREE Express Delivery
                          </span>
                        ) : (
                          <>
                            Add{" "}
                            <span className="font-bold text-[#F97316]">
                              {formatINR(pricing.remainingForFreeShipping)}
                            </span>{" "}
                            more to unlock{" "}
                            <span className="font-bold">FREE Delivery</span>
                          </>
                        )}
                      </p>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {pricing.freeShippingProgress}% of {formatINR(FREE_SHIPPING_THRESHOLD)}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          pricing.qualifiesFreeShipping
                            ? "bg-emerald-500"
                            : "bg-[#0D9488]"
                        }`}
                        style={{ width: `${pricing.freeShippingProgress}%` }}
                      />
                    </div>
                  </div>

                  {/* Cart Items List */}
                  <div className="rounded-lg bg-white border border-slate-200 shadow-xs overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50/70">
                      <h1 className="font-display text-base sm:text-lg font-bold text-[#081B20]">
                        My Shopping Bag ({cartCount}{" "}
                        {cartCount === 1 ? "Item" : "Items"})
                      </h1>
                      <Link
                        to="/collections"
                        className="text-xs font-bold text-[#0D9488] hover:underline"
                      >
                        + Add more items
                      </Link>
                    </div>

                    <div className="divide-y divide-slate-200">
                      {enrichedCartItems.map((item) => (
                        <article
                          key={`${item.id}-${item.size}`}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
                        >
                          {/* Product Image */}
                          <Link
                            to={`/product/${item.id}`}
                            className="shrink-0 w-24 h-30 sm:w-28 sm:h-34 rounded-lg overflow-hidden bg-slate-100 border border-slate-200"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                          </Link>

                          {/* Product Info + Actions */}
                          <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                  {item.category} &middot; {item.subCategory}
                                </p>
                                <Link
                                  to={`/product/${item.id}`}
                                  className="mt-0.5 block font-semibold text-sm sm:text-base text-[#081B20] hover:text-[#0D9488] transition truncate"
                                >
                                  {item.name}
                                </Link>

                                {/* Price Row */}
                                <div className="mt-2 flex flex-wrap items-baseline gap-2">
                                  <span className="text-base sm:text-lg font-bold text-[#081B20]">
                                    {formatINR(item.price * item.qty)}
                                  </span>
                                  {item.originalPrice > item.price && (
                                    <span className="text-xs text-slate-400 line-through">
                                      {formatINR(item.originalPrice * item.qty)}
                                    </span>
                                  )}
                                  {item.discountPct > 0 && (
                                    <span className="text-xs font-bold text-emerald-700">
                                      {item.discountPct}% off
                                    </span>
                                  )}
                                  <span className="text-[11px] text-slate-500">
                                    ({formatINR(item.price)} each)
                                  </span>
                                </div>
                              </div>

                              <div className="text-left sm:text-right shrink-0">
                                <p className="text-xs font-semibold text-emerald-700">
                                  In Stock
                                </p>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  Delivery in 2-4 days
                                </p>
                              </div>
                            </div>

                            {/* Size Switcher + Qty Stepper + Save / Remove */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <div className="flex flex-wrap items-center gap-3">
                                {/* Size Selector */}
                                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                                  <span>Size:</span>
                                  <select
                                    value={item.size}
                                    onChange={(e) =>
                                      updateCartItemSize?.(
                                        item.id,
                                        item.size,
                                        e.target.value
                                      )
                                    }
                                    aria-label={`Select size for ${item.name}`}
                                    className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-[#081B20] focus:outline-none focus:border-[#081B20] cursor-pointer"
                                  >
                                    {item.sizes.map((sz) => (
                                      <option key={sz} value={sz}>
                                        {sz}
                                      </option>
                                    ))}
                                  </select>
                                </label>

                                {/* Qty Stepper */}
                                <div className="inline-flex items-center rounded-md border border-slate-300 bg-white">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQty?.(
                                        item.id,
                                        item.size,
                                        item.qty - 1
                                      )
                                    }
                                    aria-label={`Decrease quantity for ${item.name}`}
                                    className="h-7 w-7 flex items-center justify-center text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                                  >
                                    −
                                  </button>
                                  <span className="px-2.5 text-xs font-bold text-[#081B20] min-w-7 text-center">
                                    {item.qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQty?.(
                                        item.id,
                                        item.size,
                                        item.qty + 1
                                      )
                                    }
                                    aria-label={`Increase quantity for ${item.name}`}
                                    className="h-7 w-7 flex items-center justify-center text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              {/* Item Action Links */}
                              <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wide">
                                <button
                                  type="button"
                                  onClick={() => handleSaveForLater(item)}
                                  className="inline-flex items-center gap-1.5 text-[#081B20] hover:text-[#0D9488] transition cursor-pointer"
                                >
                                  <img
                                    src={assets.heartIcon}
                                    alt=""
                                    className="h-3.5 w-3.5"
                                  />
                                  Save for Later
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    removeFromCart?.(item.id, item.size)
                                  }
                                  className="inline-flex items-center gap-1.5 text-slate-500 hover:text-rose-600 transition cursor-pointer"
                                >
                                  <img
                                    src={assets.binIcon}
                                    alt=""
                                    className="h-3.5 w-3.5"
                                  />
                                  Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>

                    {/* Sticky Bottom Action Bar on Mobile / Convenience */}
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 border-t border-slate-200 bg-slate-50">
                      <p className="text-xs text-slate-600">
                        Need help sizing? Free 14-day exchanges on every order.
                      </p>
                      {!showCheckoutForm && (
                        <button
                          type="button"
                          onClick={openCheckoutStep}
                          className="rounded-md bg-[#F97316] px-6 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white hover:bg-[#ea660c] transition cursor-pointer"
                        >
                          {userData?.name
                            ? "Proceed to Delivery & Payment"
                            : "Sign in to Checkout"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Delivery Address & Payment Method Form */}
                  {showCheckoutForm && (
                    <section
                      ref={checkoutSectionRef}
                      className="rounded-lg bg-white border border-slate-200 shadow-xs overflow-hidden"
                    >
                      <div className="bg-[#081B20] text-white px-4 py-3 flex items-center justify-between">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#86D7E5]">
                            Step 2 &middot; Fast Checkout
                          </p>
                          <h2 className="font-display text-base sm:text-lg font-bold">
                            Delivery Address &amp; Payment Method
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowCheckoutForm(false)}
                          className="text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                        >
                          Collapse
                        </button>
                      </div>

                      <form
                        onSubmit={handlePlaceOrder}
                        className="p-4 sm:p-5 space-y-5"
                      >
                        {orderError && (
                          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-medium text-rose-800 flex items-center justify-between gap-3">
                            <span>{orderError}</span>
                            {orderError.includes("sign in") && (
                              <Link
                                to="/login"
                                className="shrink-0 rounded-md bg-rose-700 px-3 py-1.5 text-xs font-bold text-white"
                              >
                                Sign In
                              </Link>
                            )}
                          </div>
                        )}

                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                            Contact &amp; Delivery Address
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                First Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={address.firstName}
                                onChange={(e) =>
                                  handleAddressChange("firstName", e.target.value)
                                }
                                placeholder="Aryan"
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#081B20]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Last Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={address.lastName}
                                onChange={(e) =>
                                  handleAddressChange("lastName", e.target.value)
                                }
                                placeholder="Sharma"
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#081B20]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Email Address *
                              </label>
                              <input
                                type="email"
                                required
                                value={address.email}
                                onChange={(e) =>
                                  handleAddressChange("email", e.target.value)
                                }
                                placeholder="you@example.com"
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#081B20]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                10-Digit Mobile Number *
                              </label>
                              <input
                                type="tel"
                                required
                                value={address.phone}
                                onChange={(e) =>
                                  handleAddressChange("phone", e.target.value)
                                }
                                placeholder="9876543210"
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#081B20]"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                House No, Street &amp; Area *
                              </label>
                              <input
                                type="text"
                                required
                                value={address.street}
                                onChange={(e) =>
                                  handleAddressChange("street", e.target.value)
                                }
                                placeholder="Flat 402, MG Road, Indiranagar"
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#081B20]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                City *
                              </label>
                              <input
                                type="text"
                                required
                                value={address.city}
                                onChange={(e) =>
                                  handleAddressChange("city", e.target.value)
                                }
                                placeholder="Bengaluru"
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#081B20]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                State *
                              </label>
                              <input
                                type="text"
                                required
                                value={address.state}
                                onChange={(e) =>
                                  handleAddressChange("state", e.target.value)
                                }
                                placeholder="Karnataka"
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#081B20]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                PIN Code *
                              </label>
                              <input
                                type="text"
                                required
                                value={address.zipcode}
                                onChange={(e) =>
                                  handleAddressChange("zipcode", e.target.value)
                                }
                                placeholder="560038"
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#081B20]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Country
                              </label>
                              <input
                                type="text"
                                value={address.country}
                                onChange={(e) =>
                                  handleAddressChange("country", e.target.value)
                                }
                                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-[#081B20]"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Payment Options */}
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                            Select Payment Method
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {PAYMENT_OPTIONS.map((option) => {
                              const selected = paymentMethod === option.id;
                              return (
                                <button
                                  key={option.id}
                                  type="button"
                                  onClick={() => setPaymentMethod(option.id)}
                                  className={`rounded-lg border p-3 text-left transition cursor-pointer ${
                                    selected
                                      ? "border-[#081B20] bg-teal-50/50 ring-1 ring-[#081B20]"
                                      : "border-slate-200 bg-white hover:border-slate-300"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <img
                                      src={option.badge}
                                      alt={option.label}
                                      className="h-6 object-contain"
                                    />
                                    <span
                                      className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                                        selected
                                          ? "border-[#081B20] bg-[#081B20]"
                                          : "border-slate-300"
                                      }`}
                                    >
                                      {selected && (
                                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                      )}
                                    </span>
                                  </div>
                                  <p className="mt-2 text-xs font-bold text-[#081B20]">
                                    {option.label}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-slate-500">
                                    {option.hint}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                          <div className="text-xs text-slate-600">
                            Order Total:{" "}
                            <span className="text-base font-bold text-[#081B20]">
                              {formatINR(pricing.totalAmount)}
                            </span>
                          </div>
                          <button
                            type="submit"
                            disabled={isPlacingOrder}
                            className="rounded-lg bg-[#F97316] px-7 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-white hover:bg-[#ea660c] disabled:opacity-60 transition cursor-pointer"
                          >
                            {isPlacingOrder
                              ? "Placing Order..."
                              : `Confirm & Place Order • ${formatINR(
                                  pricing.totalAmount
                                )}`}
                          </button>
                        </div>
                      </form>
                    </section>
                  )}
                </div>

                {/* RIGHT STICKY COLUMN: Coupon + Price Breakdown + Trust Badges */}
                <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
                  {/* Coupon Card */}
                  <div className="rounded-lg bg-white border border-slate-200 p-4 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Coupons &amp; Offers
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon(COUPON_CODE)}
                        className="rounded border border-dashed border-[#0D9488] bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-[#0D9488] hover:bg-teal-100 transition cursor-pointer"
                      >
                        Tap to apply {COUPON_CODE}
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter code (ONECART15)"
                        className="flex-1 min-w-0 rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold uppercase tracking-wide focus:outline-none focus:border-[#081B20]"
                      />
                      {appliedCoupon ? (
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="rounded-md border border-rose-300 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApplyCoupon()}
                          className="rounded-md bg-[#081B20] px-4 py-2 text-xs font-bold text-white hover:bg-[#0D9488] transition cursor-pointer"
                        >
                          Apply
                        </button>
                      )}
                    </div>

                    {couponFeedback && (
                      <p
                        className={`text-xs font-medium ${
                          couponFeedback.type === "success"
                            ? "text-emerald-700"
                            : "text-rose-600"
                        }`}
                      >
                        {couponFeedback.text}
                      </p>
                    )}
                  </div>

                  {/* Flipkart-style Price Details Card */}
                  <div className="rounded-lg bg-white border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Price Details
                      </h2>
                    </div>

                    <div className="p-4 space-y-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">
                          Price ({cartCount} {cartCount === 1 ? "item" : "items"})
                        </span>
                        <span className="font-medium text-[#081B20]">
                          {formatINR(pricing.totalMrp)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">Discount</span>
                        <span className="font-semibold text-emerald-700">
                          − {formatINR(pricing.productDiscount)}
                        </span>
                      </div>

                      {pricing.couponDiscount > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">
                            Coupon ({appliedCoupon})
                          </span>
                          <span className="font-semibold text-emerald-700">
                            − {formatINR(pricing.couponDiscount)}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">Delivery Charges</span>
                        {pricing.deliveryFee === 0 ? (
                          <span className="font-bold text-emerald-700">
                            <span className="line-through text-slate-400 font-normal mr-1.5">
                              {formatINR(DELIVERY_FEE)}
                            </span>
                            FREE
                          </span>
                        ) : (
                          <span className="font-medium text-[#081B20]">
                            {formatINR(pricing.deliveryFee)}
                          </span>
                        )}
                      </div>

                      <div className="border-t border-dashed border-slate-200 pt-3 flex items-center justify-between text-base font-bold text-[#081B20]">
                        <span>Total Amount</span>
                        <span>{formatINR(pricing.totalAmount)}</span>
                      </div>

                      {pricing.totalSavings > 0 && (
                        <p className="rounded-md bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                          You will save {formatINR(pricing.totalSavings)} on
                          this order
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={
                          showCheckoutForm ? handlePlaceOrder : openCheckoutStep
                        }
                        disabled={isPlacingOrder}
                        className="w-full rounded-lg bg-[#F97316] py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-white hover:bg-[#ea660c] disabled:opacity-60 transition cursor-pointer"
                      >
                        {!userData?.name
                          ? "Sign in to Checkout"
                          : showCheckoutForm
                          ? isPlacingOrder
                            ? "Placing Order..."
                            : `Place Order • ${formatINR(pricing.totalAmount)}`
                          : "Place Order"}
                      </button>
                    </div>
                  </div>

                  {/* Trust & Payment Strip */}
                  <div className="rounded-lg bg-white border border-slate-200 p-4 shadow-xs space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="space-y-1">
                        <img
                          src={assets.qualityIcon}
                          alt="Authentic Quality"
                          className="mx-auto h-6 w-6 object-contain"
                        />
                        <p className="text-[11px] font-semibold text-slate-600">
                          100% Authentic
                        </p>
                      </div>
                      <div className="space-y-1">
                        <img
                          src={assets.exchangeIcon}
                          alt="Easy Exchange"
                          className="mx-auto h-6 w-6 object-contain"
                        />
                        <p className="text-[11px] font-semibold text-slate-600">
                          Easy Exchange
                        </p>
                      </div>
                      <div className="space-y-1">
                        <img
                          src={assets.returnIcon}
                          alt="14-Day Return"
                          className="mx-auto h-6 w-6 object-contain"
                        />
                        <p className="text-[11px] font-semibold text-slate-600">
                          14-Day Returns
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-3 flex-wrap">
                      <img
                        src={assets.upiBadge}
                        alt="UPI"
                        className="h-5 object-contain"
                      />
                      <img
                        src={assets.cardBadge}
                        alt="Cards"
                        className="h-5 object-contain"
                      />
                      <img
                        src={assets.razorpayBadge}
                        alt="Razorpay"
                        className="h-5 object-contain"
                      />
                      <img
                        src={assets.codBadge}
                        alt="Cash on Delivery"
                        className="h-5 object-contain"
                      />
                    </div>
                  </div>
                </aside>
              </div>
            )}

            {/* Saved for Later / Wishlist Strip */}
            {savedWishlistProducts.length > 0 && (
              <section className="mt-5 rounded-lg bg-white border border-slate-200 shadow-xs overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#081B20]">
                    Saved for Later ({savedWishlistProducts.length})
                  </h2>
                  <Link
                    to="/collections"
                    className="text-xs font-bold text-[#0D9488] hover:underline"
                  >
                    Browse Catalog
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 divide-x divide-y divide-slate-100">
                  {savedWishlistProducts.map((product) => (
                    <div
                      key={product.id}
                      className="p-3.5 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <Link
                          to={`/product/${product.id}`}
                          className="block aspect-4/5 rounded-md overflow-hidden bg-slate-100"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </Link>
                        <Link
                          to={`/product/${product.id}`}
                          className="mt-2 block text-xs sm:text-sm font-semibold text-[#081B20] truncate hover:text-[#0D9488]"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 text-sm font-bold text-[#081B20]">
                          {formatINR(product.price)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleMoveToBag(product)}
                        className="w-full rounded-md bg-[#081B20] py-2 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-[#0D9488] transition cursor-pointer"
                      >
                        Move to Bag
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Cart;
