import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Users, CheckCircle2, ListChecks, Sparkles, ArrowLeft } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { StatsService } from "../services/api/statsService";
import { Card, CardHeader, CardTitle } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { ErrorState } from "../components/common/ErrorState";
import { EMPLOYEE_STATUS_LABELS } from "../constants";
import { formatDate } from "../lib/utils";
import type { EmployeeStatus } from "../types";

const STATUS_COLORS: Record<string, string> = {
  pending: "#fbbf24",
  hired: "#34d399",
  paused: "#94a3b8",
  archived: "#fb7185",
};

function StatCard({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return (
    <Card className="flex items-center gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)]">
        <Icon size={22} className="text-[var(--accent)]" />
      </div>
      <div>
        <p className="text-2xl font-extrabold">{value}</p>
        <p className="text-sm text-[var(--text-secondary)]">{label}</p>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: StatsService.getDashboard,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return <ErrorState message={error instanceof Error ? error.message : undefined} onRetry={refetch} />;
  }

  const hired = data.employees_by_status.hired ?? 0;
  const pieData = Object.entries(data.employees_by_status).map(([status, count]) => ({
    name: EMPLOYEE_STATUS_LABELS[status] ?? status,
    value: count,
    status,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="إجمالي الموظفين" value={data.total_employees} />
        <StatCard icon={CheckCircle2} label="موظفون نشطون" value={hired} />
        <StatCard icon={ListChecks} label="إجمالي المهام" value={data.total_tasks} />
        <Link to="/build">
          <Card className="flex h-full items-center gap-4 border-[var(--accent)]/30 transition hover:border-[var(--accent)]/60">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--accent),var(--accent-2))]">
              <Sparkles size={22} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-bold">إنشاء موظف جديد</p>
              <p className="text-xs text-[var(--text-secondary)]">ابدأ محادثة الآن</p>
            </div>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>توزيع الحالات</CardTitle>
          </CardHeader>
          {data.total_employees === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--text-secondary)]">لا يوجد موظفون بعد</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={3}>
                  {pieData.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? "#7c5cff"} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--bg-elevated)", border: "1px solid var(--border-strong)", borderRadius: 12, fontFamily: "Cairo" }} />
                <Legend wrapperStyle={{ fontFamily: "Cairo", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>أحدث الموظفين المُنشأين</CardTitle>
            <Link to="/employees">
              <Button variant="ghost" size="sm">
                عرض الكل <ArrowLeft size={14} />
              </Button>
            </Link>
          </CardHeader>
          {data.recently_created_employees.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-secondary)]">لا يوجد نشاط بعد</p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {data.recently_created_employees.map((emp) => (
                <li key={emp.id}>
                  <Link to={`/employees/${emp.id}`} className="flex items-center justify-between py-3 transition hover:opacity-80">
                    <div>
                      <p className="text-sm font-semibold">{emp.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {emp.role} · {emp.department}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="hidden text-xs text-[var(--text-muted)] sm:inline">{formatDate(emp.created_at)}</span>
                      <Badge variant={emp.status as EmployeeStatus}>{EMPLOYEE_STATUS_LABELS[emp.status]}</Badge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {data.recently_hired_employees.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>آخر من تم توظيفهم</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.recently_hired_employees.map((emp) => (
              <Link
                key={emp.id}
                to={`/employees/${emp.id}`}
                className="glass-panel rounded-xl p-4 transition hover:border-[var(--accent)]/40"
              >
                <p className="text-sm font-bold">{emp.name}</p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{emp.role}</p>
                <p className="mt-2 text-xs text-[var(--text-muted)]">وُظّف في {emp.hired_at ? formatDate(emp.hired_at) : "—"}</p>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
