"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PartnerListing } from "@/features/partner/api/partner";

export type NewListingInput = {
  title: string;
  description: string;
  category: PartnerListing["category"];
  locationName: string;
  priceAmount: number;
  mediaUrls: string[];
};

/** "Add a service" dialog. Owns its form state and passes a validated listing to onSubmit. */
export default function ListingDialog({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (input: NewListingInput) => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<PartnerListing["category"]>("STAY");
  const [locationName, setLocationName] = useState("");
  const [priceAmount, setPriceAmount] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim() || !description.trim() || !locationName.trim() || !priceAmount) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        category,
        locationName: locationName.trim(),
        priceAmount: parseFloat(priceAmount),
        mediaUrls: mediaUrl.trim() ? [mediaUrl.trim()] : [],
      });
      setTitle("");
      setDescription("");
      setLocationName("");
      setPriceAmount("");
      setMediaUrl("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Thêm dịch vụ / gói tour mới</DialogTitle>
          <DialogDescription className="sr-only">Biểu mẫu trong hộp thoại</DialogDescription>
        </DialogHeader>

        <form onSubmit={(event) => void submit(event)} className="mt-2 space-y-4">
          <div>
            <label htmlFor="pl-title" className="block text-xs font-semibold">Tiêu đề dịch vụ *</label>
            <Input id="pl-title" type="text" required placeholder="Ví dụ: Phòng Deluxe view núi - Sapa Mountain View..." value={title} onChange={(e) => setTitle(e.target.value)} className="field mt-1.5" />
          </div>
          <div>
            <label htmlFor="pl-category" className="block text-xs font-semibold">Phân loại *</label>
            <select id="pl-category" value={category} onChange={(e) => setCategory(e.target.value as PartnerListing["category"])} className="field mt-1.5">
              <option value="STAY">Lưu trú (Khách sạn/Homestay)</option>
              <option value="FOOD">Ẩm thực / Nhà hàng</option>
              <option value="EXPERIENCE">Trải nghiệm / Tour phượt</option>
              <option value="TRANSPORT">Thuê xe / Đưa đón</option>
              <option value="EQUIPMENT">Thuê đồ cắm trại / Dã ngoại</option>
            </select>
          </div>
          <div>
            <label htmlFor="pl-desc" className="block text-xs font-semibold">Mô tả chi tiết *</label>
            <Textarea id="pl-desc" required rows={3} placeholder="Tiện nghi, dịch vụ bao gồm, lưu ý check-in..." value={description} onChange={(e) => setDescription(e.target.value)} className="field mt-1.5 min-h-24" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="pl-location" className="block text-xs font-semibold">Địa điểm *</label>
              <Input id="pl-location" type="text" required placeholder="Ví dụ: Sa Pa, Lào Cai" value={locationName} onChange={(e) => setLocationName(e.target.value)} className="field mt-1.5" />
            </div>
            <div>
              <label htmlFor="pl-price" className="block text-xs font-semibold">Giá niêm yết (VND) *</label>
              <Input id="pl-price" type="number" required min={0} placeholder="650000" value={priceAmount} onChange={(e) => setPriceAmount(e.target.value)} className="field mt-1.5" />
            </div>
          </div>
          <div>
            <label htmlFor="pl-media" className="block text-xs font-semibold">URL ảnh đại diện</label>
            <Input id="pl-media" type="url" placeholder="https://..." value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} className="field mt-1.5" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Hủy bỏ</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Đang lưu..." : "Tạo dịch vụ"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
