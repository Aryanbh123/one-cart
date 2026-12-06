import { FiGrid, FiList, FiPlusCircle, FiShield, FiShoppingBag } from "react-icons/fi";
import { NavLink } from "react-router-dom";

const NAV_LINKS = [
  { to: "/", label: "Overview", icon: FiGrid, end: true },
  { to: "/add", label: "Add Item", icon: FiPlusCircle },
  { to: "/list", label: "Product List", icon: FiList },
  { to: "/orders", label: "Orders", icon: FiShoppingBag },
];

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex flex-col justify-between h-full p-5">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Workspace
          </p>
          <nav className="mt-3 space-y-1.5">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? "bg-[#86D7E5] text-[#081B20] font-bold shadow-xs"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <Icon className="text-base shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4 space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#86D7E5]">
          <FiShield className="text-sm text-[#F97316]" />
          <span>Protected Console</span>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-400">
          Admin actions are authenticated via encrypted HTTP-only session cookies.
        </p>
      </div>
    </div>
  );
}

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Desktop Fixed-Width Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#081B20] min-h-[calc(100vh-4rem)] border-r border-white/10">
        <SidebarContent />
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={onClose}
            className="fixed inset-0 bg-[#081B20]/55 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-64 bg-[#081B20] h-full shadow-2xl">
            <SidebarContent onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;
