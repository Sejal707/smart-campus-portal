import { Menu, LogOut, ShieldCheck } from "lucide-react";

import { useAuth } from "../context/AuthContext";


export default function Navbar({ title, onOpenSidebar }) {
  const { user, logout, role } = useAuth();
  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short"
  }).format(new Date());

  return (
    <header className="fixed left-0 right-0 top-0 z-30 border-b border-white/10 bg-slate-950/50 px-4 py-4 backdrop-blur-xl sm:px-6 lg:left-auto lg:px-8">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="rounded-2xl border border-white/10 bg-white/5 p-3 text-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-cyan/70">{formattedDate}</p>
            <h1 className="font-heading text-2xl font-bold text-white">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:flex sm:items-center sm:gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-electric to-cyan font-semibold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || "S"}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{user?.name || "Portal User"}</p>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-300/70">{role}</p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-2xl border border-cyan/20 bg-cyan/10 px-3 py-2 text-xs uppercase tracking-[0.22em] text-cyan sm:flex">
            <ShieldCheck className="h-4 w-4" />
            Secure Session
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition hover:border-electric/50 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
