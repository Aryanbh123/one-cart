import { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  FiCheck,
  FiChevronRight,
  FiMapPin,
  FiShoppingBag,
  FiTag,
  FiZap,
} from "react-icons/fi";
import { Link, useNavigate, useParams } from "react-router-dom";
import { assets } from "../assets/assets";
import Footer from "../components/Footer";
import Nav from "../components/Nav";
import ProductCard from "../components/ProductCard";
import { shopDataContext } from "../context/ShopContext";

const DETAIL_TABS = [
  {
    id: "details",
    label: "Details & Fit",
    body: "Designed with a tailored yet effortless silhouette for all-day layering. True to size across Men, Women, and Kids measurements.",
  },
  {
    id: "care",
    label: "Fabric & Care",
    body: "Crafted from breathable natural fibers with reinforced stitching. Gentle cold wash or dry clean recommended to preserve texture.",
  },
  {
    id: "shipping",
    label: "Delivery & Returns",
    body: "Complimentary express shipping on orders over ₹999. Easy 7-day exchanges and doorstep returns on unworn garments.",
  },
];

const BANK_OFFERS = [
  "Get 15% instant discount on your first order with code ONECART15",
  "Free Express Shipping on orders above ₹999 across India",
  "No-cost 7-day size exchange & doorstep pickup included",
];

function ProductDetailContent({ product, relatedProducts }) {
  const navigate = useNavigate();
  const { wishlist = [], toggleWishlist, addToCart } =
    useContext(shopDataContext) || {};

  const gallery = product.images?.length ? product.images : [product.image];
  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[1] || product.sizes?.[0] || "M"
  );
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState("");
  const [pincodeMsg, setPincodeMsg] = useState("");
  const [activeTab, setActiveTab] = useState("details");
  const [addedFeedback, setAddedFeedback] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const isWishlisted = wishlist.includes(product.id);

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : null;

  const handleAddToBag = () => {
    addToCart?.(product, selectedSize, qty);
    setAddedFeedback(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAddedFeedback(false), 1400);
  };

  const handleBuyNow = () => {
    addToCart?.(product, selectedSize, qty);
    navigate("/cart");
  };

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPincodeMsg("Enter a valid 6-digit pincode.");
      return;
    }
    setPincodeMsg(`Delivery to ${pincode.trim()} in 2–4 business days • Cash on Delivery available.`);
  };

  const activeTabInfo =
    DETAIL_TABS.find((t) => t.id === activeTab) || DETAIL_TABS[0];

  return (
    <main className="flex-1 w-full px-3 sm:px-5 lg:px-6 py-4 space-y-4">
      {/* Main Full-Width Product White Card */}
      <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sticky Gallery + Flipkart-Style Action Buttons */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            <div className="grid grid-cols-12 gap-3">
              {/* Vertical Thumbnail Column */}
              <div className="col-span-2 flex flex-col gap-2.5">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`aspect-[3/4] rounded-lg overflow-hidden bg-[#F7F7F7] border-2 transition cursor-pointer ${
                      activeImage === imgUrl
                        ? "border-[#081B20]"
                        : "border-slate-200 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>

              {/* Main 3:4 Image */}
              <div className="col-span-10 relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F7F7F7] border border-slate-200">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="h-full w-full object-cover object-top"
                />

                {product.badge && (
                  <span className="absolute top-3 left-3 rounded bg-[#081B20] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#86D7E5]">
                    {product.badge}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => toggleWishlist?.(product.id)}
                  aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  className={`absolute top-3 right-3 h-10 w-10 rounded-full flex items-center justify-center shadow-sm transition cursor-pointer ${
                    isWishlisted
                      ? "bg-rose-50 ring-2 ring-rose-400"
                      : "bg-white/95 hover:bg-white"
                  }`}
                >
                  <img
                    src={assets.heartIcon}
                    alt=""
                    className={`h-5 w-5 ${isWishlisted ? "opacity-100" : "opacity-75"}`}
                  />
                </button>
              </div>
            </div>

            {/* Dual Flipkart-Style Action Buttons Below Gallery */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAddToBag}
                className={`inline-flex items-center justify-center gap-2 rounded-lg py-3.5 text-sm font-bold uppercase tracking-wider text-white transition cursor-pointer ${
                  addedFeedback
                    ? "bg-[#0D9488]"
                    : "bg-[#081B20] hover:bg-[#0D9488]"
                }`}
              >
                {addedFeedback ? (
                  <>
                    <FiCheck className="text-base" />
                    Added ({selectedSize})
                  </>
                ) : (
                  <>
                    <FiShoppingBag className="text-base" />
                    Add to Cart
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F97316] hover:bg-[#EA580C] py-3.5 text-sm font-bold uppercase tracking-wider text-white transition cursor-pointer"
              >
                <FiZap className="text-base" />
                Buy Now
              </button>
            </div>
          </div>

          {/* Right Purchase Details */}
          <div className="lg:col-span-7 space-y-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Link to="/" className="hover:text-[#081B20]">
                Home
              </Link>
              <FiChevronRight />
              <Link to="/collections" className="hover:text-[#081B20]">
                Collections
              </Link>
              <FiChevronRight />
              <Link
                to={`/collections?category=${product.category}`}
                className="hover:text-[#081B20]"
              >
                {product.category}
              </Link>
              <FiChevronRight />
              <span className="text-[#081B20] font-semibold truncate">
                {product.name}
              </span>
            </div>

            {/* Title, Rating & Price */}
            <div className="space-y-3 pb-5 border-b border-slate-100">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0D9488]">
                One Cart • {product.category} / {product.subCategory}
              </p>

              <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[#081B20]">
                {product.name}
              </h1>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 rounded bg-[#0D9488] px-2 py-0.5 text-xs font-bold text-white">
                  {product.rating || 4.8} ★
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {product.reviews || 48} Ratings &amp; Reviews
                </span>
                <span className="text-xs font-bold text-[#081B20] bg-[#F1F3F6] px-2.5 py-0.5 rounded">
                  One Cart Assured
                </span>
              </div>

              <div className="pt-1">
                <p className="text-xs font-bold text-[#0D9488]">Special Price</p>
                <div className="flex flex-wrap items-baseline gap-3 mt-0.5">
                  <span className="text-3xl font-extrabold text-[#081B20]">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <>
                      <span className="text-base text-slate-400 line-through">
                        ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                      </span>
                      <span className="text-sm font-bold text-[#0D9488]">
                        {discountPct}% off
                      </span>
                    </>
                  )}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-600 pt-1">
                {product.description}
              </p>
            </div>

            {/* Available Offers */}
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#081B20]">
                Available Offers
              </h2>
              <ul className="space-y-1.5">
                {BANK_OFFERS.map((offer) => (
                  <li
                    key={offer}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700"
                  >
                    <FiTag className="mt-0.5 shrink-0 text-[#0D9488]" />
                    <span>{offer}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Size & Quantity Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 pt-2">
              <div className="sm:col-span-8 space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#081B20]">
                  Size: <span className="text-[#0D9488]">{selectedSize}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {(product.sizes || []).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[48px] px-3.5 py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        selectedSize === size
                          ? "bg-[#081B20] border-[#081B20] text-[#86D7E5]"
                          : "bg-white border-slate-200 text-[#081B20] hover:border-[#081B20]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-4 space-y-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-[#081B20]">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="px-3.5 py-2 text-sm font-bold text-[#081B20] hover:bg-slate-100 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 text-sm font-bold text-[#081B20]">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((prev) => prev + 1)}
                    className="px-3.5 py-2 text-sm font-bold text-[#081B20] hover:bg-slate-100 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Delivery Pincode Check */}
            <div className="pt-2 space-y-2">
              <form
                onSubmit={handlePincodeCheck}
                className="flex flex-wrap items-center gap-2 max-w-md"
              >
                <div className="relative flex-1 min-w-[180px]">
                  <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Enter delivery pincode"
                    className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-xs sm:text-sm text-[#081B20] focus:border-[#081B20] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#F1F3F6] px-4 py-2 text-xs font-bold text-[#081B20] hover:bg-[#081B20] hover:text-white transition cursor-pointer"
                >
                  Check
                </button>
              </form>
              {pincodeMsg && (
                <p className="text-xs font-semibold text-[#0D9488]">{pincodeMsg}</p>
              )}
            </div>

            {/* Info Tabs */}
            <div className="rounded-lg border border-slate-200 overflow-hidden">
              <div className="flex border-b border-slate-200 bg-[#F1F3F6]">
                {DETAIL_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 py-2.5 px-3 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-white text-[#081B20] border-b-2 border-[#F97316]"
                        : "text-slate-500 hover:text-[#081B20]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="p-4 text-sm leading-relaxed text-slate-600 bg-white">
                {activeTabInfo.body}
              </div>
            </div>

            {/* Trust Strip */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <img src={assets.exchangeIcon} alt="" className="h-7 w-7 shrink-0" />
                <span className="font-semibold">7-Day Exchange</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <img src={assets.returnIcon} alt="" className="h-7 w-7 shrink-0" />
                <span className="font-semibold">Easy Returns</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <img src={assets.qualityIcon} alt="" className="h-7 w-7 shrink-0" />
                <span className="font-semibold">100% Authentic</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products Full-Width Card */}
      {relatedProducts.length > 0 && (
        <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F97316]">
                Similar Styles
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#081B20]">
                You Might Also Like
              </h2>
            </div>
            <Link
              to={`/collections?category=${product.category}`}
              className="text-xs font-bold uppercase tracking-wider text-[#0D9488] hover:text-[#081B20]"
            >
              View All {product.category} →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function Product() {
  const { productId } = useParams();
  const { products = [] } = useContext(shopDataContext) || {};

  const selectedProduct = useMemo(() => {
    if (!products.length) return null;
    if (!productId) return products[0];
    return products.find((item) => item.id === productId) || null;
  }, [products, productId]);

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    const sameCategory = products.filter(
      (item) =>
        item.id !== selectedProduct.id &&
        item.category === selectedProduct.category
    );
    const others = products.filter(
      (item) =>
        item.id !== selectedProduct.id &&
        item.category !== selectedProduct.category
    );
    return [...sameCategory, ...others].slice(0, 5);
  }, [products, selectedProduct]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F3F6] text-[#081B20]">
      <Nav />

      {selectedProduct ? (
        <ProductDetailContent
          key={selectedProduct.id}
          product={selectedProduct}
          relatedProducts={relatedProducts}
        />
      ) : (
        <main className="flex-1 flex items-center justify-center px-4 py-20">
          <div className="max-w-md text-center space-y-4 rounded-xl border border-slate-200 bg-white p-10">
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#081B20]">
              Product not found
            </h1>
            <p className="text-sm text-slate-500">
              This garment may have been removed from our seasonal catalog.
            </p>
            <Link
              to="/collections"
              className="inline-block rounded-lg bg-[#081B20] px-6 py-3 text-xs font-semibold text-white hover:bg-[#F97316] transition"
            >
              Browse Collections
            </Link>
          </div>
        </main>
      )}

      <Footer />
    </div>
  );
}

export default Product;
