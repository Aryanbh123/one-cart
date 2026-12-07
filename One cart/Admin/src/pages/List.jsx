import axios from "axios";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiEye,
  FiGrid,
  FiList,
  FiPlusCircle,
  FiRefreshCw,
  FiSearch,
  FiStar,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { authDataContext } from "../Context/AuthContext";

const CATEGORY_TABS = ["All", "Men", "Women", "Kids"];

function List() {
  const { serverUrl } = useContext(authDataContext) || {};
  const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";

  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [bestsellerOnly, setBestsellerOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("table");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (category !== "All") params.category = category;
      if (bestsellerOnly) params.bestseller = "true";
      if (search.trim()) params.search = search.trim();

      const res = await axios.get(`${apiBase}/api/product/list`, {
        params,
        withCredentials: true,
      });
      setProducts(res.data?.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load products. Make sure the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }, [apiBase, category, bestsellerOnly, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, 220);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  const handleDelete = async (id, name) => {
    setDeletingId(id);
    setError("");
    setStatusMessage("");
    try {
      await axios.delete(`${apiBase}/api/product/${id}`, {
        withCredentials: true,
      });
      setProducts((prev) => prev.filter((item) => item._id !== id));
      setConfirmDeleteId(null);
      if (selectedProduct?._id === id) setSelectedProduct(null);
      setStatusMessage(`Removed "${name}" from the catalog.`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  const resetFilters = () => {
    setCategory("All");
    setBestsellerOnly(false);
    setSearch("");
  };

  const summary = useMemo(() => {
    const bestsellers = products.filter((p) => p.bestseller).length;
    return {
      total: products.length,
      bestsellers,
    };
  }, [products]);

  const hasActiveFilters =
    category !== "All" || bestsellerOnly || Boolean(search.trim());

  const renderDeleteControls = (product) => {
    const isConfirming = confirmDeleteId === product._id;
    const isDeleting = deletingId === product._id;

    if (isConfirming) {
      return (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleDelete(product._id, product.name)}
            disabled={isDeleting}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
          >
            {isDeleting ? "Removing..." : "Confirm"}
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteId(null)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => setConfirmDeleteId(product._id)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
      >
        <FiTrash2 className="text-xs" />
        Remove
      </button>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F97316]">
            One Cart • Inventory
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-[#081B20] mt-1">
            Product Catalog
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Showing <strong className="text-[#081B20]">{summary.total}</strong> item(s)
            {summary.bestsellers > 0 && ` • ${summary.bestsellers} bestseller(s)`}.
          </p>
        </div>

        <Link
          to="/add"
          className="inline-flex items-center gap-2 rounded-full bg-[#081B20] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#F97316] transition w-fit"
        >
          <FiPlusCircle className="text-base" />
          Add New Product
        </Link>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="rounded-2xl border border-[#081B20]/10 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setCategory(tab)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#081B20] text-[#86D7E5]"
                    : "bg-[#FAF8F5] text-slate-600 hover:text-[#081B20] hover:bg-slate-200/70"
                }`}
              >
                {tab}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setBestsellerOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
              bestsellerOnly
                ? "bg-[#F97316] border-[#F97316] text-white"
                : "bg-white border-[#081B20]/15 text-slate-600 hover:border-[#081B20]"
            }`}
          >
            <FiStar className="text-xs" />
            Bestsellers
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or sub-category..."
              className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5] pl-9 pr-3.5 py-2 text-xs sm:text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none"
            />
          </div>

          {/* View Mode Toggle */}
          <div className="inline-flex rounded-xl border border-[#081B20]/15 bg-[#FAF8F5] p-1">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#081B20] text-[#86D7E5]"
                  : "text-slate-500 hover:text-[#081B20]"
              }`}
            >
              <FiList className="text-sm" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#081B20] text-[#86D7E5]"
                  : "text-slate-500 hover:text-[#081B20]"
              }`}
            >
              <FiGrid className="text-sm" />
            </button>
          </div>

          <button
            type="button"
            onClick={loadProducts}
            disabled={loading}
            aria-label="Refresh products"
            className="p-2.5 rounded-xl border border-[#081B20]/15 bg-white text-[#081B20] hover:bg-[#FAF8F5] disabled:opacity-50 transition cursor-pointer"
          >
            <FiRefreshCw className={`text-sm ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700"
        >
          <FiAlertCircle className="shrink-0 text-base" />
          <span>{error}</span>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3.5 text-sm text-teal-800"
        >
          <FiCheckCircle className="shrink-0 text-base text-[#0D9488]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Main Catalog Area */}
      {loading ? (
        <div className="rounded-3xl border border-[#081B20]/10 bg-white p-14 text-center text-sm text-slate-500">
          Loading products from MongoDB...
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl border border-[#081B20]/10 bg-white p-14 text-center space-y-4">
          <p className="font-[family-name:var(--font-display)] text-lg font-bold text-[#081B20]">
            {hasActiveFilters
              ? "No products match your current filters"
              : "Your catalog is empty"}
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {hasActiveFilters
              ? "Try clearing the search query or switching department tabs."
              : "Publish your first apparel item with Cloudinary photos in the Add Product studio."}
          </p>
          <div className="pt-1">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-full bg-[#081B20] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#F97316] transition cursor-pointer"
              >
                Reset Filters
              </button>
            ) : (
              <Link
                to="/add"
                className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#EA580C] transition"
              >
                <FiPlusCircle className="text-sm" />
                Add First Product
              </Link>
            )}
          </div>
        </div>
      ) : viewMode === "table" ? (
        <div className="rounded-3xl border border-[#081B20]/10 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-[#FAF8F5]/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Product</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4">Sizes</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {products.map((product) => {
                  const discountPct =
                    product.originalPrice && product.originalPrice > product.price
                      ? Math.round(
                          ((product.originalPrice - product.price) /
                            product.originalPrice) *
                            100
                        )
                      : null;

                  return (
                    <tr key={product._id} className="hover:bg-[#FAF8F5]/60 transition">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3.5">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="h-16 w-12 rounded-xl overflow-hidden bg-[#F1EFEA] shrink-0 border border-[#081B20]/10 cursor-pointer"
                          >
                            <img
                              src={product.image1}
                              alt={product.name}
                              className="h-full w-full object-cover object-top"
                            />
                          </button>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              className="text-left font-bold text-[#081B20] hover:text-[#0D9488] transition line-clamp-1 cursor-pointer"
                            >
                              {product.name}
                            </button>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              {product.badge && (
                                <span className="rounded-full bg-[#081B20] px-2.5 py-0.5 text-[10px] font-semibold text-[#86D7E5]">
                                  {product.badge}
                                </span>
                              )}
                              {product.bestseller && (
                                <span className="rounded-full bg-orange-50 border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-[#F97316]">
                                  ★ Bestseller
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-semibold text-[#081B20]">
                          {product.category}
                        </p>
                        <p className="text-xs text-slate-500">
                          {product.subCategory}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[160px]">
                          {(product.sizes || []).map((sz) => (
                            <span
                              key={sz}
                              className="px-2 py-0.5 rounded-md bg-[#FAF8F5] border border-[#081B20]/10 text-[11px] font-semibold text-[#081B20]"
                            >
                              {sz}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-baseline gap-2">
                          <span className="font-extrabold text-[#081B20]">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </span>
                          {discountPct && (
                            <span className="text-[11px] font-bold text-[#F97316]">
                              -{discountPct}%
                            </span>
                          )}
                        </div>
                        {product.originalPrice && (
                          <p className="text-xs text-slate-400 line-through">
                            ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            aria-label={`Inspect ${product.name}`}
                            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:border-[#081B20] hover:text-[#081B20] transition cursor-pointer"
                          >
                            <FiEye className="text-sm" />
                          </button>
                          {renderDeleteControls(product)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((product) => (
            <article
              key={product._id}
              className="rounded-2xl border border-[#081B20]/10 bg-white overflow-hidden flex flex-col justify-between hover:shadow-md transition"
            >
              <div className="relative aspect-[3/4] bg-[#F1EFEA] overflow-hidden">
                <img
                  src={product.image1}
                  alt={product.name}
                  onClick={() => setSelectedProduct(product)}
                  className="h-full w-full object-cover object-top cursor-pointer hover:scale-105 transition-transform duration-500"
                />
                {product.badge && (
                  <span className="absolute top-3 left-3 rounded-full bg-[#081B20] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#86D7E5]">
                    {product.badge}
                  </span>
                )}
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    {product.category} • {product.subCategory}
                  </p>
                  <h3 className="text-sm font-bold text-[#081B20] mt-1 line-clamp-1">
                    {product.name}
                  </h3>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-base font-extrabold text-[#081B20]">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </span>
                  <div className="flex gap-1">
                    {(product.sizes || []).slice(0, 3).map((sz) => (
                      <span
                        key={sz}
                        className="px-1.5 py-0.5 rounded bg-[#FAF8F5] text-[10px] font-semibold text-[#081B20]"
                      >
                        {sz}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="text-xs font-semibold text-[#0D9488] hover:text-[#081B20] cursor-pointer"
                  >
                    Inspect
                  </button>
                  {renderDeleteControls(product)}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Quick Product Inspect Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setSelectedProduct(null)}
            className="fixed inset-0 bg-[#081B20]/55 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-white border border-[#081B20]/10 overflow-hidden shadow-2xl">
            <div className="bg-[#081B20] px-6 py-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#86D7E5]">
                Product Details
              </span>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-full text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <FiX className="text-base" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  selectedProduct.image1,
                  selectedProduct.image2,
                  selectedProduct.image3,
                  selectedProduct.image4,
                ]
                  .filter(Boolean)
                  .map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="aspect-[3/4] rounded-xl overflow-hidden bg-[#F1EFEA] border border-[#081B20]/10"
                    >
                      <img
                        src={url}
                        alt={`${selectedProduct.name} ${idx + 1}`}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ))}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
                    {selectedProduct.category} • {selectedProduct.subCategory}
                  </span>
                  <span className="text-lg font-extrabold text-[#081B20]">
                    ₹{Number(selectedProduct.price).toLocaleString("en-IN")}
                  </span>
                </div>
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#081B20]">
                  {selectedProduct.name}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  {selectedProduct.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-500 mr-1">
                    Sizes:
                  </span>
                  {(selectedProduct.sizes || []).map((sz) => (
                    <span
                      key={sz}
                      className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#081B20]/10 text-xs font-bold text-[#081B20]"
                    >
                      {sz}
                    </span>
                  ))}
                </div>
                {renderDeleteControls(selectedProduct)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default List;
