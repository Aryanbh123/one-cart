import { useState } from "react";
import { Link } from "react-router-dom";
import { IoArrowBack, IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import { assets } from "../assets/assets";

const TRUST_ITEMS = [
  { icon: assets.exchangeIcon, label: "7-Day Exchange" },
  { icon: assets.returnIcon, label: "Easy Returns" },
  { icon: assets.qualityIcon, label: "100% Authentic" },
];

export function PasswordField({
  id = "password",
  label = "Password",
  rightSlot,
  value,
  onChange,
  autoComplete,
  placeholder,
  minLength,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
          {label}
        </label>
        {rightSlot}
      </div>
      <div className="relative">
        <input
          id={id}
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-4 pr-11 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#0D9488]/15 transition"
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          {showPassword ? (
            <IoEyeOffOutline className="text-lg" />
          ) : (
            <IoEyeOutline className="text-lg" />
          )}
        </button>
      </div>
    </div>
  );
}

function AuthLayout({
  eyebrow,
  showcaseTitle,
  showcaseSubtitle,
  switchPrompt,
  switchLabel,
  switchTo,
  title,
  subtitle,
  dividerText,
  onGoogleClick,
  googleLoading = false,
  error,
  success,
  footerNote,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] grid lg:grid-cols-12">
      {/* Left Editorial Fashion Showcase (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 relative overflow-hidden bg-[#0F172A]">
        <img
          src={assets.authBanner}
          alt="One Cart fashion collection"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/85 via-[#0F172A]/25 to-[#0F172A]/95" />

        <div className="relative z-10 flex flex-col justify-between p-10 xl:p-12 w-full">
          <Link to="/" className="inline-flex items-center w-fit focus:outline-none">
            <img src={assets.logoDarkSvg} alt="One Cart" className="h-10 w-auto" />
          </Link>

          <div className="space-y-5 max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2DD4BF]">
              {eyebrow}
            </span>
            <h2 className="text-3xl xl:text-4xl font-bold leading-tight tracking-tight text-white">
              {showcaseTitle}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">{showcaseSubtitle}</p>
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/15 text-xs text-slate-200">
              <div>
                <p className="font-semibold text-white">Free Shipping</p>
                <p className="text-slate-400 mt-0.5">Orders over ₹999</p>
              </div>
              <div>
                <p className="font-semibold text-white">Easy Exchange</p>
                <p className="text-slate-400 mt-0.5">7-day policy</p>
              </div>
              <div>
                <p className="font-semibold text-white">100% Original</p>
                <p className="text-slate-400 mt-0.5">Verified quality</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Auth Form Panel */}
      <main className="lg:col-span-7 flex flex-col justify-between bg-white px-6 py-6 sm:px-10 md:px-14">
        <header className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0F172A] transition-colors"
          >
            <img src={assets.logoSvg} alt="One Cart" className="h-8 w-auto lg:hidden" />
            <span className="hidden lg:inline-flex items-center gap-1.5">
              <IoArrowBack className="text-base" />
              Back to store
            </span>
          </Link>

          <p className="text-sm text-slate-500">
            {switchPrompt}{" "}
            <Link
              to={switchTo}
              className="font-semibold text-[#0D9488] hover:text-[#0F766E] transition-colors"
            >
              {switchLabel}
            </Link>
          </p>
        </header>

        <section className="mx-auto w-full max-w-[420px] my-auto py-8">
          <div className="mb-7">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              {title}
            </h1>
            <p className="mt-2 text-sm text-slate-500">{subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onGoogleClick}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-slate-50 hover:border-slate-300 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <img src={assets.googleIcon} alt="" className="h-5 w-5" />
            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-wider">
              <span className="bg-white px-3 text-slate-400 font-medium">{dividerText}</span>
            </div>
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

          {children}

          {footerNote && (
            <p className="mt-5 text-center text-xs leading-relaxed text-slate-400">
              {footerNote}
            </p>
          )}
        </section>

        <footer className="mx-auto w-full max-w-[420px] pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {TRUST_ITEMS.map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-xs text-slate-500">
                <img src={icon} alt="" className="h-6 w-6 shrink-0" />
                <span className="font-medium">{label}</span>
              </div>
            ))}
          </div>
        </footer>
      </main>
    </div>
  );
}

export default AuthLayout;
