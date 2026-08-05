import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { User, Bell, Palette, Globe, LogOut, Info } from "lucide-react";
import { Card, CardHeader, CardTitle } from "../components/ui/Card";
import { Select } from "../components/ui/Select";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { ErrorState } from "../components/common/ErrorState";
import { ConnectAccountsCard } from "../components/integrations/ConnectAccountsCard";
import { SettingsService } from "../services/api/settingsService";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { useToast } from "../hooks/useToast";
import { INTEGRATION_PROVIDER_LABELS } from "../constants";

function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-[var(--text-secondary)]">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-[var(--accent)]" : "bg-[var(--surface-strong)]"}`}
        aria-pressed={checked}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "right-0.5" : "right-5"}`} />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  // بعد إتمام (أو فشل) ربط حساب خارجي، الـ Backend يعيد التوجيه هنا مع
  // ?connected=<provider> أو ?integration_error=<provider> (انظر api/v1/integrations.py)
  useEffect(() => {
    const connected = searchParams.get("connected");
    const integrationError = searchParams.get("integration_error");

    if (connected) {
      queryClient.invalidateQueries({ queryKey: ["integrations-status"] });
      toast({
        title: `تم ربط ${INTEGRATION_PROVIDER_LABELS[connected] ?? connected} بنجاح`,
        variant: "success",
      });
    }
    if (integrationError) {
      toast({
        title: `تعذّر ربط ${INTEGRATION_PROVIDER_LABELS[integrationError] ?? integrationError}`,
        description: "حاول مرة أخرى أو تواصل مع الدعم إذا استمرت المشكلة.",
        variant: "error",
      });
    }
    if (connected || integrationError) {
      searchParams.delete("connected");
      searchParams.delete("integration_error");
      setSearchParams(searchParams, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { data: settings, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["settings"],
    queryFn: SettingsService.get,
  });

  const [language, setLanguage] = useState("ar");
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    if (settings) {
      setLanguage(settings.language);
      setNotifications(settings.notifications_enabled);
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: SettingsService.update,
    onSuccess: (data) => {
      queryClient.setQueryData(["settings"], data);
      toast({ title: "تم حفظ الإعدادات", variant: "success" });
    },
    onError: (err) => toast({ title: "تعذّر حفظ الإعدادات", description: err instanceof Error ? err.message : undefined, variant: "error" }),
  });

  function handleThemeChange(next: "dark" | "light") {
    setTheme(next);
    updateMutation.mutate({ theme: next });
  }

  function handleLanguageChange(next: string) {
    setLanguage(next);
    updateMutation.mutate({ language: next });
  }

  function handleNotificationsChange(next: boolean) {
    setNotifications(next);
    updateMutation.mutate({ notifications_enabled: next });
  }

  if (isLoading) return <Skeleton className="h-96" />;
  if (isError) return <ErrorState message={error instanceof Error ? error.message : undefined} onRetry={refetch} />;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><User size={16} /> بيانات الحساب</CardTitle>
        </CardHeader>
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-xl bg-[var(--surface)] px-4 py-3">
            <span className="text-[var(--text-secondary)]">الاسم الكامل</span>
            <span className="font-semibold">{user?.full_name}</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-[var(--surface)] px-4 py-3">
            <span className="text-[var(--text-secondary)]">البريد الإلكتروني</span>
            <span className="font-semibold">{user?.email}</span>
          </div>
        </div>
      </Card>

      <ConnectAccountsCard />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Palette size={16} /> المظهر</CardTitle>
        </CardHeader>
        <div className="flex gap-3">
          <button
            onClick={() => handleThemeChange("dark")}
            className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition ${theme === "dark" ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"}`}
          >
            داكن
          </button>
          <button
            onClick={() => handleThemeChange("light")}
            className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition ${theme === "light" ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"}`}
          >
            فاتح
          </button>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Globe size={16} /> اللغة</CardTitle>
        </CardHeader>
        <Select value={language} onChange={(e) => handleLanguageChange(e.target.value)}>
          <option value="ar">العربية</option>
          <option value="en">English</option>
        </Select>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bell size={16} /> الإشعارات</CardTitle>
        </CardHeader>
        <ToggleRow
          label="تفعيل الإشعارات"
          description="استقبال إشعارات عند إنشاء أو توظيف الموظفين"
          checked={notifications}
          onChange={handleNotificationsChange}
        />
      </Card>

      <Card className="border-rose-400/20">
        <CardHeader>
          <CardTitle className="text-rose-400">إنهاء الجلسة</CardTitle>
        </CardHeader>
        <p className="mb-4 text-sm text-[var(--text-secondary)]">سيتم تسجيل خروجك من هذا الجهاز فقط.</p>
        <Button variant="destructive" onClick={logout}>
          <LogOut size={15} /> تسجيل الخروج
        </Button>
      </Card>

      <p className="flex items-start gap-2 rounded-xl bg-[var(--surface)] px-4 py-3 text-xs text-[var(--text-muted)]">
        <Info size={14} className="mt-0.5 shrink-0" />
        تعديل كلمة المرور وحذف الحساب ومفاتيح الـ API غير متاحة حاليًا لأن الـ Backend لا يوفّر endpoints لها بعد.
      </p>
    </div>
  );
}
