import { Link } from "react-router-dom";
import { assets } from "../assets/assets";

const PAYMENT_BADGES = [
  { src: assets.upiBadge, alt: "UPI" },
  { src: assets.cardBadge, alt: "Cards" },
  { src: assets.razorpayBadge, alt: "Razorpay" },
  { src: assets.codBadge, alt: "Cash on Delivery" },
];

const SHOP_LINKS = [
  { label: "All Collections", to: "/collections" },
  { label: "Men's Collection", to: "/collections?category=Men" },
  { label: "Women's Collection", to: "/collections?category=Women" },
  { label: "Kids' Edit", to: "/collections?category=Kids" },
];

function Footer() {
  return (
    <footer className="bg-[#081B20] text-slate-300 border-t border-white/10">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-4">
            <Link to="/" className="inline-block">
              <img src={assets.logoDarkSvg} alt="One Cart" className="h-9 w-auto" />
            </Link>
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
              {SHOP_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-slate-400 hover:text-[#86D7E5] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Account */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="text-slate-400 hover:text-[#86D7E5] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-[#86D7E5] transition-colors">
                  Contact &amp; Support
                </Link>
              </li>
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
