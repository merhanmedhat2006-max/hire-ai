import { AlertTriangle, RotateCw } from "lucide-react";
import { Button } from "../ui/Button";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-400/5 px-6 py-14 text-center">
      <AlertTriangle size={26} className="mb-3 text-rose-400" />
      <p className="text-sm font-semibold text-[var(--text-primary)]">حدث خطأ أثناء تحميل البيانات</p>
      <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">{message ?? "تعذّر الاتصال بالخادم"}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="secondary" size="sm" className="mt-5">
          <RotateCw size={14} /> إعادة المحاولة
        </Button>
      )}
    </div>
  );
}
