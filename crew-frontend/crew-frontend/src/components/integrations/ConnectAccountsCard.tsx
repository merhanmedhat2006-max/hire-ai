import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Link2, Unlink, Globe, Camera, Mail, Calendar, HardDrive } from "lucide-react";
import { Card, CardHeader, CardTitle } from "../ui/Card";
import { Button } from "../ui/Button";
import { Skeleton } from "../ui/Skeleton";
import { IntegrationService } from "../../services/api/integrationService";
import { INTEGRATION_PROVIDER_LABELS } from "../../constants";
import { useToast } from "../../hooks/useToast";
import type { IntegrationProvider } from "../../types";

// ملاحظة: lucide-react v1 لم يعد يحتوي على أيقونات العلامات التجارية
// (Facebook/Instagram) — نستخدم بدائل عامة (Globe/Camera) بدلًا منها.
const PROVIDER_ICONS: Record<IntegrationProvider, typeof Globe> = {
  facebook: Globe,
  instagram: Camera,
  gmail: Mail,
  google_calendar: Calendar,
  google_drive: HardDrive,
};

const PROVIDERS: IntegrationProvider[] = ["facebook", "instagram", "gmail", "google_calendar", "google_drive"];

export function ConnectAccountsCard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["integrations-status"],
    queryFn: IntegrationService.getStatus,
  });

  const connectMutation = useMutation({
    mutationFn: (provider: IntegrationProvider) => IntegrationService.getConnectUrl(provider),
    onSuccess: (data) => {
      // يتم توجيه المستخدم فعليًا لصفحة موافقة Facebook/Google، ثم يُعاد توجيهه
      // لصفحة الإعدادات تلقائيًا بعد إتمام الربط (انظر api/v1/integrations.py -> /callback)
      window.location.href = data.authorization_url;
    },
    onError: (err) =>
      toast({ title: "تعذّر بدء عملية الربط", description: err instanceof Error ? err.message : undefined, variant: "error" }),
  });

  const disconnectMutation = useMutation({
    mutationFn: (provider: IntegrationProvider) => IntegrationService.disconnect(provider),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["integrations-status"] });
      toast({ title: "تم فك الربط بنجاح", variant: "success" });
    },
    onError: (err) =>
      toast({ title: "تعذّر فك الربط", description: err instanceof Error ? err.message : undefined, variant: "error" }),
  });

  const statusByProvider = new Map((data?.items ?? []).map((item) => [item.provider, item]));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link2 size={16} /> ربط الحسابات الخارجية
        </CardTitle>
      </CardHeader>

      {isLoading ? (
        <Skeleton className="h-32" />
      ) : (
        <div className="space-y-3">
          {PROVIDERS.map((provider) => {
            const status = statusByProvider.get(provider);
            const isConnected = !!status?.is_connected;
            const Icon = PROVIDER_ICONS[provider];

            return (
              <div
                key={provider}
                className="flex flex-col gap-3 rounded-xl bg-[var(--surface)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className="text-[var(--accent)]" />
                  <div>
                    <p className="text-sm font-semibold">{INTEGRATION_PROVIDER_LABELS[provider]}</p>
                    <p className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                      {isConnected ? (
                        <>
                          <CheckCircle2 size={13} className="text-emerald-400" /> متصل
                          {status?.account_name ? ` — ${status.account_name}` : ""}
                        </>
                      ) : (
                        <>
                          <XCircle size={13} className="text-rose-400" /> غير متصل
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={isConnected ? "outline" : "primary"}
                    isLoading={connectMutation.isPending && connectMutation.variables === provider}
                    onClick={() => connectMutation.mutate(provider)}
                  >
                    <Link2 size={14} /> {isConnected ? "إعادة الربط" : "ربط الحساب"}
                  </Button>
                  {isConnected && (
                    <Button
                      size="sm"
                      variant="destructive"
                      isLoading={disconnectMutation.isPending && disconnectMutation.variables === provider}
                      onClick={() => disconnectMutation.mutate(provider)}
                    >
                      <Unlink size={14} /> فك الربط
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
