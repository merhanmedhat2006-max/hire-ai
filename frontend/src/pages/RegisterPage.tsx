import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User } from "lucide-react";
import { AuthLayout } from "../components/layout/AuthLayout";
import { Label } from "../components/ui/Label";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

const schema = z.object({
  full_name: z.string().min(2, "الاسم يجب أن يكون حرفين على الأقل"),
  email: z.string().min(1, "البريد الإلكتروني مطلوب").email("بريد إلكتروني غير صالح"),
  password: z.string().min(8, "كلمة المرور 8 أحرف على الأقل"),
});
type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      await registerUser(data);
      toast({ title: "تم إنشاء حسابك بنجاح", variant: "success" });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "تعذّر إنشاء الحساب");
    }
  }

  return (
    <AuthLayout title="إنشاء حساب الشركة" subtitle="ابدأ ببناء فريقك من موظفي الذكاء الاصطناعي خلال دقيقة">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <Label htmlFor="full_name">الاسم الكامل</Label>
          <div className="relative">
            <User size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input id="full_name" placeholder="اسمك الكامل" className="pr-10" error={errors.full_name?.message} {...register("full_name")} />
          </div>
          {errors.full_name && <p className="mt-1 text-xs text-rose-400">{errors.full_name.message}</p>}
        </div>

        <div>
          <Label htmlFor="email">البريد الإلكتروني</Label>
          <div className="relative">
            <Mail size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input id="email" type="email" placeholder="you@company.com" className="pr-10" error={errors.email?.message} {...register("email")} />
          </div>
          {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>}
        </div>

        <div>
          <Label htmlFor="password">كلمة المرور</Label>
          <div className="relative">
            <Lock size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input id="password" type="password" placeholder="8 أحرف على الأقل" className="pr-10" error={errors.password?.message} {...register("password")} />
          </div>
          {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>}
        </div>

        {serverError && (
          <p className="rounded-lg bg-rose-400/10 px-3 py-2 text-sm text-rose-400">{serverError}</p>
        )}

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          إنشاء الحساب
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
        لديك حساب بالفعل؟{" "}
        <Link to="/auth/login" className="font-semibold text-[var(--accent)] hover:underline">
          تسجيل الدخول
        </Link>
      </p>
    </AuthLayout>
  );
}
