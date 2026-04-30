import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { NavLink } from "react-router-dom";


function navClasses(isActive) {
  return [
    "group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
    isActive
      ? "border border-electric/60 bg-electric/20 text-white shadow-cyan"
      : "border border-transparent text-slate-300 hover:border-white/10 hover:bg-white/[0.06] hover:text-white"
  ].join(" ");
}


function SidebarContent({ items, collapsed, onNavigate }) {
  return (
    <nav className="mt-8 space-y-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) => navClasses(isActive)}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );
}


export default function Sidebar({
  items,
  roleLabel,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen
}) {
  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 96 : 288 }}
        className="fixed inset-y-0 left-0 z-40 hidden overflow-hidden border-r border-white/10 bg-slate-950/80 px-5 py-6 shadow-glow backdrop-blur-xl lg:block"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-electric to-cyan text-lg shadow-cyan">
              <span>🎓</span>
            </div>
            {!collapsed && (
              <div>
                <p className="font-heading text-lg font-bold">SC Portal</p>
                <p className="text-xs uppercase tracking-[0.24em] text-cyan/80">{roleLabel}</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200 transition hover:border-electric/50 hover:bg-white/10"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <SidebarContent items={items} collapsed={collapsed} />
      </motion.aside>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          className="fixed inset-0 z-40 bg-slate-950/70 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <motion.aside
        initial={false}
        animate={{ x: mobileOpen ? 0 : -320 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="fixed inset-y-0 left-0 z-50 w-72 border-r border-white/10 bg-slate-950/95 px-5 py-6 shadow-glow backdrop-blur-xl lg:hidden"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-electric to-cyan text-lg shadow-cyan">
              <span>🎓</span>
            </div>
            <div>
              <p className="font-heading text-lg font-bold">SC Portal</p>
              <p className="text-xs uppercase tracking-[0.24em] text-cyan/80">{roleLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <SidebarContent items={items} collapsed={false} onNavigate={() => setMobileOpen(false)} />
      </motion.aside>
    </>
  );
}
