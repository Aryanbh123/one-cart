import axios from "axios";
import { useCallback, useContext, useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheckCircle,
  FiList,
  FiPlusCircle,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiShoppingBag,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { adminDataContext } from "../Context/AdminContext";
import { authDataContext } from "../Context/AuthContext";

const QUICK_MODULES = [
  {
    to: "/add",
    title: "Add New Product",
    description: "Upload product imagery, sizes, pricing, and category tags.",
    icon: FiPlusCircle,
    cta: "Open Form",
  },
  {
    to: "/list",
    title: "Product Catalog",
    description: "Review listed items, stock availability, and pricing updates.",
    icon: FiList,
    cta: "Browse List",
  },
  {
    to: "/orders",
    title: "Customer Orders",
    description: "Inspect incoming purchases, payment status, and dispatch.",
    icon: FiShoppingBag,
    cta: "View Orders",
  },
];

function Home() {
  const { serverUrl } = useContext(authDataContext) || {};
  const { adminData } = useContext(adminDataContext) || {};
  const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [apiConnected, setApiConnected] = useState(true);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadUsers = useCallback(
    async (query = "") => {
      setLoadingUsers(true);
      setError("");
      try {
        const params = query.trim() ? { search: query.trim() } : undefined;
        const res = await axios.get(`${apiBase}/api/user/all`, {
          params,
          withCredentials: true,
        });
        setUsers(res.data?.users || []);
        setApiConnected(true);
      } catch (err) {
        setApiConnected(false);
        setError(
          err.response?.data?.message ||
            "Could not load registered customers from the backend."
        );
      } finally {
        setLoadingUsers(false);
      }
    },
    [apiBase]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, loadUsers]);

  const handleDeleteUser = async (userId, userName) => {
    setDeletingId(userId);
    setError("");
    setStatusMessage("");
    try {
      await axios.delete(`${apiBase}/api/user/${userId}`, {
        withCredentials: true,
      });
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      setConfirmDeleteId(null);
      setStatusMessage(`Removed "${userName}" from the customer directory.`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user.");
    } finally {
      setDeletingId(null);
    }
  };

  const stats = [
    {
      step: "01",
      label: "Registered Customers",
      value: loadingUsers ? "—" : String(users.length),
      hint: search.trim() ? "Matching filter" : "Active user accounts",
      icon: FiUsers,
    },
    {
      step: "02",
      label: "Store Departments",
      value: "03",
      hint: "Men • Women • Kids",
      icon: FiList,
    },
    {
      step: "03",
      label: "Admin Session",
      value: "Verified",
      hint: adminData?.email || "Authenticated",
      icon: FiShield,
    },
    {
      step: "04",
      label: "Backend API",
      value: apiConnected ? "Online" : "Offline",
      hint: "MongoDB User Sync",
      icon: FiShoppingBag,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Bold Petrol-Ink Operations Banner */}
      <section className="rounded-3xl bg-[#081B20] px-6 py-8 sm:px-10 sm:py-10 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#86D7E5]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#F97316]/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#86D7E5]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" />
              One Cart • Store Overview
            </span>
            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Operations &amp; <span className="text-[#86D7E5]">Customer Hub</span>
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Manage your apparel catalog, track customer accounts, and keep storefront operations moving smoothly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/add"
              className="inline-flex items-center gap-2 rounded-full bg-[#F97316] px-6 py-3 text-sm font-semibold text-white hover:bg-[#EA580C] transition"
            >
              <FiPlusCircle className="text-base" />
              Add Product
            </Link>
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              View Orders
            </Link>
          </div>
        </div>
      </section>

      {/* Architectural KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#081B20]/10 bg-white p-5 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold tracking-widest text-[#F97316]">
                  {stat.step}
                </span>
                <span className="h-9 w-9 rounded-xl bg-[#FAF8F5] border border-[#081B20]/10 text-[#081B20] flex items-center justify-center">
                  <Icon className="text-base" />
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
                <p className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[#081B20] mt-1">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-400 mt-1 truncate">{stat.hint}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Quick Storefront Modules */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {QUICK_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.to}
              to={mod.to}
              className="group rounded-2xl border border-[#081B20]/10 bg-white p-6 hover:border-[#081B20] hover:shadow-md transition flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="h-10 w-10 rounded-xl bg-[#081B20] text-[#86D7E5] flex items-center justify-center shrink-0">
                  <Icon className="text-lg" />
                </span>
                <FiArrowRight className="text-slate-400 group-hover:text-[#F97316] group-hover:translate-x-1 transition" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#081B20]">{mod.title}</h2>
                <p className="text-xs leading-relaxed text-slate-500 mt-1">
                  {mod.description}
                </p>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
                {mod.cta} →
              </span>
            </Link>
          );
        })}
      </section>

      {/* Live Customer Directory (Backed by userController: /api/user/all & /:id) */}
      <section className="rounded-3xl border border-[#081B20]/10 bg-white overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0D9488]">
              Live Directory
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#081B20] mt-0.5">
              Registered Customers
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email..."
                className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5] pl-9 pr-3.5 py-2 text-xs sm:text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => loadUsers(search)}
              disabled={loadingUsers}
              aria-label="Refresh customer list"
              className="p-2.5 rounded-xl border border-[#081B20]/15 text-[#081B20] hover:bg-[#FAF8F5] disabled:opacity-50 transition cursor-pointer"
            >
              <FiRefreshCw className={`text-sm ${loadingUsers ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {(error || statusMessage) && (
          <div className="px-6 pt-4">
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-700"
              >
                <FiAlertCircle className="shrink-0 text-base" />
                <span>{error}</span>
              </div>
            )}
            {statusMessage && (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs sm:text-sm text-teal-800"
              >
                <FiCheckCircle className="shrink-0 text-base text-[#0D9488]" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>
        )}

        <div className="overflow-x-auto">
          {loadingUsers ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading registered customers...
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-sm font-semibold text-[#081B20]">
                {search.trim()
                  ? `No customers matching "${search.trim()}"`
                  : "No registered customers yet"}
              </p>
              <p className="text-xs text-slate-500">
                New accounts created on the storefront will appear here automatically.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-[#FAF8F5]/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Customer</th>
                  <th className="py-3.5 px-6">Email</th>
                  <th className="py-3.5 px-6">Joined</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((user) => {
                  const initial = user.name
                    ? user.name.trim().charAt(0).toUpperCase()
                    : "U";
                  const joined = user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "—";
                  const isConfirming = confirmDeleteId === user._id;

                  return (
                    <tr key={user._id} className="hover:bg-[#FAF8F5]/60 transition">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <span className="h-8 w-8 rounded-full bg-[#081B20] text-[#86D7E5] text-xs font-bold flex items-center justify-center shrink-0">
                            {initial}
                          </span>
                          <span className="font-semibold text-[#081B20]">
                            {user.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-slate-600">{user.email}</td>
                      <td className="py-3.5 px-6 text-xs text-slate-500 whitespace-nowrap">
                        {joined}
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(user._id, user.name)}
                              disabled={deletingId === user._id}
                              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                            >
                              {deletingId === user._id ? "Deleting..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(user._id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <FiTrash2 className="text-xs" />
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;
