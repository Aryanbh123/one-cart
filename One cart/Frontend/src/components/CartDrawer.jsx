import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { userDataContext } from "../context/UserContext";

const FREE_SHIPPING_THRESHOLD = 999;

function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const navigate = useNavigate();
  const { userData } = useContext(userDataContext) || {};
  const [checkoutDone, setCheckoutDone] = useState(false);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 99;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleCheckout = () => {
    if (!userData?.name) {
      onClose();
      navigate("/login");
      return;
    }
    setCheckoutDone(true);
    onClearCart();
    closeTimerRef.current = setTimeout(() => {
      setCheckoutDone(false);
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <header className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Shopping Bag</h2>
            <p className="text-xs text-slate-500">
              {items.reduce((sum, i) => sum + i.qty, 0)} item(s) selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 rounded-full hover:bg-slate-100 transition cursor-pointer"
          >
            <img src={assets.closeIcon} alt="" className="h-5 w-5" />
          </button>
        </header>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 text-xs">
            {remainingForFree === 0 ? (
              <p className="font-medium text-[#0D9488]">
                You unlocked complimentary shipping on this order!
              </p>
            ) : (
              <p className="text-slate-600">
                Add <strong className="text-[#0F172A]">₹{remainingForFree}</strong> more for free shipping.
              </p>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {checkoutDone ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="h-14 w-14 rounded-full bg-teal-50 flex items-center justify-center">
                <img src={assets.qualityIcon} alt="" className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A]">Order Confirmed</h3>
              <p className="text-sm text-slate-500 max-w-xs">
                Thanks for shopping with One Cart! Your curated pieces are being prepared.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
              <img src={assets.emptyCart} alt="Empty bag" className="h-32 w-auto" />
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">
                  Your shopping bag is empty
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Explore Men, Women, and Kids arrivals to add items.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#0F172A] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0D9488] transition cursor-pointer"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.id}-${item.size}`}
                className="flex gap-4 pb-4 border-b border-slate-100"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-20 rounded-xl object-cover object-top bg-slate-100 shrink-0"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-[#0F172A] leading-snug">
                        {item.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Size: <span className="font-medium text-slate-700">{item.size}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id, item.size)}
                      aria-label="Remove item"
                      className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                    >
                      <img src={assets.binIcon} alt="" className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded-lg border border-slate-200">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.size, -1)}
                        className="px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-[#0F172A]">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.size, 1)}
                        className="px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm font-bold text-[#0F172A]">
                      ₹{(item.price * item.qty).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && !checkoutDone && (
          <footer className="border-t border-slate-200 p-6 bg-slate-50 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? "Free" : `₹${shippingFee}`}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#0F172A] pt-2 border-t border-slate-200">
                <span>Total</span>
                <span>₹{(subtotal + shippingFee).toLocaleString("en-IN")}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-xl bg-[#0F172A] py-3.5 text-sm font-semibold text-white hover:bg-[#0D9488] transition cursor-pointer"
            >
              {userData?.name ? "Proceed to Checkout" : "Sign in to Checkout"}
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
