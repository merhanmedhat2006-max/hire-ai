import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Sparkles, Briefcase, Building2, Target, ListChecks, Wrench, ShieldCheck, UserPlus, RotateCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "../components/ui/Card";
import { Textarea } from "../components/ui/Textarea";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { useToast } from "../hooks/useToast";
import { EmployeeService } from "../services/api/employeeService";
import { EMPLOYEE_STATUS_LABELS } from "../constants";
import type { Employee, EmployeeStatus } from "../types";

const EXAMPLE =
  "عايز موظف سوشيال ميديا لشركة ملابس، ينزل بوست يوميًا الساعة 10 صباحًا، يرد على التعليقات، يرسل تقريرًا يوميًا، ولا ينشر أي إعلان مهم إلا بعد موافقتي.";

function SpecSection({ icon: Icon, title, items }: { icon: typeof Target; title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
        <Icon size={16} className="text-[var(--accent)]" />
        {title}
      </div>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="rounded-lg bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text-secondary)]">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function BuildEmployeePage() {
  const [description, setDescription] = useState("");
  const [createdEmployee, setCreatedEmployee] = useState<Employee | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (desc: string) => EmployeeService.create(desc),
    onSuccess: (employee) => {
      setCreatedEmployee(employee);
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast({ title: "تم إنشاء الموظف بنجاح", description: "راجع مواصفاته ثم وظّفه", variant: "success" });
    },
    onError: (err) => {
      toast({ title: "تعذّر إنشاء الموظف", description: err instanceof Error ? err.message : undefined, variant: "error" });
    },
  });

  const hireMutation = useMutation({
    mutationFn: (id: string) => EmployeeService.hire(id),
    onSuccess: (employee) => {
      setCreatedEmployee(employee);
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      toast({ title: "تم توظيف الموظف بنجاح 🎉", variant: "success" });
      navigate(`/employees/${employee.id}`);
    },
    onError: (err) => {
      toast({ title: "تعذّر توظيف الموظف", description: err instanceof Error ? err.message : undefined, variant: "error" });
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (description.trim().length < 10) {
      toast({ title: "الوصف قصير جدًا", description: "اكتب 10 أحرف على الأقل ليفهم Gemini المطلوب", variant: "error" });
      return;
    }
    createMutation.mutate(description.trim());
  }

  function startOver() {
    setCreatedEmployee(null);
    setDescription("");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <div className="mb-4 flex items-center gap-2">
          <Sparkles size={18} className="text-[var(--accent)]" />
          <h2 className="text-base font-bold">صف الموظف الذي تحتاجه</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            rows={6}
            placeholder={EXAMPLE}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={createMutation.isPending}
            dir="rtl"
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-[var(--text-muted)]">{description.length}/4000 حرف</p>
            <Button type="submit" isLoading={createMutation.isPending}>
              <Sparkles size={16} /> إنشاء الموظف
            </Button>
          </div>
        </form>
      </Card>

      <AnimatePresence mode="wait">
        {createdEmployee && (
          <motion.div
            key={createdEmployee.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <Card className="shadow-glow border-[var(--accent)]/25">
              <div className="mb-5 flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-extrabold">{createdEmployee.name}</h3>
                  <p className="mt-1 flex items-center gap-3 text-sm text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1"><Briefcase size={14} /> {createdEmployee.role}</span>
                    <span className="flex items-center gap-1"><Building2 size={14} /> {createdEmployee.department}</span>
                  </p>
                </div>
                <Badge variant={createdEmployee.status as EmployeeStatus}>
                  {EMPLOYEE_STATUS_LABELS[createdEmployee.status]}
                </Badge>
              </div>

              <p className="mb-5 rounded-xl bg-[var(--surface)] p-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {createdEmployee.goal}
              </p>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <SpecSection icon={ListChecks} title="المسؤوليات" items={createdEmployee.responsibilities} />
                <SpecSection icon={Target} title="المهام اليومية" items={createdEmployee.daily_tasks} />
                <SpecSection icon={Target} title="المهام الأسبوعية" items={createdEmployee.weekly_tasks} />
                <SpecSection icon={Wrench} title="الأدوات المطلوبة" items={createdEmployee.required_tools} />
                <SpecSection icon={ShieldCheck} title="الصلاحيات" items={createdEmployee.permissions} />
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {createdEmployee.status === "pending" ? (
                  <Button onClick={() => hireMutation.mutate(createdEmployee.id)} isLoading={hireMutation.isPending}>
                    <UserPlus size={16} /> توظيف هذا الموظف
                  </Button>
                ) : (
                  <Badge variant="hired">تم التوظيف بالفعل</Badge>
                )}
                <Button variant="secondary" onClick={startOver} type="button">
                  <RotateCw size={14} /> إنشاء موظف آخر
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
