export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://localhost:8000/api/v1";

export const TOKEN_STORAGE_KEY = "hire_ai_access_token";
export const USER_STORAGE_KEY = "hire_ai_user";

export const EMPLOYEE_STATUS_LABELS: Record<string, string> = {
  pending: "قيد الإنشاء",
  hired: "تم التوظيف",
  paused: "متوقف مؤقتًا",
  archived: "مؤرشف",
};

export const ACTIVITY_ACTION_LABELS: Record<string, string> = {
  employee_created: "تم إنشاء موظف",
  employee_hired: "تم توظيف موظف",
  employee_deleted: "تم حذف موظف",
  employee_status_changed: "تم تغيير حالة موظف",
  task_executed: "تم تنفيذ مهمة",
  task_failed: "فشل تنفيذ مهمة",
  post_generated: "تم توليد منشور",
  post_published: "تم نشر منشور",
  comment_replied: "تم الرد على تعليقات",
  email_sent: "تم إرسال/الرد على بريد",
  report_generated: "تم توليد تقرير",
  integration_connected: "تم ربط حساب",
  integration_disconnected: "تم فك ربط حساب",
};

export const INTEGRATION_PROVIDER_LABELS: Record<string, string> = {
  facebook: "فيسبوك",
  instagram: "انستجرام",
  gmail: "جيميل",
  google_calendar: "جوجل كالندر",
  google_drive: "جوجل درايف",
};

export const NAV_ITEMS = [
  { to: "/dashboard", label: "لوحة التحكم", icon: "LayoutDashboard" },
  { to: "/build", label: "إنشاء موظف AI", icon: "Sparkles" },
  { to: "/employees", label: "الموظفون", icon: "Users" },
  { to: "/activity", label: "سجل الأنشطة", icon: "Activity" },
  { to: "/settings", label: "الإعدادات", icon: "Settings" },
] as const;
