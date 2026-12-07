import axios from "axios";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiCreditCard,
  FiMapPin,
  FiPackage,
  FiPhone,
  FiRefreshCw,
  FiSearch,
  FiTruck,
} from "react-icons/fi";
import { authDataContext } from "../Context/AuthContext";

const STATUS_OPTIONS = [
  "Order Placed",
  "Packing",
  "Shipped",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];

const STATUS_FILTERS = ["All", ...STATUS_OPTIONS];

const STATUS_BADGE_STYLES = {
  "Order Placed": "bg-slate-100 text-[#081B20] border-slate-200",
  Packing: "bg-amber-50 text-amber-800 border-amber-200",
  Shipped: "bg-sky-50 text-sky-800 border-sky-200",
  "Out for delivery": "bg-orange-50 text-[#EA580C] border-orange-200",
  Delivered: "bg-teal-50 text-[#0D9488] border-teal-200",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const formatOrderDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function Orders() {
  const { serverUrl } = useContext(authDataContext) || {};
  const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";

  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (statusFilter !== "All") params.status = statusFilter;
      if (search.trim()) params.search = search.trim();

      const res = await axios.get(`${apiBase}/api/order/list`, {
        params,
        withCredentials: true,
      });
      setOrders(res.data?.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load orders. Make sure the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }, [apiBase, statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 220);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    setError("");
    setStatusMessage("");
    try {
      const res = await axios.post(
        `${apiBase}/api/order/status`,
        { orderId, status: nextStatus },
        { withCredentials: true }
      );
      const updatedOrder = res.data?.order;
      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? updatedOrder || { ...order, status: nextStatus }
            : order
        )
      );
      setStatusMessage(
        `Order #${orderId.slice(-6).toUpperCase()} updated to "${nextStatus}".`
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const summary = useMemo(() => {
    const total = orders.length;
    const delivered = orders.filter((o) => o.status === "Delivered").length;
    const active = orders.filter(
      (o) => o.status !== "Delivered" && o.status !== "Cancelled"
    ).length;
    const revenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + Number(o.amount || 0), 0);

    return { total, delivered, active, revenue };
  }, [orders]);

  const kpis = [
    {
      step: "01",
      label: "Total Orders",
      value: loading ? "—" : String(summary.total),
      hint: statusFilter === "All" ? "All recorded orders" : `Filtered: ${statusFilter}`,
      icon: FiPackage,
    },
    {
      step: "02",
      label: "In Fulfillment",
      value: loading ? "—" : String(summary.active),
      hint: "Placed, packing, or in transit",
      icon: FiTruck,
    },
    {
      step: "03",
      label: "Delivered",
      value: loading ? "—" : String(summary.delivered),
      hint: "Completed dispatches",
      icon: FiCheckCircle,
    },
    {
      step: "04",
      label: "Gross Revenue",
      value: loading ? "—" : formatCurrency(summary.revenue),
      hint: "Excluding cancelled orders",
      icon: FiCreditCard,
    },
  ];

  const hasFilters = statusFilter !== "All" || Boolean(search.trim());

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F97316]">
            One Cart • Fulfillment
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-[#081B20] mt-1">
            Customer Orders
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor incoming checkouts, verify payment status, and update delivery progress.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-[#081B20]/15 bg-white px-4 py-2 text-xs font-semibold text-[#081B20] hover:border-[#081B20] disabled:opacity-50 transition w-fit cursor-pointer"
        >
          <FiRefreshCw className={`text-sm ${loading ? "animate-spin" : ""}`} />
          Refresh Orders
        </button>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#081B20]/10 bg-white p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold tracking-widest text-[#F97316]">
                  {kpi.step}
                </span>
                <span className="h-9 w-9 rounded-xl bg-[#FAF8F5] border border-[#081B20]/10 text-[#081B20] flex items-center justify-center">
                  <Icon className="text-base" />
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </p>
                <p className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#081B20] mt-1">
                  {kpi.value}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{kpi.hint}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Filter & Search Toolbar */}
      <div className="rounded-2xl border border-[#081B20]/10 bg-white p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#081B20] text-[#86D7E5]"
                      : "bg-[#FAF8F5] text-slate-600 hover:text-[#081B20] hover:bg-slate-200/70"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, city, phone, ID..."
              className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5] pl-9 pr-3.5 py-2 text-xs sm:text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none"
            />
          </div>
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

      {/* Orders List */}
      {loading ? (
        <div className="rounded-3xl border border-[#081B20]/10 bg-white p-14 text-center text-sm text-slate-500">
          Loading orders from MongoDB...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-[#081B20]/10 bg-white p-14 text-center space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-[#FAF8F5] border border-[#081B20]/10 text-[#081B20] flex items-center justify-center mx-auto">
            <FiPackage className="text-xl" />
          </div>
          <p className="font-[family-name:var(--font-display)] text-lg font-bold text-[#081B20]">
            {hasFilters ? "No orders match your filters" : "No customer orders yet"}
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {hasFilters
              ? "Try resetting your status filter or search query."
              : "When customers complete checkout on the storefront, their orders will appear here for fulfillment."}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter("All");
                setSearch("");
              }}
              className="rounded-full bg-[#081B20] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#F97316] transition cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const addr = order.address || {};
            const customerName =
              [addr.firstName, addr.lastName].filter(Boolean).join(" ") ||
              addr.name ||
              "Guest Customer";
            const badgeStyle =
              STATUS_BADGE_STYLES[order.status] ||
              "bg-slate-100 text-[#081B20] border-slate-200";
            const shortId = order._id ? order._id.slice(-6).toUpperCase() : "ORDER";
            const addressLine = [
              addr.street,
              addr.city,
              addr.state,
              addr.zipcode || addr.pincode,
              addr.country,
            ]
              .filter(Boolean)
              .join(", ");

            return (
              <article
                key={order._id}
                className="rounded-3xl border border-[#081B20]/10 bg-white overflow-hidden hover:border-[#081B20]/25 transition"
              >
                {/* Top Meta Bar */}
                <div className="px-6 py-3.5 bg-[#FAF8F5] border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-mono font-bold text-[#081B20] bg-white border border-[#081B20]/10 px-2.5 py-1 rounded-lg">
                      #{shortId}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-500">
                      <FiClock className="text-xs" />
                      {formatOrderDate(order.date || order.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] font-bold ${
                        order.payment
                          ? "bg-teal-50 text-[#0D9488] border-teal-200"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      {order.paymentMethod || "COD"} •{" "}
                      {order.payment ? "Paid" : "Pending"}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] font-bold ${badgeStyle}`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Order Content Grid */}
                <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Items Column */}
                  <div className="lg:col-span-5 space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Items ({(order.items || []).length})
                    </p>
                    <div className="space-y-2.5">
                      {(order.items || []).map((item, idx) => {
                        const thumb = item.image1 || item.image;
                        const qty = item.quantity ?? item.qty ?? 1;
                        return (
                          <div
                            key={`${item._id || item.id || item.name}-${idx}`}
                            className="flex items-center gap-3 rounded-xl bg-[#FAF8F5]/70 p-2.5 border border-[#081B20]/5"
                          >
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={item.name}
                                className="h-12 w-10 rounded-lg object-cover object-top bg-white shrink-0"
                              />
                            ) : (
                              <div className="h-12 w-10 rounded-lg bg-[#081B20] text-[#86D7E5] flex items-center justify-center shrink-0">
                                <FiPackage className="text-sm" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-[#081B20] truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                Qty: <strong className="text-[#081B20]">{qty}</strong>
                                {item.size && (
                                  <>
                                    {" "}
                                    • Size:{" "}
                                    <strong className="text-[#081B20]">
                                      {item.size}
                                    </strong>
                                  </>
                                )}
                              </p>
                            </div>
                            {item.price !== undefined && (
                              <span className="text-xs font-bold text-[#081B20] shrink-0">
                                {formatCurrency(Number(item.price) * Number(qty))}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Shipping Column */}
                  <div className="lg:col-span-4 space-y-2 text-sm">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Delivery Details
                    </p>
                    <p className="font-bold text-[#081B20]">{customerName}</p>
                    {addressLine && (
                      <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                        <FiMapPin className="mt-0.5 shrink-0 text-[#0D9488]" />
                        <span>{addressLine}</span>
                      </p>
                    )}
                    {addr.phone && (
                      <p className="flex items-center gap-2 text-xs text-slate-600">
                        <FiPhone className="shrink-0 text-[#0D9488]" />
                        <span>{addr.phone}</span>
                      </p>
                    )}
                    {addr.email && (
                      <p className="text-xs text-slate-500 pl-5">{addr.email}</p>
                    )}
                  </div>

                  {/* Amount & Status Control Column */}
                  <div className="lg:col-span-3 flex flex-col justify-between gap-4 lg:items-end lg:text-right">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Order Total
                      </p>
                      <p className="font-[family-name:var(--font-display)] text-2xl font-extrabold text-[#081B20] mt-0.5">
                        {formatCurrency(order.amount)}
                      </p>
                    </div>

                    <div className="w-full sm:w-56">
                      <label
                        htmlFor={`status-${order._id}`}
                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 text-left"
                      >
                        Update Status
                      </label>
                      <select
                        id={`status-${order._id}`}
                        value={order.status}
                        disabled={updatingId === order._id}
                        onChange={(e) =>
                          handleStatusChange(order._id, e.target.value)
                        }
                        className="w-full rounded-xl border border-[#081B20]/20 bg-[#FAF8F5] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#081B20] focus:border-[#081B20] focus:bg-white focus:outline-none disabled:opacity-60 cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Orders;
