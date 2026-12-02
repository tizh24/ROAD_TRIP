"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PartnerApplication } from "@/features/partner/api/partner";
import OptionSelect from "@/components/ui/OptionSelect";

export type ApplicationInput = {
  businessName: string;
  businessType: string;
  contactEmail: string;
  contactPhone: string;
  taxId?: string;
  description?: string;
};

/** Partner application form. Starts from the previous application (if any) so a rejected one can be edited and resent. */
const typeOptions = [
  { value: "HOTEL", label: "Khách sạn / Resort nghỉ dưỡng" },
  { value: "HOMESTAY", label: "Homestay / Villa cho thuê" },
  { value: "RESTAURANT", label: "Nhà hàng / Quán ăn đặc sản" },
  { value: "TOUR_OPERATOR", label: "Công ty du lịch / Hướng dẫn tour trải nghiệm" },
  { value: "TRANSPORT", label: "Dịch vụ vận chuyển / Thuê xe phượt" },
  { value: "OTHER", label: "Dịch vụ du lịch khác" },
] as const;

export default function ApplicationForm({ initial, onSubmit }: { initial: PartnerApplication | null; onSubmit: (input: ApplicationInput) => Promise<void> }) {
  const previous = initial && initial.status !== "NONE" ? initial : null;
  const [businessName, setBusinessName] = useState(previous?.businessName || "");
  const [businessType, setBusinessType] = useState(previous?.businessType || "HOTEL");
  const [contactEmail, setContactEmail] = useState(previous?.contactEmail || "");
  const [contactPhone, setContactPhone] = useState(previous?.contactPhone || "");
  const [taxId, setTaxId] = useState(previous?.taxId || "");
  const [description, setDescription] = useState(previous?.description || "");
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = !submitting && businessName.trim() && contactEmail.trim() && contactPhone.trim();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!businessName.trim() || !contactEmail.trim() || !contactPhone.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        businessName: businessName.trim(),
        businessType,
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        taxId: taxId.trim() || undefined,
        description: description.trim() || undefined,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="glass p-5" aria-labelledby="partner-form-title">
      <h2 id="partner-form-title" className="text-sm font-bold">Thông tin đăng ký đối tác</h2>
      <p className="mt-1 text-sm text-muted-foreground">Vui lòng điền thông tin chính xác để đội ngũ hỗ trợ đối tác liên hệ và xác thực dịch vụ.</p>

      <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-5">
        <div>
          <label htmlFor="pr-name" className="block text-xs font-semibold">Tên doanh nghiệp / Cơ sở kinh doanh *</label>
          <Input id="pr-name" type="text" required placeholder="Ví dụ: Homestay Mộc Châu Xanh, Nhà hàng Sapa Deli..." value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="field mt-1.5" />
        </div>

        <div>
          <label htmlFor="pr-type" className="block text-xs font-semibold">Loại hình dịch vụ kinh doanh *</label>
          <OptionSelect id="pr-type" value={businessType} onChange={setBusinessType} options={typeOptions} className="mt-1.5" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pr-email" className="block text-xs font-semibold">Email liên hệ đại diện *</label>
            <Input id="pr-email" type="email" required placeholder="partner@business.com" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="field mt-1.5" />
          </div>
          <div>
            <label htmlFor="pr-phone" className="block text-xs font-semibold">Số điện thoại hotline *</label>
            <Input id="pr-phone" type="tel" required placeholder="0912 345 678" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="field mt-1.5" />
          </div>
        </div>

        <div>
          <label htmlFor="pr-tax" className="block text-xs font-semibold">Mã số thuế / Giấy phép ĐKKD (tuỳ chọn)</label>
          <Input id="pr-tax" type="text" placeholder="0101234567" value={taxId} onChange={(e) => setTaxId(e.target.value)} className="field mt-1.5" />
        </div>

        <div>
          <label htmlFor="pr-desc" className="block text-xs font-semibold">Mô tả tiện ích, địa chỉ và dịch vụ cung cấp</label>
          <Textarea id="pr-desc" rows={4} placeholder="Giới thiệu điểm nổi bật, vị trí cung đường, giá phòng trung bình..." value={description} onChange={(e) => setDescription(e.target.value)} className="field mt-1.5" />
        </div>

        <Button type="submit" size="lg" disabled={!canSubmit} className="w-full">
          <Send aria-hidden="true" />
          {submitting ? "Đang gửi hồ sơ..." : "Nộp hồ sơ đăng ký đối tác"}
        </Button>
      </form>
    </section>
  );
}
