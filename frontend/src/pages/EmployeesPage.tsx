import { useMemo, useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Search, LayoutGrid, List, Users, ChevronLeft, ChevronRight, Trash2, Briefcase } from "lucide-react";
import { EmployeeService } from "../services/api/employeeService";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Skeleton } from "../components/ui/Skeleton";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { useToast } from "../hooks/useToast";
import { EMPLOYEE_STATUS_LABELS } from "../constants";
import { formatDate } from "../lib/utils";
import type { Employee, EmployeeStatus } from "../types";

const PAGE_SIZE = 12;
type SortKey = "newest" | "oldest" | "name";
type ViewMode = "card" | "table";

export default function EmployeesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<ViewMode>("card");
  const [page, setPage] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<Employee | null>(null);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["employees"],
    queryFn: () => EmployeeService.list({ skip: 0, limit: 200 }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => EmployeeService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast({ title: "تم حذف الموظف", variant: "success" });
      setPendingDelete(null);
    },
    onError: (err) => {
      toast({ title: "تعذّر حذف الموظف", description: err instanceof Error ? err.message : undefined, variant: "error" });
    },
  });

  const filtered = useMemo(() => {
    let items = data?.items ?? [];
    if (statusFilter !== "all") items = items.filter((e) => e.status === statusFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (e) => e.name.toLowerCase().includes(q) || e.role.toLowerCase().includes(q) || e.department.toLowerCase().includes(q)
      );
    }
    const sorted = [...items].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name, "ar");
      const diff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      return sort === "newest" ? diff : -diff;
    });
    return sorted;
  }, [data, search, statusFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-40" />
        ))}
      </div>
    );
  }

  if (isError) {
    return <ErrorState message={error instanceof Error ? error.message : undefined} onRetry={refetch} />;
  }

  return (
    <div className="space-y-5">
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <Input
            placeholder="ابحث بالاسم أو المسمى الوظيفي أو القسم..."
            className="pr-10"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }} className="sm:w-44">
          <option value="all">كل الحالات</option>
          {Object.entries(EMPLOYEE_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="sm:w-44">
          <option value="newest">الأحدث أولاً</option>
          <option value="oldest">الأقدم أولاً</option>
          <option value="name">حسب الاسم</option>
        </Select>
        <div className="flex gap-1 rounded-xl bg-[var(--surface)] p-1">
          <button onClick={() => setView("card")} className={`rounded-lg p-2 ${view === "card" ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--text-muted)]"}`} aria-label="عرض البطاقات">
            <LayoutGrid size={16} />
          </button>
          <button onClick={() => setView("table")} className={`rounded-lg p-2 ${view === "table" ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--text-muted)]"}`} aria-label="عرض الجدول">
            <List size={16} />
          </button>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="لا يوجد موظفون مطابقون"
          description="جرّب تغيير كلمة البحث أو الفلاتر، أو أنشئ موظفًا جديدًا"
        />
      ) : view === "card" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((emp) => (
            <Card key={emp.id} className="flex flex-col justify-between transition hover:border-[var(--accent)]/40">
              <div>
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-base font-bold text-[var(--accent)]">
                    {emp.name[0]?.toUpperCase()}
                  </div>
                  <Badge variant={emp.status as EmployeeStatus}>{EMPLOYEE_STATUS_LABELS[emp.status]}</Badge>
                </div>
                <p className="font-bold">{emp.name}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                  <Briefcase size={12} /> {emp.role} · {emp.department}
                </p>
                <p className="mt-2 line-clamp-2 text-xs text-[var(--text-muted)]">{emp.goal}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
                <Link to={`/employees/${emp.id}`} className="text-xs font-semibold text-[var(--accent)] hover:underline">
                  عرض التفاصيل
                </Link>
                <button onClick={() => setPendingDelete(emp)} className="text-[var(--text-muted)] hover:text-rose-400" aria-label="حذف">
                  <Trash2 size={15} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-right text-xs text-[var(--text-muted)]">
                <th className="px-4 py-3 font-medium">الاسم</th>
                <th className="px-4 py-3 font-medium">القسم</th>
                <th className="px-4 py-3 font-medium">المسمى الوظيفي</th>
                <th className="px-4 py-3 font-medium">الحالة</th>
                <th className="px-4 py-3 font-medium">تاريخ الإنشاء</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((emp) => (
                <tr key={emp.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--surface)]">
                  <td className="px-4 py-3 font-semibold">
                    <Link to={`/employees/${emp.id}`} className="hover:text-[var(--accent)]">{emp.name}</Link>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{emp.department}</td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{emp.role}</td>
                  <td className="px-4 py-3"><Badge variant={emp.status as EmployeeStatus}>{EMPLOYEE_STATUS_LABELS[emp.status]}</Badge></td>
                  <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{formatDate(emp.created_at)}</td>
                  <td className="px-4 py-3 text-left">
                    <button onClick={() => setPendingDelete(emp)} className="text-[var(--text-muted)] hover:text-rose-400" aria-label="حذف">
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-[var(--text-muted)]">
            صفحة {page + 1} من {totalPages} · {filtered.length} موظف
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              <ChevronRight size={14} /> السابق
            </Button>
            <Button variant="secondary" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>
              التالي <ChevronLeft size={14} />
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="حذف الموظف"
        description={`هل أنت متأكد من حذف "${pendingDelete?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        confirmLabel="حذف"
        isLoading={deleteMutation.isPending}
        onConfirm={() => pendingDelete && deleteMutation.mutate(pendingDelete.id)}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
