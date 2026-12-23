import type { ReactNode } from "react";
import { Bot } from "lucide-react";

export function AuthLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] shadow-glow">
            <Bot size={22} className="text-white" />
          </div>
          <p dir="ltr" className="mb-2 font-bold tracking-wide text-[var(--accent)]">Hire AI</p>
          <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{subtitle}</p>
        </div>
        <div className="glass-panel-strong shadow-glow rounded-2xl p-7">{children}</div>
      </div>
    </div>
  );
}
