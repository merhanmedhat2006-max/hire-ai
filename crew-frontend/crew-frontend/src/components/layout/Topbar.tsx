import { useState, useRef, useEffect } from "react";
import { Moon, Sun, LogOut, ChevronDown, User as UserIcon, Menu } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import { useAuth } from "../../hooks/useAuth";

export function Topbar({ title, onMenuClick }: { title: string; onMenuClick?: () => void }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <header className="glass-panel mb-6 flex items-center justify-between rounded-2xl px-5 py-4">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-strong)] lg:hidden">
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-bold text-[var(--text-primary)]">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] transition hover:bg-[var(--surface-strong)] hover:text-[var(--text-primary)]"
          aria-label="تبديل المظهر"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="relative" ref={ref}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 transition hover:bg-[var(--surface-strong)]"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent)]">
              {user?.full_name?.[0]?.toUpperCase() ?? <UserIcon size={14} />}
            </div>
            <span className="hidden text-sm font-medium sm:inline">{user?.full_name}</span>
            <ChevronDown size={14} className="text-[var(--text-muted)]" />
          </button>

          {menuOpen && (
            <div className="glass-panel-strong absolute left-0 top-12 z-20 w-48 rounded-xl p-1.5 shadow-glow">
              <div className="px-3 py-2 text-xs text-[var(--text-muted)]">{user?.email}</div>
              <button
                onClick={logout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-400 transition hover:bg-rose-400/10"
              >
                <LogOut size={16} /> تسجيل الخروج
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
