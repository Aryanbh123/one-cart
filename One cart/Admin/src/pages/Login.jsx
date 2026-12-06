import axios from "axios";
import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiLock,
  FiMail,
  FiPackage,
  FiShield,
  FiShoppingBag,
} from "react-icons/fi";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import logoDarkSvg from "../assets/logo-dark.svg";
import logoSvg from "../assets/logo.svg";
import { adminDataContext } from "../Context/AdminContext";
import { authDataContext } from "../Context/AuthContext";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ADMIN_HIGHLIGHTS = [
  {
    icon: FiPackage,
    title: "Catalog Control",
    detail: "Add, price, and organize Men, Women & Kids inventory.",
  },
  {
    icon: FiShoppingBag,
    title: "Order Fulfillment",
    detail: "Track live checkouts, payments, and delivery milestones.",
  },
  {
    icon: FiShield,
    title: "Protected Session",
    detail: "Secured with HTTP-only JWT cookies for staff access only.",
  },
];

function Login() {
  const { serverUrl } = useContext(authDataContext) || {};
  const { getAdmin } = useContext(adminDataContext) || {};
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Please enter a valid admin email address.");
      return;
    }
    if (!password) {
      setError("Please enter your admin password.");
      return;
    }

    setLoading(true);
    try {
      const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";
      const response = await axios.post(
        `${apiBase}/api/auth/admin`,
        { email: email.trim(), password },
        { withCredentials: true }
      );

      await getAdmin?.();
      setSuccess(response.data?.message || "Admin login successful! Opening dashboard...");
      setPassword("");
      redirectTimerRef.current = setTimeout(() => navigate("/"), 700);
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Unable to reach the server. Make sure the backend is running.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#081B20] grid lg:grid-cols-12">
      {/* Left 50% Dark Petrol Admin Console Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-6 flex-col justify-between bg-[#081B20] p-12 xl:p-16 relative overflow-hidden">
        {/* Subtle Architectural Ambient Glow */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#86D7E5]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#F97316]/10 blur-3xl" />

        {/* Brand & Console Badge */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <img src={logoDarkSvg} alt="One Cart" className="h-10 w-auto" />
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#86D7E5]">
            <span className="h-2 w-2 rounded-full bg-[#F97316]" />
            Admin Console
          </span>
        </div>

        {/* Bold Editorial Headline + Capability Cards */}
        <div className="relative z-10 my-auto py-8 space-y-8 max-w-lg">
          <div className="space-y-4">
            <h1 className="font-[family-name:var(--font-display)] text-4xl xl:text-5xl font-bold tracking-tight leading-[1.08] text-[#86D7E5]">
              <span className="block">Store Control.</span>
              <span className="block">Catalog &amp; Orders.</span>
              <span className="block text-white mt-1">All in One Place.</span>
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Sign in to the One Cart operations console to curate collections, manage inventory, and oversee fulfillment.
            </p>
          </div>

          <div className="space-y-3">
            {ADMIN_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl bg-white/[0.04] border border-white/10 p-4"
                >
                  <span className="h-9 w-9 rounded-xl bg-[#86D7E5]/15 text-[#86D7E5] flex items-center justify-center shrink-0">
                    <Icon className="text-base" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-white">{item.title}</h2>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Note */}
        <p className="relative z-10 text-xs tracking-wider uppercase text-slate-400">
          One Cart Storefront Operations • Authorized Staff Only
        </p>
      </aside>

      {/* Right 50% Clean Admin Login Form */}
      <main className="lg:col-span-6 flex flex-col justify-between bg-white px-6 py-8 sm:px-12 xl:px-16">
        <header className="flex items-center justify-between gap-4">
          <img src={logoSvg} alt="One Cart" className="h-8 w-auto lg:hidden" />
          <span className="hidden lg:inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-slate-400">
            <FiShield className="text-[#0D9488]" />
            Staff Portal
          </span>
          <span className="rounded-full bg-[#FAF8F5] border border-[#081B20]/10 px-3 py-1 text-[11px] font-semibold text-[#081B20]">
            v1.0 Admin
          </span>
        </header>

        <section className="mx-auto w-full max-w-[400px] my-auto py-8">
          <div className="mb-8 space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F97316]">
              One Cart • Admin Access
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[#081B20]">
              Admin Sign In
            </h2>
            <p className="text-sm text-slate-500">
              Enter your administrator credentials to open the dashboard.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
            >
              <FiAlertCircle className="mt-0.5 shrink-0 text-base" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-3 text-sm text-teal-800"
            >
              <FiCheckCircle className="mt-0.5 shrink-0 text-base text-[#0D9488]" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-semibold text-[#081B20] mb-1.5"
              >
                Admin email
              </label>
              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-base pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="admin@onecart.com"
                  className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5]/60 pl-11 pr-4 py-3 text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#86D7E5]/40 transition"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-[#081B20] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-base pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-[#081B20]/15 bg-[#FAF8F5]/60 pl-11 pr-11 py-3 text-sm text-[#081B20] placeholder:text-slate-400 focus:border-[#081B20] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#86D7E5]/40 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#081B20] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <IoEyeOffOutline className="text-lg" />
                  ) : (
                    <IoEyeOutline className="text-lg" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-[#081B20] px-4 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#F97316] focus:outline-none focus:ring-3 focus:ring-[#F97316]/30 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {loading ? "Verifying credentials..." : "Sign In to Dashboard"}
            </button>
          </form>
        </section>

        <footer className="mx-auto w-full max-w-[400px] pt-4 border-t border-slate-100 text-center text-xs text-slate-400">
          Protected by encrypted session cookies • One Cart Admin
        </footer>
      </main>
    </div>
  );
}

export default Login;
