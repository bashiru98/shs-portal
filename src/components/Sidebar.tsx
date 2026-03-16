import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  ClipboardList,
  BarChart3,
  Settings,
  GraduationCap,
  Moon,
  Sun,
} from "lucide-react";
import { useDarkMode } from "../hooks/useDarkMode";
import { useNetworkStatus } from "../hooks/useNetworkStatus";
import { useZoom } from "../hooks/useZoom";
import { Wifi, WifiOff, ZoomIn, ZoomOut } from "lucide-react";

const links = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/students", icon: Users, label: "Students" },
  { to: "/students/enroll", icon: UserPlus, label: "Enroll Student" },
  { to: "/scores", icon: ClipboardList, label: "Score Sheet" },
  { to: "/reports", icon: BarChart3, label: "Reports" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export default function Sidebar() {
  const { dark, toggle } = useDarkMode();
  const network = useNetworkStatus();
  const { zoom, zoomIn, zoomOut, resetZoom } = useZoom();

  return (
    <aside
      className="w-60 flex flex-col shrink-0 border-r"
      style={{
        background: dark ? "var(--sidebar-bg)" : "rgba(255, 255, 255, 0.85)",
        backdropFilter: "blur(32px) saturate(1.3)",
        borderColor: dark ? "var(--sidebar-border)" : "rgba(226, 232, 240, 0.6)",
      }}
    >
      {/* Brand */}
      <div className="px-5 py-5 border-b border-slate-200/60 dark:border-slate-700/60">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-teal"
            style={{ background: "linear-gradient(135deg, #0d9488, #14b8a6)" }}
          >
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[15px] font-bold text-slate-800 dark:text-white leading-tight tracking-tight">SHS Portal</h1>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium tracking-wide">Science Department</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">
          Menu
        </p>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                isActive
                  ? "bg-white/80 dark:bg-slate-800/80 text-slate-900 dark:text-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.2)]"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/40"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full"
                    style={{ background: "linear-gradient(to bottom, #0d9488, #14b8a6)" }}
                  />
                )}
                <link.icon className="w-[18px] h-[18px]" strokeWidth={1.8} />
                {link.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-200/60 dark:border-slate-700/60 space-y-2.5">
        {/* Network Status */}
        <div className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl border transition-all ${
          network.online
            ? "bg-emerald-50/60 dark:bg-emerald-900/15 border-emerald-200/50 dark:border-emerald-700/30"
            : "bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/50 dark:border-slate-700/30"
        }`}>
          <div className="relative">
            {network.online ? (
              <Wifi className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
            ) : (
              <WifiOff className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            )}
            <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-white dark:border-slate-800 ${
              network.online ? "bg-emerald-400 animate-pulse" : "bg-slate-300 dark:bg-slate-600"
            }`} />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-[11px] font-semibold ${
              network.online ? "text-emerald-700 dark:text-emerald-400" : "text-slate-600 dark:text-slate-400"
            }`}>
              {network.online ? "Online" : "Offline"}
            </p>
            <p className="text-[9px] text-slate-400 dark:text-slate-500">
              {network.online ? "Connected to network" : "No internet — data saved locally"}
            </p>
          </div>
        </div>

        {/* Zoom + Dark Mode row */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={toggle}
            className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/40 transition-all"
            title={dark ? "Light Mode" : "Dark Mode"}
          >
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="w-px h-5 bg-slate-200/60 dark:bg-slate-700/60" />

          <button
            onClick={zoomOut}
            disabled={zoom <= 50}
            className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/40 transition-all disabled:opacity-30"
            title="Zoom Out (Cmd -)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            onClick={resetZoom}
            className={`flex items-center justify-center min-w-[36px] h-8 rounded-lg text-[10px] font-bold tabular-nums transition-all ${
              zoom === 100
                ? "text-slate-400 dark:text-slate-500"
                : "text-primary hover:bg-primary/5 dark:hover:bg-primary/10"
            }`}
            title="Reset Zoom (Cmd 0)"
          >
            {zoom}%
          </button>

          <button
            onClick={zoomIn}
            disabled={zoom >= 200}
            className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/40 transition-all disabled:opacity-30"
            title="Zoom In (Cmd +)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>

        {/* User info */}
        <div className="flex items-center gap-2.5 px-1">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-white dark:ring-slate-700"
            style={{ background: "linear-gradient(135deg, #475569, #1e293b)" }}
          >
            GS
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">General Science</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              {network.online ? "Online" : "Offline"} Mode
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
