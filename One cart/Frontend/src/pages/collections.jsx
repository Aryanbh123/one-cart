import { useContext, useMemo, useState } from "react";
import { FiFilter, FiSliders, FiX } from "react-icons/fi";
import { Link, useSearchParams } from "react-router-dom";
import Footer from "../components/Footer";
import Nav from "../components/Nav";
import ProductCard from "../components/ProductCard";
import { shopDataContext } from "../context/ShopContext";

const DEPARTMENTS = ["Men", "Women", "Kids"];
const SUB_CATEGORIES = [
  "Outerwear",
  "Dresses",
  "Knitwear",
  "Tailoring",
  "Topwear",
  "Bottomwear",
  "Winterwear",
];

const SORT_TABS = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price -- Low to High" },
  { id: "price-desc", label: "Price -- High to Low" },
  { id: "newest", label: "Newest First" },
];

function Collections() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get("category");

  const { products = [], searchQuery = "", setSearchQuery } =
    useContext(shopDataContext) || {};

  const [selectedDepartments, setSelectedDepartments] = useState(() =>
    initialCat && DEPARTMENTS.includes(initialCat) ? [initialCat] : []
  );
  const [selectedSubCategories, setSelectedSubCategories] = useState([]);
  const [bestsellerOnly, setBestsellerOnly] = useState(false);
  const [discountedOnly, setDiscountedOnly] = useState(false);
  const [sortBy, setSortBy] = useState("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleItem = (list, setList, value) => {
    setList(
      list.includes(value) ? list.filter((x) => x !== value) : [...list, value]
    );
  };

  const resetAllFilters = () => {
    setSelectedDepartments([]);
    setSelectedSubCategories([]);
    setBestsellerOnly(false);
    setDiscountedOnly(false);
    setSortBy("featured");
    setSearchQuery?.("");
    if (searchParams.has("category")) {
      setSearchParams({});
    }
  };

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const deptMatch =
        selectedDepartments.length === 0 ||
        selectedDepartments.includes(product.category);
      const subMatch =
        selectedSubCategories.length === 0 ||
        selectedSubCategories.includes(product.subCategory);
      const bestMatch = !bestsellerOnly || product.bestseller;
      const discountMatch =
        !discountedOnly ||
        (product.originalPrice && product.originalPrice > product.price);
      const searchMatch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.subCategory.toLowerCase().includes(query);

      return deptMatch && subMatch && bestMatch && discountMatch && searchMatch;
    });

    if (sortBy === "price-asc") {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "newest") {
      return [...filtered].sort((a, b) => (b.date || 0) - (a.date || 0));
    }
    return filtered;
  }, [
    products,
    selectedDepartments,
    selectedSubCategories,
    bestsellerOnly,
    discountedOnly,
    sortBy,
    searchQuery,
  ]);

  const hasActiveFilters =
    selectedDepartments.length > 0 ||
    selectedSubCategories.length > 0 ||
    bestsellerOnly ||
    discountedOnly ||
    Boolean(searchQuery.trim());

  const renderFilterSections = () => (
    <div className="space-y-5">
      {/* Department */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#081B20]">
          Department
        </h3>
        <div className="space-y-2">
          {DEPARTMENTS.map((dept) => (
            <label
              key={dept}
              className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer hover:text-[#081B20]"
            >
              <input
                type="checkbox"
                checked={selectedDepartments.includes(dept)}
                onChange={() =>
                  toggleItem(selectedDepartments, setSelectedDepartments, dept)
                }
                className="h-4 w-4 accent-[#081B20] rounded cursor-pointer"
              />
              <span>{dept}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Style & Type */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#081B20]">
          Style &amp; Type
        </h3>
        <div className="space-y-2">
          {SUB_CATEGORIES.map((sub) => (
            <label
              key={sub}
              className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer hover:text-[#081B20]"
            >
              <input
                type="checkbox"
                checked={selectedSubCategories.includes(sub)}
                onChange={() =>
                  toggleItem(selectedSubCategories, setSelectedSubCategories, sub)
                }
                className="h-4 w-4 accent-[#081B20] rounded cursor-pointer"
              />
              <span>{sub}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Offers & Highlights */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#081B20]">
          Offers &amp; Picks
        </h3>
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={discountedOnly}
            onChange={(e) => setDiscountedOnly(e.target.checked)}
            className="h-4 w-4 accent-[#F97316] rounded cursor-pointer"
          />
          <span>On Sale / Discounted</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={bestsellerOnly}
            onChange={(e) => setBestsellerOnly(e.target.checked)}
            className="h-4 w-4 accent-[#F97316] rounded cursor-pointer"
          />
          <span>Bestsellers Only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F3F6] text-[#081B20]">
      <Nav />

      <main className="flex-1 w-full px-3 sm:px-5 lg:px-6 py-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start">
          {/* Left Fixed-Width Flipkart Filter Sidebar */}
          <aside className="hidden lg:block w-64 xl:w-72 shrink-0 rounded-lg border border-slate-200 bg-white p-5 sticky top-28">
            <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FiSliders className="text-[#F97316]" />
                <h2 className="text-base font-bold text-[#081B20]">Filters</h2>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[11px] font-bold uppercase tracking-wider text-[#0D9488] hover:text-[#F97316] cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>
            {renderFilterSections()}
          </aside>

          {/* Right Full-Width Product Marketplace Area */}
          <section className="flex-1 min-w-0 w-full rounded-lg border border-slate-200 bg-white">
            {/* Top Header & Flipkart Inline Sort Bar */}
            <div className="px-4 sm:px-6 pt-4 pb-0 border-b border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Link to="/" className="hover:text-[#081B20]">
                    Home
                  </Link>
                  <span>/</span>
                  <span className="font-semibold text-[#081B20]">Collections</span>
                  {selectedDepartments.length > 0 && (
                    <>
                      <span>/</span>
                      <span className="font-semibold text-[#0D9488]">
                        {selectedDepartments.join(", ")}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen((prev) => !prev)}
                    className="lg:hidden inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-[#F1F3F6] px-3 py-1.5 text-xs font-semibold text-[#081B20] cursor-pointer"
                  >
                    <FiFilter className="text-xs" />
                    Filters
                  </button>
                  <span>
                    Showing{" "}
                    <strong className="text-[#081B20]">
                      1 – {filteredAndSorted.length}
                    </strong>{" "}
                    of {products.length} products
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <h1 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-bold text-[#081B20] pb-2.5">
                  Fashion &amp; Apparel
                </h1>

                {/* Sort Tabs */}
                <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm">
                  <span className="font-bold text-[#081B20] pb-2.5 hidden sm:inline">
                    Sort By
                  </span>
                  {SORT_TABS.map((tab) => {
                    const active = sortBy === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSortBy(tab.id)}
                        className={`pb-2.5 border-b-2 transition cursor-pointer whitespace-nowrap ${
                          active
                            ? "border-[#F97316] text-[#081B20] font-bold"
                            : "border-transparent text-slate-500 hover:text-[#081B20]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Mobile Filter Drawer */}
            {mobileFiltersOpen && (
              <div className="lg:hidden p-4 border-b border-slate-200 bg-[#FAF8F5]">
                {renderFilterSections()}
              </div>
            )}

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <div className="px-4 sm:px-6 py-3 border-b border-slate-100 bg-[#FAF8F5]/60 flex flex-wrap items-center gap-2">
                {selectedDepartments.map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    onClick={() =>
                      toggleItem(selectedDepartments, setSelectedDepartments, dept)
                    }
                    className="inline-flex items-center gap-1 rounded bg-[#081B20] px-2.5 py-1 text-xs font-semibold text-[#86D7E5] cursor-pointer"
                  >
                    {dept}
                    <FiX className="text-xs" />
                  </button>
                ))}
                {selectedSubCategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() =>
                      toggleItem(
                        selectedSubCategories,
                        setSelectedSubCategories,
                        sub
                      )
                    }
                    className="inline-flex items-center gap-1 rounded bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#081B20] cursor-pointer"
                  >
                    {sub}
                    <FiX className="text-xs" />
                  </button>
                ))}
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery?.("")}
                    className="inline-flex items-center gap-1 rounded bg-orange-50 border border-orange-200 px-2.5 py-1 text-xs font-semibold text-[#F97316] cursor-pointer"
                  >
                    &ldquo;{searchQuery.trim()}&rdquo;
                    <FiX className="text-xs" />
                  </button>
                )}
              </div>
            )}

            {/* Full-Width Product Grid */}
            <div className="p-3 sm:p-5">
              {filteredAndSorted.length === 0 ? (
                <div className="py-16 px-6 text-center space-y-3">
                  <p className="font-[family-name:var(--font-display)] text-lg font-bold text-[#081B20]">
                    No products match your filters
                  </p>
                  <p className="text-sm text-slate-500">
                    Try clearing a filter or searching another garment style.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="rounded-lg bg-[#081B20] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#F97316] transition cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4">
                  {filteredAndSorted.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Collections;
