import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { X } from "lucide-react";

const TITLES: Record<string, string> = {
  "/dashboard": "لوحة التحكم",
  "/build": "إنشاء موظف AI",
  "/employees": "الموظفون",
  "/activity": "سجل الأنشطة",
  "/settings": "الإعدادات",
};

function resolveTitle(pathname: string): string {
  if (TITLES[pathname]) return TITLES[pathname];
  if (pathname.startsWith("/employees/")) return "تفاصيل الموظف";
  return "Hire AI";
}

export function DashboardLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="mx-auto flex min-h-screen max-w-[1440px] gap-4 p-4">
      <Sidebar className="sticky top-4 hidden h-[calc(100vh-2rem)] lg:flex" />

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.2 }}
              className="fixed inset-y-4 left-4 z-50 lg:hidden"
            >
              <Sidebar className="h-[calc(100vh-2rem)]" />
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute -left-3 -top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-strong)]"
              >
                <X size={16} />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="min-w-0 flex-1">
        <Topbar title={resolveTitle(location.pathname)} onMenuClick={() => setMobileOpen(true)} />
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
