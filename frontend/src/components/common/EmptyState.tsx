import type { LucideIcon } from "lucide-react";
import { Button } from "../ui/Button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)]">
        <Icon size={26} className="text-[var(--accent)]" />
      </div>
      <p className="text-base font-semibold text-[var(--text-primary)]">{title}</p>
      {description && <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)]">{description}</p>}
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
