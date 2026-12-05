import { Link } from "react-router-dom";
import { assets } from "../assets/assets";

const PAYMENT_BADGES = [
  { src: assets.upiBadge, alt: "UPI" },
  { src: assets.cardBadge, alt: "Cards" },
  { src: assets.razorpayBadge, alt: "Razorpay" },
  { src: assets.codBadge, alt: "Cash on Delivery" },
];

function Footer({ onSelectCategory }) {
  const jumpToCategory = (category) => {
    onSelectCategory?.(category);
    const el = document.getElementById("collections");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <footer className="bg-[#081B20] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-4">
            <img src={assets.logoDarkSvg} alt="One Cart" className="h-9 w-auto" />
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              Thoughtfully tailored fashion essentials across Men, Women, and Kids. Designed for everyday comfort, enduring fabrics, and effortless styling.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {PAYMENT_BADGES.map((badge) => (
                <img
                  key={badge.alt}
                  src={badge.src}
                  alt={badge.alt}
                  className="h-7 w-auto rounded-md"
                />
              ))}
            </div>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm">
              {["All", "Men", "Women", "Kids"].map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => jumpToCategory(cat)}
                    className="text-slate-400 hover:text-[#86D7E5] transition-colors cursor-pointer"
                  >
                    {cat === "All" ? "New Arrivals" : `${cat}'s Collection`}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Account
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="text-slate-400 hover:text-[#86D7E5] transition-colors">
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/signup" className="text-slate-400 hover:text-[#86D7E5] transition-colors">
                  Create account
                </Link>
              </li>
              <li>
                <a href="#policy" className="text-slate-400 hover:text-[#86D7E5] transition-colors">
                  Returns &amp; Exchange
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Get in touch
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>support@onecart.store</li>
              <li>+91 98765 43210</li>
              <li>Mon – Sat, 9:00 AM – 7:00 PM IST</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} One Cart Fashion &amp; Apparel. All rights reserved.</p>
          <p>Crafted for modern everyday wardrobes.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
