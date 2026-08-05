import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Activity,
  UserPlus,
  UserCheck,
  Trash2,
  RefreshCcw,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
  AlertTriangle,
  FileEdit,
  Send,
  MessageCircle,
  Mail,
  FileText,
  Link2,
  Unlink,
} from "lucide-react";
import { ActivityService } from "../services/api/activityService";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import { ACTIVITY_ACTION_LABELS } from "../constants";
import { formatDate, relativeTime } from "../lib/utils";
import type { ActivityAction } from "../types";

const PAGE_SIZE = 20;

const ICONS: Record<ActivityAction, typeof UserPlus> = {
  employee_created: UserPlus,
  employee_hired: UserCheck,
  employee_deleted: Trash2,
  employee_status_changed: RefreshCcw,
  task_executed: PlayCircle,
  task_failed: AlertTriangle,
  post_generated: FileEdit,
  post_published: Send,
  comment_replied: MessageCircle,
  email_sent: Mail,
  report_generated: FileText,
  integration_connected: Link2,
  integration_disconnected: Unlink,
};

const COLORS: Record<ActivityAction, string> = {
  employee_created: "text-violet-400 bg-violet-400/12",
  employee_hired: "text-emerald-400 bg-emerald-400/12",
  employee_deleted: "text-rose-400 bg-rose-400/12",
  employee_status_changed: "text-amber-400 bg-amber-400/12",
  task_executed: "text-sky-400 bg-sky-400/12",
  task_failed: "text-rose-400 bg-rose-400/12",
  post_generated: "text-indigo-400 bg-indigo-400/12",
  post_published: "text-emerald-400 bg-emerald-400/12",
  comment_replied: "text-teal-400 bg-teal-400/12",
  email_sent: "text-cyan-400 bg-cyan-400/12",
  report_generated: "text-fuchsia-400 bg-fuchsia-400/12",
  integration_connected: "text-emerald-400 bg-emerald-400/12",
  integration_disconnected: "text-rose-400 bg-rose-400/12",
};

export default function ActivityPage() {
  const [page, setPage] = useState(0);

  const { data, isLoading, isError, error, refetch, isPlaceholderData } = useQuery({
    queryKey: ["activity", page],
    queryFn: () => ActivityService.list({ skip: page * PAGE_SIZE, limit: PAGE_SIZE }),
    placeholderData: (prev) => prev,
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return <ErrorState message={error instanceof Error ? error.message : undefined} onRetry={refetch} />;
  }

  if (data.items.length === 0 && page === 0) {
    return <EmptyState icon={Activity} title="لا يوجد نشاط بعد" description="سيظهر هنا كل نشاط يحدث على موظفيك" />;
  }

  const totalPages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <Card>
        <ol className="relative space-y-0">
          {data.items.map((log, i) => {
            const Icon = ICONS[log.action] ?? Activity;
            const colorClass = COLORS[log.action] ?? "text-[var(--accent)] bg-[var(--accent-soft)]";
            return (
              <li key={log.id} className="relative flex gap-4 pb-6 last:pb-0">
                {i !== data.items.length - 1 && (
                  <span className="absolute right-[19px] top-10 h-full w-px bg-[var(--border-subtle)]" />
                )}
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${colorClass}`}>
                  <Icon size={17} />
                </div>
                <div className="min-w-0 flex-1 pt-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{ACTIVITY_ACTION_LABELS[log.action] ?? log.action}</p>
                    <span className="text-xs text-[var(--text-muted)]" title={formatDate(log.created_at)}>
                      {relativeTime(log.created_at)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{log.description}</p>
                  {log.entity_id && log.entity_type === "employee" && (
                    <Link to={`/employees/${log.entity_id}`} className="mt-1 inline-block text-xs font-medium text-[var(--accent)] hover:underline">
                      عرض الموظف
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </Card>

      {data.total > PAGE_SIZE && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-[var(--text-muted)]">
            صفحة {page + 1} من {totalPages} · {data.total} نشاط
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              <ChevronRight size={14} /> السابق
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= totalPages - 1 || isPlaceholderData}
              onClick={() => setPage((p) => p + 1)}
            >
              التالي <ChevronLeft size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
