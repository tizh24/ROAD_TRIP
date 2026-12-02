"use client";

import { Star } from "lucide-react";
import { previewApi } from "../api/preview";
import { cell, DataTable, Meter, Section, StatCard, StatGrid } from "./bits";
import { formatDay, formatMoney, percent } from "./format";
import PreviewBoundary from "./PreviewBoundary";
import StatusPill from "./StatusPill";

/** Partner > Chiến dịch. TODO(preview-data): needs monetization-service campaigns. */
export function CampaignsScreen() {
  return (
    <PreviewBoundary fetcher={previewApi.partnerCampaigns} title="chiến dịch">
      {(campaigns) => (
        <Section title="Chiến dịch quảng bá" aside={`${campaigns.length} chiến dịch`}>
          <DataTable head={["Chiến dịch", "Thời gian", "Ngân sách đã dùng", "Hiển thị", "Lượt lưu", "Trạng thái"]}>
            {campaigns.map((campaign) => {
              const used = percent(campaign.spent, campaign.budget);
              return (
                <tr key={campaign.id}>
                  <td className={`${cell} font-medium`}>{campaign.name}</td>
                  <td className={`${cell} whitespace-nowrap tabular-nums text-muted-foreground`}>{formatDay(campaign.startsAt)} – {formatDay(campaign.endsAt)}</td>
                  <td className={`${cell} min-w-40`}>
                    <p className="text-xs tabular-nums">{formatMoney(campaign.spent, campaign.currency)} / {formatMoney(campaign.budget, campaign.currency)}</p>
                    <div className="mt-1.5"><Meter value={used} label={`Đã dùng ${used}% ngân sách`} /></div>
                  </td>
                  <td className={`${cell} tabular-nums`}>{campaign.impressions.toLocaleString("vi-VN")}</td>
                  <td className={`${cell} tabular-nums`}>{campaign.saves.toLocaleString("vi-VN")}</td>
                  <td className={cell}><StatusPill status={campaign.status} /></td>
                </tr>
              );
            })}
          </DataTable>
        </Section>
      )}
    </PreviewBoundary>
  );
}

/** Partner > Đánh giá. TODO(preview-data): needs a reviews service. */
export function ReviewsScreen() {
  return (
    <PreviewBoundary fetcher={previewApi.partnerReviews} title="đánh giá">
      {({ summary, items }) => (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
          <Section title="Tổng quan">
            <p className="text-5xl tabular-nums">{summary.average.toFixed(1)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{summary.count} đánh giá</p>
            <ul className="mt-5 space-y-2">
              {["5", "4", "3", "2", "1"].map((star) => (
                <li key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-6 tabular-nums">{star}★</span>
                  <div className="flex-1"><Meter value={percent(summary.distribution[star] ?? 0, summary.count)} label={`${star} sao`} /></div>
                  <span className="w-8 text-right tabular-nums text-muted-foreground">{summary.distribution[star] ?? 0}</span>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Đánh giá mới nhất">
            <ul className="divide-y">
              {items.map((review) => (
                <li key={review.id} className="space-y-1.5 py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">{review.author} <span className="font-normal text-muted-foreground">· {review.listing}</span></p>
                    <p className="flex items-center gap-1 text-sm tabular-nums" aria-label={`${review.rating} trên 5 sao`}><Star className="size-4 fill-current text-primary-ink" aria-hidden="true" />{review.rating}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{review.comment}</p>
                  <p className="text-xs text-muted-foreground">{formatDay(review.createdAt)} · {review.replied ? "Đã phản hồi" : "Chưa phản hồi"}</p>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      )}
    </PreviewBoundary>
  );
}

/** Partner > Phân tích. TODO(preview-data): needs an aggregate analytics endpoint. */
export function PartnerAnalyticsScreen() {
  return (
    <PreviewBoundary fetcher={previewApi.partnerAnalytics} title="phân tích">
      {(data) => {
        const peak = Math.max(...data.series.map((point) => point.pins), 1);
        return (
          <div className="space-y-5">
            <StatGrid>
              {data.kpis.map((kpi) => (
                <StatCard
                  key={kpi.key}
                  label={kpi.label}
                  value={`${kpi.value.toLocaleString("vi-VN")}${kpi.unit ?? ""}`}
                  hint={`${kpi.deltaPercent >= 0 ? "▲" : "▼"} ${Math.abs(kpi.deltaPercent)}% so với kỳ trước`}
                  tone={kpi.deltaPercent >= 0 ? "good" : "bad"}
                />
              ))}
            </StatGrid>
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
              <Section title="Lượt ghim theo ngày" aside={data.period}>
                <div role="img" aria-label="Biểu đồ cột lượt ghim theo ngày" className="flex h-44 items-end gap-1.5">
                  {data.series.map((point) => (
                    <div key={point.date} className="flex-1 rounded-t bg-primary/80" style={{ height: `${Math.round((point.pins / peak) * 100)}%` }} title={`${formatDay(point.date)}: ${point.pins} lượt ghim`} />
                  ))}
                </div>
              </Section>
              <Section title="Khu vực nổi bật">
                <ul className="space-y-3">
                  {data.topRegions.map((region) => (
                    <li key={region.name} className="space-y-1 text-sm">
                      <div className="flex justify-between"><span>{region.name}</span><span className="tabular-nums text-muted-foreground">{region.share}%</span></div>
                      <Meter value={region.share} label={region.name} />
                    </li>
                  ))}
                </ul>
              </Section>
            </div>
          </div>
        );
      }}
    </PreviewBoundary>
  );
}

/** Partner > Thanh toán. TODO(preview-data): needs partner fee + payout billing. */
export function PartnerBillingScreen() {
  return (
    <PreviewBoundary fetcher={previewApi.partnerBilling} title="thanh toán đối tác">
      {(billing) => (
        <div className="space-y-5">
          <StatGrid>
            <StatCard label="Đang nợ" value={formatMoney(billing.balance.owed, billing.balance.currency)} hint={`Kỳ thu tiếp theo ${formatDay(billing.balance.nextChargeAt)}`} />
            <StatCard label="Phương thức nhận tiền" value={<span className="text-lg">{billing.payoutMethod.label}</span>} hint={billing.payoutMethod.verified ? "Đã xác minh" : "Chưa xác minh"} tone={billing.payoutMethod.verified ? "good" : "bad"} />
          </StatGrid>
          <Section title="Hoá đơn phí đối tác">
            <DataTable head={["Số hoá đơn", "Kỳ", "Số tiền", "Trạng thái"]}>
              {billing.invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className={`${cell} font-mono text-xs`}>{invoice.number}</td>
                  <td className={cell}>{invoice.period}</td>
                  <td className={`${cell} tabular-nums`}>{formatMoney(invoice.amount, invoice.currency)}</td>
                  <td className={cell}><StatusPill status={invoice.status} /></td>
                </tr>
              ))}
            </DataTable>
          </Section>
        </div>
      )}
    </PreviewBoundary>
  );
}
