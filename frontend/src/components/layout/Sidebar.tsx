import { NavLink } from "react-router-dom";
import { LayoutDashboard, Sparkles, Users, Activity, Settings, Bot } from "lucide-react";
import { cn } from "../../lib/utils";

const ICONS = { LayoutDashboard, Sparkles, Users, Activity, Settings } as const;

const NAV_ITEMS = [
  { to: "/dashboard", label: "لوحة التحكم", icon: "LayoutDashboard" },
  { to: "/build", label: "إنشاء موظف AI", icon: "Sparkles" },
  { to: "/employees", label: "الموظفون", icon: "Users" },
  { to: "/activity", label: "سجل الأنشطة", icon: "Activity" },
  { to: "/settings", label: "الإعدادات", icon: "Settings" },
] as const;

export function Sidebar({ className }: { className?: string }) {
  return (
    <aside className={cn("glass-panel flex w-64 shrink-0 flex-col rounded-2xl p-4", className)}>
      <div className="mb-6 flex items-center gap-2.5 px-2 pt-1">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] shadow-glow">
          <Bot size={18} className="text-white" />
        </div>
        <span className="text-lg font-extrabold tracking-tight">Hire AI</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.icon as keyof typeof ICONS];
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-strong)] hover:text-[var(--text-primary)]"
                )
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="rounded-xl bg-[var(--surface-strong)] p-3 text-xs text-[var(--text-muted)]">
        منصة Hire AI — إدارة موظفي الذكاء الاصطناعي لشركتك.
      </div>
    </aside>
  );
}
