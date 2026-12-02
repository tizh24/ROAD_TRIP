"use client";

import { previewApi } from "../api/preview";
import { cell, DataTable, Meter, Section, StatCard, StatGrid } from "./bits";
import { formatDay, formatMoney } from "./format";
import PreviewBoundary from "./PreviewBoundary";
import StatusPill from "./StatusPill";

/** Admin > Liên kết tiếp thị. TODO(preview-data): needs an affiliate tracking service. */
export function AffiliatesScreen() {
  return (
    <PreviewBoundary fetcher={previewApi.adminAffiliates} title="liên kết tiếp thị">
      {({ totals, partners }) => (
        <div className="space-y-5">
          <StatGrid>
            <StatCard label="Lượt nhấp" value={totals.clicks.toLocaleString("vi-VN")} />
            <StatCard label="Chuyển đổi" value={totals.conversions.toLocaleString("vi-VN")} hint={`${((totals.conversions / totals.clicks) * 100).toFixed(1)}% tỷ lệ`} />
            <StatCard label="Hoa hồng" value={formatMoney(totals.commission, totals.currency)} />
          </StatGrid>
          <Section title="Đối tác liên kết">
            <DataTable head={["Đối tác", "Mã", "Nhấp", "Chuyển đổi", "Hoa hồng", "Trạng thái"]}>
              {partners.map((partner) => (
                <tr key={partner.id}>
                  <td className={`${cell} font-medium`}>{partner.name}</td>
                  <td className={`${cell} font-mono text-xs`}>{partner.code}</td>
                  <td className={`${cell} tabular-nums`}>{partner.clicks.toLocaleString("vi-VN")}</td>
                  <td className={`${cell} tabular-nums`}>{partner.conversions.toLocaleString("vi-VN")}</td>
                  <td className={`${cell} tabular-nums`}>{formatMoney(partner.commission, totals.currency)}</td>
                  <td className={cell}><StatusPill status={partner.status} /></td>
                </tr>
              ))}
            </DataTable>
          </Section>
        </div>
      )}
    </PreviewBoundary>
  );
}

/** Admin > Tài chính. TODO(preview-data): needs accounting/reconciliation data. */
export function FinanceScreen() {
  return (
    <PreviewBoundary fetcher={previewApi.adminFinance} title="tài chính">
      {({ totals, monthly, recentOrders }) => {
        const peak = Math.max(...monthly.map((month) => month.revenue), 1);
        return (
          <div className="space-y-5">
            <StatGrid>
              <StatCard label="Doanh thu" value={formatMoney(totals.revenue, totals.currency)} />
              <StatCard label="Đơn hàng" value={totals.orders.toLocaleString("vi-VN")} />
              <StatCard label="Hoàn tiền" value={totals.refunds} />
              <StatCard label="Chờ chi trả" value={formatMoney(totals.pendingPayout, totals.currency)} />
            </StatGrid>
            <div className="grid gap-5 xl:grid-cols-2">
              <Section title="Doanh thu theo tháng">
                <ul className="space-y-3">
                  {monthly.map((month) => (
                    <li key={month.month} className="space-y-1 text-sm">
                      <div className="flex justify-between"><span>{month.month}</span><span className="tabular-nums text-muted-foreground">{formatMoney(month.revenue, totals.currency)}</span></div>
                      <Meter value={Math.round((month.revenue / peak) * 100)} label={`Doanh thu ${month.month}`} />
                    </li>
                  ))}
                </ul>
              </Section>
              <Section title="Đơn hàng gần đây">
                <DataTable head={["Đơn", "Số tiền", "Ngày", "Trạng thái"]}>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className={cell}><span className="block font-medium">{order.title}</span><span className="font-mono text-xs text-muted-foreground">{order.id}</span></td>
                      <td className={`${cell} tabular-nums`}>{formatMoney(order.amount, totals.currency)}</td>
                      <td className={`${cell} tabular-nums`}>{formatDay(order.paidAt)}</td>
                      <td className={cell}><StatusPill status={order.status} /></td>
                    </tr>
                  ))}
                </DataTable>
              </Section>
            </div>
          </div>
        );
      }}
    </PreviewBoundary>
  );
}
