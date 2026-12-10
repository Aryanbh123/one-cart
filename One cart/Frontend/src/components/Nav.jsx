import { useContext, useEffect, useRef, useState } from "react";
import { FiChevronDown, FiSearch, FiShoppingBag, FiUser } from "react-icons/fi";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { authDataContext } from "../context/authContext";
import { shopDataContext } from "../context/ShopContext";
import { userDataContext } from "../context/UserContext";

const NAV_LINKS = [
  { label: "Home", to: "/", end: true },
  { label: "Collections", to: "/collections" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const QUICK_CATEGORIES = [
  { label: "All Fashion", to: "/collections" },
  { label: "Men", to: "/collections?category=Men" },
  { label: "Women", to: "/collections?category=Women" },
  { label: "Kids", to: "/collections?category=Kids" },
  { label: "New Arrivals", to: "/collections" },
  { label: "My Cart", to: "/cart" },
  { label: "Customer Care", to: "/contact" },
];

function Nav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { serverUrl } = useContext(authDataContext) || {};
  const { userData, setUserData } = useContext(userDataContext) || {};
  const {
    cartCount = 0,
    setIsCartOpen,
    searchQuery = "",
    setSearchQuery,
  } = useContext(shopDataContext) || {};

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleLogout = async () => {
    setShowProfileMenu(false);
    try {
      const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";
      await fetch(`${apiBase}/api/auth/logout`, {
        method: "GET",
        credentials: "include",
      });
    } catch {
      // Clear local session state even if server request fails
    } finally {
      setUserData?.(null);
    }
  };

  const handleSearchChange = (value) => {
    setSearchQuery?.(value);
    if (value.trim() && pathname !== "/collections" && pathname !== "/") {
      navigate("/collections");
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (pathname !== "/collections") {
      navigate("/collections");
    }
  };

  const userInitial = userData?.name
    ? userData.name.trim().charAt(0).toUpperCase()
    : "";

  return (
    <header className="sticky top-0 z-40 shadow-xs">
      {/* Main Full-Width Marketplace Bar (Flipkart-inspired density) */}
      <nav className="bg-[#081B20] text-white border-b border-white/10">
        <div className="w-full px-3 sm:px-5 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-6">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center shrink-0 focus:outline-none"
          >
            <img src={assets.logoDarkSvg} alt="One Cart" className="h-8 sm:h-9 w-auto" />
          </Link>

          {/* Always-Visible Wide Marketplace Search Bar (Desktop & Tablet) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-2xl relative items-center"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search for coats, dresses, knitwear, kids and more..."
              className="w-full rounded-lg bg-white pl-4 pr-12 py-2.5 text-sm text-[#081B20] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#86D7E5]"
            />
            <button
              type="submit"
              aria-label="Search products"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 w-9 rounded-md bg-[#F97316] hover:bg-[#EA580C] text-white flex items-center justify-center transition cursor-pointer"
            >
              <FiSearch className="text-base" />
            </button>
          </form>

          {/* Right Navigation Links + Account + Bag */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <ul className="hidden xl:flex items-center gap-1">
              {NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `px-3 py-1.5 rounded-lg text-sm font-semibold transition ${
                        isActive
                          ? "bg-white/15 text-[#86D7E5]"
                          : "text-slate-200 hover:text-white hover:bg-white/10"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            {/* Account Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setShowProfileMenu((prev) => !prev)}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-1.5 text-sm font-semibold text-white transition cursor-pointer"
              >
                {userData?.name ? (
                  <>
                    <span className="h-6 w-6 rounded-full bg-[#86D7E5] text-[#081B20] text-xs font-extrabold flex items-center justify-center">
                      {userInitial}
                    </span>
                    <span className="hidden sm:inline max-w-[100px] truncate">
                      {userData.name.split(" ")[0]}
                    </span>
                  </>
                ) : (
                  <>
                    <FiUser className="text-base text-[#86D7E5]" />
                    <span className="hidden sm:inline">Login</span>
                  </>
                )}
                <FiChevronDown className="text-xs opacity-75" />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white text-[#081B20] p-2 shadow-xl z-50">
                  {userData?.name ? (
                    <>
                      <div className="px-3 py-2 border-b border-slate-100 mb-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488]">
                          Signed in
                        </p>
                        <p className="text-sm font-bold truncate mt-0.5">
                          {userData.name}
                        </p>
                        {userData.email && (
                          <p className="text-xs text-slate-500 truncate">
                            {userData.email}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      >
                        Sign out
                      </button>
                    </>
                  ) : (
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate("/login");
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold hover:bg-slate-100 transition cursor-pointer"
                      >
                        Sign in
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate("/signup");
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#0D9488] hover:bg-teal-50 transition cursor-pointer"
                      >
                        New customer? Sign Up
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen?.(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-white hover:bg-white/10 transition cursor-pointer"
            >
              <div className="relative">
                <FiShoppingBag className="text-xl text-[#86D7E5]" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F97316] text-white text-[10px] font-extrabold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">Cart</span>
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle mobile menu"
              className="xl:hidden p-2 rounded-lg bg-white/10 hover:bg-white/15 transition cursor-pointer"
            >
              <img
                src={mobileMenuOpen ? assets.closeIcon : assets.menuIcon}
                alt=""
                className="h-5 w-5 invert"
              />
            </button>
          </div>
        </div>

        {/* Mobile Search Row */}
        <div className="md:hidden px-3 pb-3">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search for coats, dresses, kids..."
              className="w-full rounded-lg bg-white pl-3.5 pr-10 py-2 text-xs text-[#081B20] placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded bg-[#F97316] text-white flex items-center justify-center"
            >
              <FiSearch className="text-xs" />
            </button>
          </form>
        </div>

        {/* Secondary White Category Bar (Flipkart Sub-Header Strip) */}
        <div className="hidden md:block bg-white text-[#081B20] border-b border-slate-200">
          <div className="w-full px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-4 text-xs font-semibold">
            <div className="flex items-center gap-6 overflow-x-auto">
              {QUICK_CATEGORIES.map((cat) => (
                <Link
                  key={cat.label}
                  to={cat.to}
                  className="text-slate-700 hover:text-[#F97316] whitespace-nowrap transition-colors"
                >
                  {cat.label}
                </Link>
              ))}
            </div>
            <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
              Free Express Shipping Over ₹999 • 7-Day Easy Exchanges
            </span>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-white/10 bg-[#081B20] px-4 py-3 space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2.5 rounded-lg text-sm font-semibold transition ${
                    isActive
                      ? "bg-white/15 text-[#86D7E5]"
                      : "text-slate-200 hover:bg-white/10"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}

export default Nav;
