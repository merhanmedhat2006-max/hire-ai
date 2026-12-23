import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight, Briefcase, Building2, Target, ListChecks, Wrench, ShieldCheck,
  UserPlus, Trash2, Pause, Play, Archive, PlayCircle,
} from "lucide-react";
import { EmployeeService } from "../services/api/employeeService";
import { Card, CardHeader, CardTitle } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Skeleton } from "../components/ui/Skeleton";
import { ErrorState } from "../components/common/ErrorState";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { useToast } from "../hooks/useToast";
import { EMPLOYEE_STATUS_LABELS } from "../constants";
import { formatDate } from "../lib/utils";
import type { EmployeeStatus } from "../types";

function Section({ icon: Icon, title, items }: { icon: typeof Target; title: string; items: string[] }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <Icon size={16} className="text-[var(--accent)]" /> {title}
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)]">لا توجد بيانات</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item, i) => (
            <li key={i} className="rounded-lg bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-secondary)]">{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function EmployeeDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: employee, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["employee", id],
    queryFn: () => EmployeeService.getById(id!),
    enabled: !!id,
  });

  function invalidateAll() {
    queryClient.invalidateQueries({ queryKey: ["employees"] });
    queryClient.invalidateQueries({ queryKey: ["employee", id] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
  }

  const hireMutation = useMutation({
    mutationFn: () => EmployeeService.hire(id!),
    onSuccess: () => { invalidateAll(); toast({ title: "تم التوظيف بنجاح", variant: "success" }); },
    onError: (err) => toast({ title: "تعذّر التوظيف", description: err instanceof Error ? err.message : undefined, variant: "error" }),
  });

  const statusMutation = useMutation({
    mutationFn: (status: EmployeeStatus) => EmployeeService.updateStatus(id!, status),
    onSuccess: () => { invalidateAll(); toast({ title: "تم تحديث الحالة", variant: "success" }); },
    onError: (err) => toast({ title: "تعذّر تحديث الحالة", description: err instanceof Error ? err.message : undefined, variant: "error" }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => EmployeeService.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast({ title: "تم حذف الموظف", variant: "success" });
      navigate("/employees");
    },
    onError: (err) => toast({ title: "تعذّر الحذف", description: err instanceof Error ? err.message : undefined, variant: "error" }),
  });

  const runNowMutation = useMutation({
    mutationFn: () => EmployeeService.runTask(id!, "generic_task"),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
      toast({
        title: result.status === "success" ? "نجح اختبار التشغيل" : "لم تكتمل المهمة",
        description: result.description,
        variant: result.status === "success" ? "success" : "error",
      });
    },
    onError: (err) => toast({ title: "تعذّر تشغيل المهمة", description: err instanceof Error ? err.message : undefined, variant: "error" }),
  });

  if (isLoading) {
    return <Skeleton className="h-96" />;
  }
  if (isError || !employee) {
    return <ErrorState message={error instanceof Error ? error.message : "الموظف غير موجود"} onRetry={refetch} />;
  }

  return (
    <div className="space-y-5">
      <Link to="/employees" className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
        <ArrowRight size={14} /> رجوع إلى الموظفين
      </Link>

      <Card className="shadow-glow">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--accent),var(--accent-2))] text-2xl font-extrabold text-white shadow-glow">
              {employee.name[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-extrabold">{employee.name}</h2>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-[var(--text-secondary)]">
                <span className="flex items-center gap-1"><Briefcase size={14} /> {employee.role}</span>
                <span className="flex items-center gap-1"><Building2 size={14} /> {employee.department}</span>
              </p>
            </div>
          </div>
          <Badge variant={employee.status as EmployeeStatus} className="text-sm">
            {EMPLOYEE_STATUS_LABELS[employee.status]}
          </Badge>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-5">
          {employee.status === "pending" && (
            <Button onClick={() => hireMutation.mutate()} isLoading={hireMutation.isPending}>
              <UserPlus size={15} /> توظيف
            </Button>
          )}
          {employee.status === "hired" && (
            <Button variant="secondary" onClick={() => statusMutation.mutate("paused")} isLoading={statusMutation.isPending}>
              <Pause size={15} /> إيقاف مؤقت
            </Button>
          )}
          {employee.status === "hired" && (
            <Button variant="outline" onClick={() => runNowMutation.mutate()} isLoading={runNowMutation.isPending}>
              <PlayCircle size={15} /> اختبار التشغيل
            </Button>
          )}
          {employee.status === "paused" && (
            <Button variant="secondary" onClick={() => statusMutation.mutate("hired")} isLoading={statusMutation.isPending}>
              <Play size={15} /> استئناف
            </Button>
          )}
          {employee.status !== "archived" && (
            <Button variant="outline" onClick={() => statusMutation.mutate("archived")} isLoading={statusMutation.isPending}>
              <Archive size={15} /> أرشفة
            </Button>
          )}
          <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={15} /> حذف
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>الوصف والهدف</CardTitle></CardHeader>
        <p className="rounded-xl bg-[var(--surface)] p-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          {employee.goal}
        </p>
        {employee.raw_description && (
          <div className="mt-4">
            <p className="mb-1.5 text-xs font-semibold text-[var(--text-muted)]">الوصف الأصلي</p>
            <p className="rounded-xl bg-[var(--surface)] p-4 text-sm text-[var(--text-secondary)]">{employee.raw_description}</p>
          </div>
        )}
      </Card>

      <Card>
        <CardHeader><CardTitle>المهارات والمهام</CardTitle></CardHeader>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Section icon={ListChecks} title="المسؤوليات" items={employee.responsibilities} />
          <Section icon={Target} title="المهام اليومية" items={employee.daily_tasks} />
          <Section icon={Target} title="المهام الأسبوعية" items={employee.weekly_tasks} />
          <Section icon={Wrench} title="الأدوات المطلوبة" items={employee.required_tools} />
          <Section icon={ShieldCheck} title="الصلاحيات" items={employee.permissions} />
        </div>
      </Card>

      <Card>
        <CardHeader><CardTitle>الجدول الزمني</CardTitle></CardHeader>
        <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-xl bg-[var(--surface)] p-3">
            <p className="text-xs text-[var(--text-muted)]">تاريخ الإنشاء</p>
            <p className="mt-1 font-semibold">{formatDate(employee.created_at)}</p>
          </div>
          <div className="rounded-xl bg-[var(--surface)] p-3">
            <p className="text-xs text-[var(--text-muted)]">آخر تحديث</p>
            <p className="mt-1 font-semibold">{formatDate(employee.updated_at)}</p>
          </div>
          <div className="rounded-xl bg-[var(--surface)] p-3">
            <p className="text-xs text-[var(--text-muted)]">تاريخ التوظيف</p>
            <p className="mt-1 font-semibold">{employee.hired_at ? formatDate(employee.hired_at) : "لم يتم التوظيف بعد"}</p>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        title="حذف الموظف"
        description={`هل أنت متأكد من حذف "${employee.name}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        confirmLabel="حذف"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
