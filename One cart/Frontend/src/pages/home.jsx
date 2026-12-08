import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { assets } from "../assets/assets";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Nav from "../components/Nav";
import ProductCard from "../components/ProductCard";
import { shopDataContext } from "../context/ShopContext";
import { CATEGORIES } from "../data/products";

const FILTER_TABS = ["All", "Men", "Women", "Kids"];

const POLICIES = [
  {
    step: "01",
    icon: assets.exchangeIcon,
    title: "7-Day Easy Exchange",
    description: "Instant size swaps with zero hassle within 7 days.",
  },
  {
    step: "02",
    icon: assets.returnIcon,
    title: "Effortless Returns",
    description: "Free doorstep pickup for unworn items with tags.",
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
    title: "24/7 Support",
    description: "Dedicated fit guidance and order tracking help.",
  },
];

function Home() {
  const { products = [], searchQuery = "", setSearchQuery } =
    useContext(shopDataContext) || {};
  const [activeCategory, setActiveCategory] = useState("All");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "All" || product.category === activeCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.subCategory.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [products, activeCategory, searchQuery]);

  const bestDeals = useMemo(() => {
    return products
      .filter((p) => p.bestseller || (p.originalPrice && p.originalPrice > p.price))
      .slice(0, 5);
  }, [products]);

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
    <div className="min-h-screen flex flex-col bg-[#F1F3F6] text-[#081B20]">
      <Nav />

      <main className="flex-1 w-full">
        {/* Full-Bleed 50/50 Split Hero + Editorial Collage */}
        <Hero onExploreCategory={setActiveCategory} />

        {/* Full-Width Marketplace Sections */}
        <div className="w-full px-3 sm:px-5 lg:px-6 py-4 space-y-4">
          {/* 1. Top Deals & Bestsellers Strip (Flipkart-style 5-Column Card Section) */}
          <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-100">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F97316]">
                  Limited Time Deals
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-[#081B20]">
                  Top Picks &amp; Bestsellers
                </h2>
              </div>
              <Link
                to="/collections"
                className="rounded-md bg-[#081B20] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#86D7E5] hover:bg-[#F97316] hover:text-white transition"
              >
                View All →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {bestDeals.map((product) => (
                <ProductCard key={`deal-${product.id}`} product={product} />
              ))}
            </div>
          </section>

          {/* 2. Shop by Department (Full-Width 3-Banner Strip) */}
          <section
            id="categories"
            className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5 scroll-mt-28"
          >
            <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-100">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0D9488]">
                  Departments
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-[#081B20]">
                  Shop by Category
                </h2>
              </div>
              <Link
                to="/collections"
                className="text-xs sm:text-sm font-bold text-[#0D9488] hover:text-[#081B20]"
              >
                Explore Catalog →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryCardClick(cat.id)}
                  className="group relative text-left overflow-hidden rounded-xl aspect-[16/10] sm:aspect-[4/3] bg-[#081B20] cursor-pointer"
                >
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="absolute inset-0 h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081B20]/95 via-[#081B20]/25 to-transparent" />
                  <div className="relative z-10 h-full flex flex-col justify-between p-5">
                    <span className="w-fit rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#081B20]">
                      {cat.tag}
                    </span>
                    <div className="space-y-1">
                      <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                        {cat.title}
                      </h3>
                      <p className="text-xs text-slate-200">{cat.subtitle}</p>
                      <span className="inline-flex items-center gap-1 pt-1 text-xs font-bold uppercase tracking-wider text-[#86D7E5]">
                        Shop {cat.id} →
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* 3. Full-Width Latest Arrivals Grid */}
          <section
            id="collections"
            className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5 scroll-mt-28"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0D9488]">
                  Fresh Drop
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-[#081B20]">
                  Latest Arrivals
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {FILTER_TABS.map((tab) => {
                  const count =
                    tab === "All"
                      ? products.length
                      : products.filter((p) => p.category === tab).length;
                  const isSelected = activeCategory === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveCategory(tab)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                        isSelected
                          ? "bg-[#081B20] text-[#86D7E5]"
                          : "bg-[#F1F3F6] text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {tab} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-12 px-6 text-center space-y-3">
                <p className="text-base font-bold text-[#081B20]">
                  No pieces matched &ldquo;{searchQuery}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery?.("");
                    setActiveCategory("All");
                  }}
                  className="rounded-lg bg-[#081B20] px-5 py-2 text-xs font-semibold text-white hover:bg-[#F97316] transition cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </section>

          {/* 4. Policy Strip */}
          <section
            id="policy"
            className="rounded-lg border border-slate-200 bg-white overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
              {POLICIES.map((policy) => (
                <div key={policy.title} className="p-6 flex items-start gap-4">
                  <img src={policy.icon} alt="" className="h-10 w-10 shrink-0" />
                  <div>
                    <span className="font-mono text-[10px] font-bold tracking-widest text-[#F97316]">
                      {policy.step}
                    </span>
                    <h3 className="text-sm font-bold text-[#081B20]">{policy.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{policy.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Full-Width Newsletter Banner */}
          <section className="rounded-xl bg-[#081B20] px-6 py-10 sm:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#86D7E5]">
                One Cart Club
              </span>
              <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-white">
                Unlock <span className="text-[#86D7E5]">15% off</span> your first drop
              </h2>
              <p className="text-sm text-slate-300">
                Get notified about seasonal sales, limited-run wool &amp; linen releases, and exclusive member codes.
              </p>
            </div>

            {newsletterSubscribed ? (
              <p className="text-sm font-semibold text-[#86D7E5]">
                Subscribed! Use code <span className="text-[#F97316]">ONECART15</span> at checkout.
              </p>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto lg:min-w-[420px]"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 rounded-lg bg-white/10 border border-white/20 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-[#86D7E5] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#F97316] px-6 py-3 text-sm font-semibold text-white hover:bg-[#EA580C] transition cursor-pointer"
                >
                  Join Now
                </button>
              </form>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
