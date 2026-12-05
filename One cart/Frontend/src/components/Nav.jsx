import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { authDataContext } from "../context/authContext";
import { userDataContext } from "../context/UserContext";

const NAV_ITEMS = [
  { label: "Home", category: null, targetId: "top" },
  { label: "Collections", category: "All", targetId: "collections" },
  { label: "Men", category: "Men", targetId: "collections" },
  { label: "Women", category: "Women", targetId: "collections" },
  { label: "Kids", category: "Kids", targetId: "collections" },
];

function Nav({
  activeCategory = "All",
  onSelectCategory,
  searchQuery = "",
  onSearchChange,
  cartCount = 0,
  onOpenCart,
}) {
  const navigate = useNavigate();
  const { serverUrl } = useContext(authDataContext) || {};
  const { userData, setUserData } = useContext(userDataContext) || {};

  const [showSearch, setShowSearch] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const profileRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showSearch]);

  const handleNavClick = (item) => {
    setMobileMenuOpen(false);
    if (item.category && onSelectCategory) {
      onSelectCategory(item.category);
    }
    if (item.targetId === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(item.targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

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

  const userInitial = userData?.name
    ? userData.name.trim().charAt(0).toUpperCase()
    : "";

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement Strip */}
      <div className="bg-[#081B20] text-[#86D7E5] text-[11px] sm:text-xs font-medium tracking-[0.14em] uppercase text-center py-2 px-4 border-b border-white/10">
        Free Express Shipping Over ₹999
        <span className="mx-2.5 text-[#F97316]">•</span>
        Season Sale Now Live
      </div>

      {/* Main Navbar */}
      <nav className="bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#081B20]/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center shrink-0 focus:outline-none"
          >
            <img src={assets.logoSvg} alt="One Cart" className="h-9 w-auto" />
          </Link>

          {/* Desktop Navigation Links */}
          <ul className="hidden md:flex items-center gap-1 lg:gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.category && activeCategory === item.category && item.label !== "Home";
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className={`px-3.5 py-2 rounded-full text-sm font-medium transition cursor-pointer ${
                      isActive
                        ? "bg-[#081B20] text-[#86D7E5]"
                        : "text-slate-600 hover:text-[#081B20] hover:bg-[#081B20]/5"
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Toggle */}
            <button
              type="button"
              onClick={() => setShowSearch((prev) => !prev)}
              aria-label="Toggle product search"
              className={`p-2 rounded-full transition cursor-pointer ${
                showSearch
                  ? "bg-slate-100 text-[#0D9488]"
                  : "hover:bg-slate-100 text-[#0F172A]"
              }`}
            >
              <img src={assets.searchIcon} alt="" className="h-5 w-5" />
            </button>

            {/* Account / Profile Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setShowProfileMenu((prev) => !prev)}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-full p-1.5 sm:px-2.5 sm:py-1.5 hover:bg-slate-100 transition cursor-pointer"
              >
                {userData?.name ? (
                  <>
                    <span className="h-7 w-7 rounded-full bg-[#081B20] text-[#86D7E5] text-xs font-bold flex items-center justify-center">
                      {userInitial}
                    </span>
                    <span className="hidden lg:inline text-sm font-medium text-[#081B20] max-w-[110px] truncate">
                      {userData.name.split(" ")[0]}
                    </span>
                  </>
                ) : (
                  <img src={assets.profileIcon} alt="" className="h-5 w-5" />
                )}
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg z-50">
                  {userData?.name ? (
                    <>
                      <div className="px-3 py-2 border-b border-slate-100 mb-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
                          Signed in
                        </p>
                        <p className="text-sm font-semibold text-[#0F172A] truncate mt-0.5">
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
                        className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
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
                        className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#0F172A] hover:bg-slate-100 transition cursor-pointer"
                      >
                        Sign in
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowProfileMenu(false);
                          navigate("/signup");
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#0D9488] hover:bg-teal-50 transition cursor-pointer"
                      >
                        Create account
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Shopping Bag Button */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label="Open shopping bag"
              className="relative p-2 rounded-full hover:bg-slate-100 transition cursor-pointer"
            >
              <img src={assets.cartIcon} alt="" className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F97316] text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle mobile menu"
              className="md:hidden p-2 rounded-full hover:bg-slate-100 transition cursor-pointer"
            >
              <img
                src={mobileMenuOpen ? assets.closeIcon : assets.menuIcon}
                alt=""
                className="h-5 w-5"
              />
            </button>
          </div>
        </div>

        {/* Expandable Live Search Bar */}
        {showSearch && (
          <div className="border-t border-slate-100 bg-slate-50/90 px-4 py-3">
            <div className="mx-auto max-w-2xl relative flex items-center">
              <img
                src={assets.searchIcon}
                alt=""
                className="h-4 w-4 absolute left-4 pointer-events-none opacity-60"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange?.(e.target.value);
                  const collectionsEl = document.getElementById("collections");
                  if (collectionsEl && e.target.value.length === 1) {
                    collectionsEl.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                }}
                placeholder="Search coats, linen dresses, knitwear, kids..."
                className="w-full rounded-full border border-slate-200 bg-white pl-11 pr-20 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-3 focus:ring-[#0D9488]/15"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange?.("")}
                  className="absolute right-3 text-xs font-semibold text-slate-500 hover:text-[#0F172A] px-2 py-1 cursor-pointer"
                >
                  Clear
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSearch(false)}
                  aria-label="Close search"
                  className="absolute right-3 p-1 rounded-full hover:bg-slate-100 cursor-pointer"
                >
                  <img src={assets.closeIcon} alt="" className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0F172A] transition cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            {!userData?.name && (
              <div className="pt-3 mt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-[#0F172A]"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center rounded-xl bg-[#0F172A] py-2.5 text-sm font-semibold text-white"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}

export default Nav;
