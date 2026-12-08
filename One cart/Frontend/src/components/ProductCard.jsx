import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { assets } from "../assets/assets";
import { shopDataContext } from "../context/ShopContext";

function ProductCard({ product }) {
  const { wishlist = [], toggleWishlist, addToCart } =
    useContext(shopDataContext) || {};
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[1] || product.sizes?.[0] || "M"
  );
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const isWishlisted = wishlist.includes(product.id);

  const handleAdd = () => {
    addToCart?.(product, selectedSize, 1);
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setJustAdded(false), 1100);
  };

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : null;

  const productLink = `/product/${product.id}`;

  return (
    <article className="group flex flex-col rounded-lg border border-slate-200/90 bg-white overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all duration-200">
      {/* Studio Image */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F7F7F7]">
        <Link to={productLink} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {product.badge && (
          <span className="absolute top-2.5 left-2.5 rounded bg-[#081B20]/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#86D7E5] pointer-events-none">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist?.(product.id)}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-2.5 right-2.5 h-8 w-8 rounded-full flex items-center justify-center shadow-xs transition cursor-pointer ${
            isWishlisted
              ? "bg-rose-50 ring-2 ring-rose-400"
              : "bg-white/90 hover:bg-white"
          }`}
        >
          <img
            src={assets.heartIcon}
            alt=""
            className={`h-4 w-4 ${isWishlisted ? "opacity-100" : "opacity-70"}`}
          />
        </button>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5 space-y-2.5">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {product.category} • {product.subCategory}
          </p>

          <Link
            to={productLink}
            className="block text-sm font-semibold text-[#081B20] hover:text-[#0D9488] transition leading-snug line-clamp-2"
          >
            {product.name}
          </Link>

          {/* Flipkart-style Rating Pill */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <span className="inline-flex items-center gap-1 rounded bg-[#0D9488] px-1.5 py-0.5 text-[11px] font-bold text-white leading-none">
              {product.rating || 4.8} ★
            </span>
            <span className="text-xs text-slate-400">
              ({product.reviews || 48})
            </span>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          {/* Price + % off */}
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-base font-extrabold text-[#081B20]">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <span className="text-xs text-slate-400 line-through">
                  ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                </span>
                <span className="text-xs font-bold text-[#0D9488]">
                  {discountPct}% off
                </span>
              </>
            )}
          </div>

          {/* Size Pills */}
          <div className="flex items-center gap-1 flex-wrap">
            {(product.sizes || []).slice(0, 4).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold border transition cursor-pointer ${
                  selectedSize === size
                    ? "bg-[#081B20] border-[#081B20] text-[#86D7E5]"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-400"
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          {/* Action CTA */}
          <button
            type="button"
            onClick={handleAdd}
            className={`w-full rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
              justAdded
                ? "bg-[#0D9488] text-white"
                : "bg-[#081B20] text-white hover:bg-[#F97316]"
            }`}
          >
            {justAdded ? `Added (${selectedSize}) ✓` : `Add to Cart • ${selectedSize}`}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
