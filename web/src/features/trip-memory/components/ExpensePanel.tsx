"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TripExpense } from "@/features/trip-planning/api/trip-model";
import OptionSelect from "@/components/ui/OptionSelect";

type Category = "FOOD" | "STAY" | "FUEL" | "ACTIVITY" | "OTHER";

const categoryLabels: Record<string, string> = {
  FOOD: "Ăn uống",
  STAY: "Lưu trú",
  FUEL: "Xăng xe, cầu đường",
  ACTIVITY: "Vé, trải nghiệm",
  OTHER: "Khác",
};

/** Expense card: totals, add-expense form (editors only) and the real expense list. */
const categoryOptions = [
  { value: "FOOD", label: "Ăn uống (FOOD)" },
  { value: "STAY", label: "Khách sạn / Homestay (STAY)" },
  { value: "FUEL", label: "Xăng xe / Vé cầu đường (FUEL)" },
  { value: "ACTIVITY", label: "Vé tham quan / Trải nghiệm (ACTIVITY)" },
  { value: "OTHER", label: "Chi phí khác (OTHER)" },
] as const;

export default function ExpensePanel({
  expenses,
  memberCount,
  canEdit,
  onAdd,
  onDelete,
}: {
  expenses: readonly TripExpense[];
  memberCount: number;
  canEdit: boolean;
  onAdd: (input: { amount: number; category: Category; description: string }) => Promise<void>;
  onDelete: (expenseId: string) => void;
}) {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("FOOD");
  const [description, setDescription] = useState("");
  const [adding, setAdding] = useState(false);

  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const perPerson = Math.round(total / Math.max(memberCount, 1));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0 || !description.trim()) return;
    setAdding(true);
    try {
      await onAdd({ amount: parsed, category, description: description.trim() });
      setAmount("");
      setDescription("");
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="glass min-w-0 space-y-4 p-5 xl:col-span-5" aria-labelledby="expenses-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="expenses-heading" className="text-sm font-bold">
          Danh sách chi phí thực tế
        </h2>
        <span className="text-sm font-bold tabular-nums text-primary-ink">Tổng: {total.toLocaleString("vi-VN")} VND</span>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border bg-muted/60 p-3">
          <dt className="text-muted-foreground">Tổng chi tiêu</dt>
          <dd className="mt-0.5 text-base font-bold tabular-nums">{total.toLocaleString("vi-VN")}</dd>
        </div>
        <div className="rounded-xl border bg-muted/60 p-3">
          <dt className="text-muted-foreground">Mỗi người ({Math.max(memberCount, 1)} người)</dt>
          <dd className="mt-0.5 text-base font-bold tabular-nums">{perPerson.toLocaleString("vi-VN")}</dd>
        </div>
      </dl>

      {canEdit && (
        <form onSubmit={(event) => void submit(event)} className="space-y-3 rounded-2xl border border-dashed border-primary/30 bg-card/70 p-4">
          <h3 className="text-xs font-bold text-primary-ink">Ghi nhận khoản chi tiêu mới</h3>
          <Input type="number" min="1000" step="1000" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Số tiền (VND)" aria-label="Số tiền (VND)" className="field" />
          <OptionSelect ariaLabel="Hạng mục chi tiêu" value={category} onChange={setCategory} options={categoryOptions} />
          <Input type="text" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Nội dung chi tiêu (vd: Ăn trưa Đồng Văn)" aria-label="Nội dung chi tiêu" className="field" />
          <Button type="submit" disabled={adding} className="w-full">
            <Plus aria-hidden="true" />
            {adding ? "Đang lưu…" : "Thêm khoản chi"}
          </Button>
        </form>
      )}

      {expenses.length === 0 ? (
        <div className="rounded-2xl border border-dashed px-6 py-10 text-center">
          <h3 className="text-base font-semibold">Chưa có khoản chi tiêu nào được ghi nhận</h3>
          <p className="mt-1 text-sm text-muted-foreground">Ghi lại các khoản chi để tự động tính tiền chia đều cho cả đoàn.</p>
        </div>
      ) : (
        <ul className="space-y-2 text-xs" aria-label="Các khoản chi">
          {expenses.map((expense) => (
            <li key={expense.id} className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-muted/60 p-3">
              <div className="min-w-0">
                <p className="truncate font-bold text-foreground">{expense.description}</p>
                <p className="text-[0.6875rem] text-muted-foreground">{categoryLabels[expense.category] ?? expense.category}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <span className="font-bold tabular-nums">
                  {expense.amount.toLocaleString("vi-VN")} {expense.currency}
                </span>
                {canEdit && (
                  <Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" onClick={() => onDelete(expense.id)} aria-label={`Xóa khoản chi ${expense.description}`}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
