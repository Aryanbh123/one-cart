import { useMemo, useState } from "react";
import { assets } from "../assets/assets";
import CartDrawer from "../components/CartDrawer";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Nav from "../components/Nav";
import ProductCard from "../components/ProductCard";
import { CATEGORIES, PRODUCTS } from "../data/products";

const FILTER_TABS = ["All", "Men", "Women", "Kids"];

const POLICIES = [
  {
    step: "01",
    icon: assets.exchangeIcon,
    title: "7-Day Easy Exchange",
    description: "Instant size swaps with zero hassle within 7 days of delivery.",
  },
  {
    step: "02",
    icon: assets.returnIcon,
    title: "Effortless Returns",
    description: "Free doorstep pickup for unworn pieces with original tags.",
  },
  {
    step: "03",
    icon: assets.qualityIcon,
    title: "Verified Craftsmanship",
    description: "Every fabric and stitch inspected before dispatch.",
  },
  {
    step: "04",
    icon: assets.supportIcon,
    title: "Dedicated Styling Help",
    description: "24/7 fit guidance and order tracking support anytime.",
  },
];

function Home() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.subCategory.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const handleToggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleAddToCart = (product, size) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.id === product.id && item.size === size
      );
      if (existing) {
        return prev.map((item) =>
          item.id === product.id && item.size === size
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size,
          qty: 1,
        },
      ];
    });
  };

  const handleUpdateQty = (id, size, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id && item.size === size
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (id, size) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.id === id && item.size === size))
    );
  };

  const handleCategoryCardClick = (categoryId) => {
    setActiveCategory(categoryId);
    const el = document.getElementById("collections");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#081B20]">
      <Nav
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {/* Bold 50/50 Split Hero + Editorial Collage */}
        <Hero onExploreCategory={setActiveCategory} />

        {/* Minimalist Editorial Feature Strip */}
        <div className="border-b border-[#081B20]/10 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-600">
            <span>New Season 2026</span>
            <span className="hidden sm:inline text-[#F97316]">•</span>
            <span>Tailored Wool &amp; Pure Linen</span>
            <span className="hidden sm:inline text-[#F97316]">•</span>
            <span>Men • Women • Kids</span>
            <span className="hidden sm:inline text-[#F97316]">•</span>
            <span>Cash on Delivery &amp; UPI</span>
          </div>
        </div>

        {/* Shop by Category — Bold Minimalist Cards */}
        <section
          id="categories"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F97316]">
                Curated Departments
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-[#081B20] mt-1">
                Shop by Category
              </h2>
            </div>
            <p className="text-sm text-slate-500 max-w-xs">
              Tap a department to filter our latest seasonal pieces below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryCardClick(cat.id)}
                className="group relative text-left overflow-hidden rounded-2xl aspect-[4/5] bg-[#081B20] cursor-pointer"
              >
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="absolute inset-0 h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081B20]/95 via-[#081B20]/20 to-transparent" />
                <div className="relative z-10 h-full flex flex-col justify-between p-6">
                  <span className="w-fit rounded-full bg-white/95 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#081B20]">
                    {cat.tag}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                      {cat.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-200">{cat.subtitle}</p>
                    <span className="inline-flex items-center gap-1.5 pt-2 text-xs font-bold uppercase tracking-[0.16em] text-[#86D7E5] group-hover:translate-x-1 transition-transform">
                      Explore {cat.id} →
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Latest Arrivals / Filterable Studio Product Grid */}
        <section
          id="collections"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 pt-4 scroll-mt-24"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#081B20]/10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D9488]">
                Fresh Drop
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-[#081B20] mt-1">
                Latest Arrivals
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {FILTER_TABS.map((tab) => {
                const count =
                  tab === "All"
                    ? PRODUCTS.length
                    : PRODUCTS.filter((p) => p.category === tab).length;
                const isSelected = activeCategory === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveCategory(tab)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                      isSelected
                        ? "bg-[#081B20] text-[#86D7E5] shadow-xs"
                        : "bg-white border border-[#081B20]/15 text-slate-600 hover:border-[#081B20] hover:text-[#081B20]"
                    }`}
                  >
                    {tab} <span className="opacity-65 ml-1">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#081B20]/10 bg-white py-16 px-6 text-center space-y-3">
              <p className="text-base font-bold text-[#081B20]">
                No pieces matched &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-sm text-slate-500">
                Try clearing your search or switching back to All categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
                className="rounded-full bg-[#081B20] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#F97316] transition cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </section>

        {/* Architectural Numbered Brand Promise Grid */}
        <section id="policy" className="bg-white border-y border-[#081B20]/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#081B20]/10">
              {POLICIES.map((policy) => (
                <div key={policy.title} className="p-8 flex flex-col justify-between space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold tracking-widest text-[#F97316]">
                      {policy.step}
                    </span>
                    <img src={policy.icon} alt="" className="h-10 w-10" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#081B20]">{policy.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-500 mt-1.5">
                      {policy.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bold Petrol-Ink VIP Club Banner */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="rounded-3xl bg-[#081B20] px-6 py-12 sm:px-12 text-center space-y-5 relative overflow-hidden">
            <div className="relative z-10 max-w-xl mx-auto space-y-3">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.22em] text-[#86D7E5]">
                One Cart Club
              </span>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Unlock <span className="text-[#86D7E5]">15% off</span> your first drop
              </h2>
              <p className="text-sm text-slate-300">
                Join for early lookbook access, limited-run wool &amp; linen releases, and private offers.
              </p>

              {newsletterSubscribed ? (
                <p className="pt-3 text-sm font-semibold text-[#86D7E5]">
                  You&apos;re on the list! Use code <span className="text-[#F97316]">ONECART15</span> at checkout.
                </p>
              ) : (
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="pt-3 flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="flex-1 rounded-full bg-white/10 border border-white/20 px-5 py-3 text-sm text-white placeholder:text-slate-400 focus:border-[#86D7E5] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#F97316] px-7 py-3 text-sm font-semibold text-white hover:bg-[#EA580C] transition cursor-pointer"
                  >
                    Join Now
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer onSelectCategory={setActiveCategory} />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}

export default Home;
