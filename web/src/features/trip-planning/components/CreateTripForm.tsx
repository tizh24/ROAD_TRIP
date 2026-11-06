"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { cloneElement, FormEvent, useRef, useState, type ReactElement } from "react";
import { GatewayApiError } from "@/features/trip-planning/api/gateway-request";
import { createTrip } from "@/features/trip-planning/api/trips";
import { createTripInputSchema } from "@/features/trip-planning/api/trip-model";
import { trackAnalytics } from "@/lib/analytics/analytics";
import FeedbackState from "@/components/ui/FeedbackState";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type FormValues = { title: string; description: string; startDate: string; endDate: string; budgetAmount: string };
type FieldErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = { title: "", description: "", startDate: "", endDate: "", budgetAmount: "" };

export default function CreateTripForm() {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const idempotencyKey = useRef<string | undefined>(undefined);

  function update(name: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const parsed = createTripInputSchema.safeParse({
      title: values.title,
      description: values.description || null,
      startDate: values.startDate,
      endDate: values.endDate,
      budgetAmount: values.budgetAmount === "" ? 0 : Number(values.budgetAmount),
      currency: "VND",
    });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && field in values) nextErrors[field as keyof FormValues] ??= issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setSubmitError(undefined);
    setIsSubmitting(true);
    idempotencyKey.current ??= crypto.randomUUID();
    const mutationKey = idempotencyKey.current;
    trackAnalytics("trip_creation_started", {}, { dedupeKey: mutationKey });
    try {
      const trip = await createTrip(parsed.data, mutationKey);
      const dayCount = Math.round((Date.parse(`${parsed.data.endDate}T00:00:00Z`) - Date.parse(`${parsed.data.startDate}T00:00:00Z`)) / 86_400_000) + 1;
      trackAnalytics("trip_created", { dayCount }, { dedupeKey: mutationKey });
      router.replace(`/planner/${trip.id}`);
    } catch (error) {
      setSubmitError(error instanceof GatewayApiError ? error.message : "Không thể tạo chuyến đi. Vui lòng thử lại.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page-stack mx-auto w-full max-w-2xl px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-4">
      <form onSubmit={onSubmit} className="glass space-y-5 p-6" noValidate>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/trips" className="focus-ring rounded font-medium hover:text-primary">
              Chuyến đi của tôi
            </Link>
            <span aria-hidden="true">/</span>
            <span>Khởi tạo hành trình mới</span>
          </nav>
          <span className="rounded-lg border border-primary/20 bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary-ink">Một bước duy nhất</span>
        </div>

        <header>
          <h1 className="text-title">Khởi tạo hành trình mới</h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Ngày đi và ngân sách giúp cả nhóm nhìn cùng một kế hoạch. Điểm dừng và bạn đồng hành được thêm trong planner sau khi tạo.
          </p>
        </header>

        {submitError && (
          <FeedbackState kind="error" title="Không thể tạo chuyến đi" description={submitError} actionLabel="Thử lại" onAction={() => setSubmitError(undefined)} />
        )}
        <Field name="title" label="Tên chuyến đi *" error={errors.title}>
          <Input id="title" required value={values.title} onChange={(event) => update("title", event.target.value)} className="field" placeholder="Ví dụ: Hà Giang đầu mùa mây" aria-invalid={Boolean(errors.title)} />
        </Field>
        <Field name="description" label="Mô tả chuyến đi" error={errors.description}>
          <Textarea id="description" value={values.description} onChange={(event) => update("description", event.target.value)} className="field min-h-28" placeholder="Bạn muốn nhớ điều gì về chuyến đi này?" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="startDate" label="Khởi hành" error={errors.startDate}>
            <Input id="startDate" required type="date" value={values.startDate} onChange={(event) => update("startDate", event.target.value)} className="field" aria-invalid={Boolean(errors.startDate)} />
          </Field>
          <Field name="endDate" label="Kết thúc" error={errors.endDate}>
            <Input id="endDate" required type="date" value={values.endDate} onChange={(event) => update("endDate", event.target.value)} className="field" aria-invalid={Boolean(errors.endDate)} />
          </Field>
        </div>
        <Field name="budgetAmount" label="Ngân sách dự kiến mỗi người (VND)" error={errors.budgetAmount}>
          <Input id="budgetAmount" type="number" min="0" step="1000" inputMode="numeric" value={values.budgetAmount} onChange={(event) => update("budgetAmount", event.target.value)} className="field" placeholder="0" aria-invalid={Boolean(errors.budgetAmount)} />
        </Field>
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button asChild variant="secondary">
            <Link href="/trips">Huỷ</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang tạo…" : "Tạo chuyến và mở lịch trình"}
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </form>
    </div>
  );
}

function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: ReactElement<Record<string, unknown>> }) {
  const labels: Record<string, string> = { description: "Mô tả", startDate: "Ngày bắt đầu", endDate: "Ngày kết thúc", budgetAmount: "Ngân sách dự kiến (VND)" };
  const control = labels[name] ? cloneElement(children, { "aria-label": labels[name] }) : children;
  return (
    <div>
      <label htmlFor={name} className="block text-xs font-semibold">
        {label}
      </label>
      <div className="mt-2">{control}</div>
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
