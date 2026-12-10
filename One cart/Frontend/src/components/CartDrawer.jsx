import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";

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

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 99;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleOpenCartPage = () => {
    onClose();
    navigate("/cart");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#081B20]/45 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <header className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#081B20]">Shopping Bag</h2>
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
                Add <strong className="text-[#081B20]">₹{remainingForFree}</strong> more for free shipping.
              </p>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
              <img src={assets.emptyCart} alt="Empty bag" className="h-32 w-auto" />
              <div>
                <h3 className="text-base font-semibold text-[#081B20]">
                  Your shopping bag is empty
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Explore Men, Women, and Kids arrivals to add items.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenCartPage}
                  className="rounded-full bg-[#081B20] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0D9488] transition cursor-pointer"
                >
                  Open Cart Page
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate("/collections");
                  }}
                  className="rounded-full border border-slate-300 px-5 py-2.5 text-xs font-semibold text-[#081B20] hover:border-[#081B20] transition cursor-pointer"
                >
                  Browse Collection
                </button>
              </div>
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
        {items.length > 0 && (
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
              <div className="flex justify-between text-base font-bold text-[#081B20] pt-2 border-t border-slate-200">
                <span>Total</span>
                <span>₹{(subtotal + shippingFee).toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => onClearCart?.()}
                className="rounded-xl border border-slate-300 px-4 py-3.5 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-600 transition cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleOpenCartPage}
                className="flex-1 rounded-xl bg-[#F97316] py-3.5 text-sm font-bold text-white hover:bg-[#ea660c] transition cursor-pointer"
              >
                View Cart &amp; Checkout
              </button>
            </div>
          </footer>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
