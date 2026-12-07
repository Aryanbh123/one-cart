import axios from "axios";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheck,
  FiCheckCircle,
  FiImage,
  FiRotateCcw,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { authDataContext } from "../Context/AuthContext";

const CATEGORIES = ["Men", "Women", "Kids"];

const SUB_CATEGORIES = [
  "Outerwear",
  "Topwear",
  "Bottomwear",
  "Knitwear",
  "Dresses",
  "Tailoring",
  "Winterwear",
];

const BADGE_OPTIONS = [
  "",
  "New Arrival",
  "Bestseller",
  "Limited",
  "Editor's Pick",
  "Organic Cotton",
];

const ADULT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const KIDS_SIZES = ["2Y", "4Y", "6Y", "8Y", "10Y", "12Y"];

const IMAGE_SLOTS = [
  { key: "image1", label: "Primary Image", required: true },
  { key: "image2", label: "Angle 2", required: false },
  { key: "image3", label: "Angle 3", required: false },
  { key: "image4", label: "Detail Shot", required: false },
];

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
]);

const INITIAL_FORM = {
  name: "",
  description: "",
  price: "",
  originalPrice: "",
  category: "Men",
  subCategory: "Outerwear",
  badge: "New Arrival",
  bestseller: false,
};

function Add() {
  const { serverUrl } = useContext(authDataContext) || {};
  const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";

  const [form, setForm] = useState(INITIAL_FORM);
  const [sizes, setSizes] = useState(["S", "M", "L"]);
  const [images, setImages] = useState({
    image1: null,
    image2: null,
    image3: null,
    image4: null,
  });
  const [previews, setPreviews] = useState({
    image1: "",
    image2: "",
    image3: "",
    image4: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const previewsRef = useRef(previews);
  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);

  useEffect(() => {
    return () => {
      Object.values(previewsRef.current).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, []);

  const availableSizes = form.category === "Kids" ? KIDS_SIZES : ADULT_SIZES;

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setError("");
    setSuccess("");

    if (name === "category") {
      const nextDefaultSizes = value === "Kids" ? ["4Y", "6Y", "8Y"] : ["S", "M", "L"];
      setSizes(nextDefaultSizes);
    }

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleSize = (size) => {
    setError("");
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleImageSelect = (slotKey, file) => {
    if (!file) return;
    setError("");
    setSuccess("");

    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Please upload a valid image (.jpg, .png, .webp, .avif, or .svg).");
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(`"${file.name}" exceeds the 5 MB file size limit.`);
      return;
    }

    const nextPreview = URL.createObjectURL(file);
    setPreviews((prev) => {
      if (prev[slotKey]) URL.revokeObjectURL(prev[slotKey]);
      return { ...prev, [slotKey]: nextPreview };
    });
    setImages((prev) => ({ ...prev, [slotKey]: file }));
  };

  const handleImageClear = (slotKey) => {
    setPreviews((prev) => {
      if (prev[slotKey]) URL.revokeObjectURL(prev[slotKey]);
      return { ...prev, [slotKey]: "" };
    });
    setImages((prev) => ({ ...prev, [slotKey]: null }));
  };

  const resetAll = () => {
    Object.values(previews).forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });
    setForm(INITIAL_FORM);
    setSizes(["S", "M", "L"]);
    setImages({ image1: null, image2: null, image3: null, image4: null });
    setPreviews({ image1: "", image2: "", image3: "", image4: "" });
  };

  const discountPct = useMemo(() => {
    const p = Number(form.price);
    const orig = Number(form.originalPrice);
    if (p > 0 && orig > p) {
      return Math.round(((orig - p) / orig) * 100);
    }
    return null;
  }, [form.price, form.originalPrice]);

  const validateBeforeSubmit = () => {
    if (!images.image1) return "Please upload a primary product image (Slot 1).";
    if (!form.name.trim()) return "Please enter a product title.";
    if (!form.description.trim()) return "Please enter a product description.";
    const p = Number(form.price);
    if (form.price === "" || !Number.isFinite(p) || p < 0) {
      return "Please enter a valid non-negative selling price.";
    }
    if (form.originalPrice !== "") {
      const orig = Number(form.originalPrice);
      if (!Number.isFinite(orig) || orig < 0) {
        return "Compare-at price must be a valid non-negative number.";
      }
    }
    if (sizes.length === 0) return "Select at least one available size.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validateBeforeSubmit();
    if (validationError) {
      setError(validationError);
      return;
    }

    const formData = new FormData();
    formData.append("name", form.name.trim());
    formData.append("description", form.description.trim());
    formData.append("price", String(Number(form.price)));
    if (form.originalPrice !== "") {
      formData.append("originalPrice", String(Number(form.originalPrice)));
    }
    formData.append("category", form.category);
    formData.append("subCategory", form.subCategory);
    formData.append("sizes", JSON.stringify(sizes));
    formData.append("bestseller", String(form.bestseller));
    if (form.badge.trim()) {
      formData.append("badge", form.badge.trim());
    }

    IMAGE_SLOTS.forEach(({ key }) => {
      if (images[key]) {
        formData.append(key, images[key]);
      }
    });

    setSubmitting(true);
    try {
      const response = await axios.post(`${apiBase}/api/product/add`, formData, {
        withCredentials: true,
      });
      const createdName = response.data?.product?.name || form.name.trim();
      resetAll();
      setSuccess(`"${createdName}" published to the One Cart catalog!`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not add product. Check that the backend and Cloudinary keys are active."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const readinessChecks = [
    { label: "Primary image uploaded", ok: Boolean(images.image1) },
    { label: "Title & description filled", ok: Boolean(form.name.trim() && form.description.trim()) },
    { label: "Valid selling price set", ok: form.price !== "" && Number(form.price) >= 0 },
    { label: "At least one size selected", ok: sizes.length > 0 },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F97316]">
            One Cart • Catalog Studio
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-[#081B20] mt-1">
            Add New Product
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload up to 4 studio photos, set pricing and sizes, and publish directly to your storefront.
          </p>
        </div>

        <Link
          to="/list"
          className="inline-flex items-center gap-2 rounded-full border border-[#081B20]/15 bg-white px-4 py-2 text-xs font-semibold text-[#081B20] hover:border-[#081B20] transition w-fit"
        >
          View Product List
          <FiArrowRight className="text-xs" />
        </Link>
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

      {success && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3.5 text-sm text-teal-800"
        >
          <div className="flex items-center gap-2.5">
            <FiCheckCircle className="shrink-0 text-base text-[#0D9488]" />
            <span>{success}</span>
          </div>
          <Link
            to="/list"
            className="text-xs font-bold uppercase tracking-wider text-[#081B20] hover:text-[#F97316]"
          >
            Inspect Catalog →
          </Link>
        </div>
      )}

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form Column */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 space-y-6 rounded-3xl border border-[#081B20]/10 bg-white p-6 sm:p-8"
        >
          {/* 1. Product Imagery */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-[#081B20]">
                Product Imagery <span className="text-[#F97316]">*</span>
              </label>
              <span className="text-xs text-slate-400">
                JPG, PNG, WEBP • Max 5 MB each
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {IMAGE_SLOTS.map(({ key, label, required }) => {
                const previewUrl = previews[key];
                return (
                  <div key={key} className="relative">
                    <label
                      htmlFor={`upload-${key}`}
                      className={`group relative flex flex-col items-center justify-center aspect-[3/4] rounded-2xl border-2 border-dashed overflow-hidden cursor-pointer transition ${
                        previewUrl
                          ? "border-[#081B20]/20 bg-[#F1EFEA]"
                          : "border-[#081B20]/20 bg-[#FAF8F5] hover:border-[#0D9488] hover:bg-teal-50/30"
                      }`}
                    >
                      {previewUrl ? (
                        <img
                          src={previewUrl}
                          alt={label}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex flex-col items-center text-center px-3 space-y-2">
                          <span className="h-9 w-9 rounded-xl bg-white border border-[#081B20]/10 text-[#081B20] flex items-center justify-center group-hover:bg-[#081B20] group-hover:text-[#86D7E5] transition">
                            <FiUploadCloud className="text-base" />
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-[#081B20]">
                              {label}
                            </p>
                            {required && (
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#F97316] mt-0.5">
                                Required
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                      <input
                        id={`upload-${key}`}
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          handleImageSelect(key, e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>

                    {previewUrl && (
                      <button
                        type="button"
                        onClick={() => handleImageClear(key)}
                        aria-label={`Remove ${label}`}
                        className="absolute top-2 right-2 h-7 w-7 rounded-full bg-[#081B20]/85 text-white flex items-center justify-center hover:bg-rose-600 transition cursor-pointer"
                      >
                        <FiX className="text-xs" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Title & Description */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <div>
              <label
                htmlFor="product-name"
                className="block text-sm font-bold text-[#081B20] mb-1.5"
              >
                Product Title <span className="text-[#F97316]">*</span>
              </label>
              <input
                id="product-name"
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleFieldChange}
                placeholder="e.g. Slate Brushed Wool Overshirt"
                className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5]/70 px-4 py-3 text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#86D7E5]/40 transition"
              />
            </div>

            <div>
              <label
                htmlFor="product-description"
                className="block text-sm font-bold text-[#081B20] mb-1.5"
              >
                Product Description <span className="text-[#F97316]">*</span>
              </label>
              <textarea
                id="product-description"
                name="description"
                rows={3}
                required
                value={form.description}
                onChange={handleFieldChange}
                placeholder="Describe fabric weight, tailoring fit, and styling notes..."
                className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5]/70 px-4 py-3 text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#86D7E5]/40 transition resize-none"
              />
            </div>
          </div>

          {/* 3. Department, Sub-Category & Badge */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label
                htmlFor="product-category"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Department
              </label>
              <select
                id="product-category"
                name="category"
                value={form.category}
                onChange={handleFieldChange}
                className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5]/70 px-3.5 py-2.5 text-sm font-medium text-[#081B20] focus:border-[#081B20] focus:bg-white focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="product-subcategory"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Sub-Category
              </label>
              <select
                id="product-subcategory"
                name="subCategory"
                value={form.subCategory}
                onChange={handleFieldChange}
                className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5]/70 px-3.5 py-2.5 text-sm font-medium text-[#081B20] focus:border-[#081B20] focus:bg-white focus:outline-none"
              >
                {SUB_CATEGORIES.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="product-badge"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Highlight Badge
              </label>
              <select
                id="product-badge"
                name="badge"
                value={form.badge}
                onChange={handleFieldChange}
                className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5]/70 px-3.5 py-2.5 text-sm font-medium text-[#081B20] focus:border-[#081B20] focus:bg-white focus:outline-none"
              >
                {BADGE_OPTIONS.map((b) => (
                  <option key={b || "none"} value={b}>
                    {b || "No Badge"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4. Pricing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="product-price"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Selling Price (₹) <span className="text-[#F97316]">*</span>
              </label>
              <input
                id="product-price"
                name="price"
                type="number"
                min="0"
                required
                value={form.price}
                onChange={handleFieldChange}
                placeholder="3499"
                className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5]/70 px-4 py-2.5 text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="product-original-price"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Compare-at MRP (₹) <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                id="product-original-price"
                name="originalPrice"
                type="number"
                min="0"
                value={form.originalPrice}
                onChange={handleFieldChange}
                placeholder="4299"
                className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5]/70 px-4 py-2.5 text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* 5. Size Pills */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#081B20]">
                Available Sizes <span className="text-[#F97316]">*</span>
              </span>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSizes([...availableSizes])}
                  className="text-[#0D9488] hover:text-[#081B20] cursor-pointer"
                >
                  Select all
                </button>
                <button
                  type="button"
                  onClick={() => setSizes([])}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {availableSizes.map((size) => {
                const selected = sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      selected
                        ? "bg-[#081B20] text-[#86D7E5] shadow-xs"
                        : "bg-[#FAF8F5] border border-[#081B20]/15 text-slate-600 hover:border-[#081B20]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6. Bestseller Toggle & Actions */}
          <div className="pt-2 border-t border-slate-100 space-y-5">
            <label className="flex items-center justify-between gap-4 rounded-2xl border border-[#081B20]/10 bg-[#FAF8F5] px-4 py-3.5 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-[#081B20]">
                  Feature in Bestsellers
                </p>
                <p className="text-xs text-slate-500">
                  Highlight this item in top storefront recommendations.
                </p>
              </div>
              <input
                type="checkbox"
                name="bestseller"
                checked={form.bestseller}
                onChange={handleFieldChange}
                className="h-5 w-5 accent-[#F97316] rounded cursor-pointer"
              />
            </label>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-[#081B20] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#F97316] focus:outline-none focus:ring-3 focus:ring-[#F97316]/30 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
              >
                {submitting ? "Uploading & Publishing..." : "Publish Product"}
              </button>

              <button
                type="button"
                onClick={resetAll}
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#081B20]/15 bg-white px-5 py-3.5 text-sm font-semibold text-[#081B20] hover:bg-slate-50 disabled:opacity-50 transition cursor-pointer"
              >
                <FiRotateCcw className="text-sm" />
                Reset
              </button>
            </div>
          </div>
        </form>

        {/* Right Sticky Live Storefront Preview Column */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          {/* Live Card Preview */}
          <div className="rounded-3xl border border-[#081B20]/10 bg-white overflow-hidden shadow-xs">
            <div className="bg-[#081B20] px-5 py-3.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#86D7E5]">
                Live Storefront Card
              </span>
              <span className="h-2 w-2 rounded-full bg-[#F97316]" />
            </div>

            <div className="p-6 bg-[#FAF8F5]">
              <div className="max-w-[290px] mx-auto rounded-2xl border border-[#081B20]/10 bg-white overflow-hidden shadow-sm">
                <div className="relative aspect-[3/4] bg-[#F1EFEA] flex items-center justify-center overflow-hidden">
                  {previews.image1 ? (
                    <img
                      src={previews.image1}
                      alt="Product preview"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="text-center px-6 space-y-2 text-slate-400">
                      <FiImage className="mx-auto text-3xl" />
                      <p className="text-xs font-medium">
                        Upload Primary Image to preview
                      </p>
                    </div>
                  )}

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    {form.badge && (
                      <span className="rounded-full bg-[#081B20] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#86D7E5]">
                        {form.badge}
                      </span>
                    )}
                    {discountPct && (
                      <span className="rounded-full bg-[#F97316] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                        -{discountPct}%
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                    <span>
                      {form.category} • {form.subCategory}
                    </span>
                    {form.bestseller && (
                      <span className="text-[#F97316]">★ Bestseller</span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-[#081B20] leading-snug line-clamp-2">
                    {form.name.trim() || "Untitled Apparel Piece"}
                  </h3>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-extrabold text-[#081B20]">
                        ₹
                        {form.price !== "" && Number(form.price) >= 0
                          ? Number(form.price).toLocaleString("en-IN")
                          : "0"}
                      </span>
                      {discountPct && (
                        <span className="text-xs text-slate-400 line-through">
                          ₹{Number(form.originalPrice).toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {sizes.slice(0, 4).map((sz) => (
                        <span
                          key={sz}
                          className="px-1.5 py-0.5 rounded bg-[#FAF8F5] text-[10px] font-semibold text-[#081B20]"
                        >
                          {sz}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Publish Readiness Checklist */}
          <div className="rounded-2xl border border-[#081B20]/10 bg-white p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#081B20]">
              Publish Checklist
            </p>
            <ul className="space-y-2">
              {readinessChecks.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center gap-2.5 text-xs font-medium"
                >
                  <span
                    className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${
                      item.ok
                        ? "bg-teal-50 text-[#0D9488]"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <FiCheck className="text-[11px]" />
                  </span>
                  <span className={item.ok ? "text-[#081B20]" : "text-slate-400"}>
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Add;
