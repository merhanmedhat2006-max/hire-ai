import { Link } from "react-router-dom";
import { Bot } from "lucide-react";
import { Button } from "../components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-soft)]">
        <Bot size={30} className="text-[var(--accent)]" />
      </div>
      <h1 className="text-gradient text-6xl font-black">404</h1>
      <p className="mt-3 text-lg font-semibold">هذه الصفحة غير موجودة</p>
      <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)]">
        الرابط الذي حاولت الوصول إليه غير موجود أو تم نقله.
      </p>
      <Link to="/dashboard" className="mt-6">
        <Button>العودة إلى لوحة التحكم</Button>
      </Link>
    </div>
  );
}
