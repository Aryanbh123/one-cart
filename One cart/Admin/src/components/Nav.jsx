import axios from "axios";
import { useContext, useState } from "react";
import { FiExternalLink, FiLogOut, FiMenu, FiX } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import logoSvg from "../assets/logo.svg";
import { adminDataContext } from "../Context/AdminContext";
import { authDataContext } from "../Context/AuthContext";

function Nav({ sidebarOpen, onToggleSidebar }) {
  const navigate = useNavigate();
  const { serverUrl } = useContext(authDataContext) || {};
  const { adminData, setAdminData } = useContext(adminDataContext) || {};
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";
      await axios.get(`${apiBase}/api/auth/adminlogout`, {
        withCredentials: true,
      });
    } catch {
      // Clear local admin session even if logout call fails
    } finally {
      setAdminData?.(null);
      setLoggingOut(false);
      navigate("/login");
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#081B20]/10">
      <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu + Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            className="lg:hidden p-2 rounded-xl text-[#081B20] hover:bg-slate-100 transition cursor-pointer"
          >
            {sidebarOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
          </button>

          <Link to="/" className="flex items-center gap-3">
            <img src={logoSvg} alt="One Cart" className="h-8 sm:h-9 w-auto" />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#081B20] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#86D7E5]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]" />
              Admin
            </span>
          </Link>
        </div>

        {/* Right: Storefront Link, Staff Badge, Logout */}
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="http://localhost:5173"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#081B20]/15 bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-semibold text-[#081B20] hover:border-[#081B20] transition"
          >
            View Store
            <FiExternalLink className="text-xs" />
          </a>

          {adminData?.email && (
            <span className="hidden md:inline-flex items-center rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 max-w-[200px] truncate">
              {adminData.email}
            </span>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-2 rounded-full bg-[#081B20] px-4 py-2 text-xs font-semibold text-white hover:bg-[#F97316] disabled:opacity-60 transition cursor-pointer"
          >
            <FiLogOut className="text-sm" />
            <span>{loggingOut ? "Signing out..." : "Logout"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Nav;
