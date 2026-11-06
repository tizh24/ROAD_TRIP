import { Input } from "@/components/ui/input";

export type Shipping = { recipientName: string; phone: string; address: string; city: string };

/** Step 3 (print formats only): where to deliver the book. */
export default function ShippingFields({ value, onChange }: { value: Shipping; onChange: (next: Shipping) => void }) {
  const set = (key: keyof Shipping, next: string) => onChange({ ...value, [key]: next });
  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-bold">3. Địa chỉ giao nhận sách in</legend>
      <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
        <div>
          <label htmlFor="tb-name" className="block text-xs font-semibold">Họ tên người nhận *</label>
          <Input id="tb-name" type="text" required placeholder="Nguyễn Văn A" value={value.recipientName} onChange={(e) => set("recipientName", e.target.value)} className="field mt-1.5" />
        </div>
        <div>
          <label htmlFor="tb-phone" className="block text-xs font-semibold">Số điện thoại *</label>
          <Input id="tb-phone" type="tel" required placeholder="0912345678" value={value.phone} onChange={(e) => set("phone", e.target.value)} className="field mt-1.5" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="tb-address" className="block text-xs font-semibold">Địa chỉ nhà / số đường *</label>
          <Input id="tb-address" type="text" required placeholder="Số 45 ngõ 12 Đường Cầu Giấy..." value={value.address} onChange={(e) => set("address", e.target.value)} className="field mt-1.5" />
        </div>
        <div>
          <label htmlFor="tb-city" className="block text-xs font-semibold">Tỉnh / Thành phố *</label>
          <Input id="tb-city" type="text" required value={value.city} onChange={(e) => set("city", e.target.value)} className="field mt-1.5" />
        </div>
      </div>
    </fieldset>
  );
}
