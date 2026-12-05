import { useEffect, useRef, useState } from "react";
import { assets } from "../assets/assets";

function ProductCard({ product, isWishlisted, onToggleWishlist, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(
    product.sizes[1] || product.sizes[0]
  );
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleAdd = () => {
    onAddToCart(product, selectedSize);
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setJustAdded(false), 1100);
  };

  const discountPct = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : null;

  return (
    <article className="group flex flex-col rounded-2xl border border-[#081B20]/10 bg-white overflow-hidden hover:border-[#081B20]/25 hover:shadow-xl transition-all duration-300">
      {/* Studio Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F1EFEA]">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
        />

        {/* Minimalist Top Left Tag */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {product.badge && (
            <span className="rounded-full bg-[#081B20] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#86D7E5]">
              {product.badge}
            </span>
          )}
          {discountPct && (
            <span className="rounded-full bg-[#F97316] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center backdrop-blur-sm transition cursor-pointer ${
            isWishlisted
              ? "bg-rose-50 ring-2 ring-rose-400"
              : "bg-white/90 hover:bg-white"
          }`}
        >
          <img
            src={assets.heartIcon}
            alt=""
            className={`h-4 w-4 ${isWishlisted ? "opacity-100" : "opacity-75"}`}
          />
        </button>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-[0.14em] text-slate-500">
              {product.category} • {product.subCategory}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#081B20]">
              <img src={assets.starIcon} alt="" className="h-3.5 w-3.5" />
              {product.rating}
            </span>
          </div>

          <h3 className="text-sm font-bold text-[#081B20] leading-snug line-clamp-2">
            {product.name}
          </h3>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-extrabold text-[#081B20]">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-slate-400 line-through">
                  ₹{product.originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                    selectedSize === size
                      ? "bg-[#081B20] text-[#86D7E5]"
                      : "bg-[#FAF8F5] text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`w-full rounded-xl py-2.5 text-xs font-semibold uppercase tracking-wider transition cursor-pointer ${
              justAdded
                ? "bg-[#0D9488] text-white"
                : "bg-[#081B20] text-white hover:bg-[#F97316]"
            }`}
          >
            {justAdded ? `Added (${selectedSize}) ✓` : `Add to Bag • ${selectedSize}`}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
