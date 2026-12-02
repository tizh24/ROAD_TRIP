import { z } from "zod";
import { requestGateway } from "@/features/trip-planning/api/gateway-request";

/**
 * TODO(preview-data): these screens read FAKE sample data from the gateway's /preview routes.
 * When a real service exists, point the fetcher at it and delete the matching entry (docs/TODO-preview-data.md).
 */

const base = () => process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4100";
const get = <T extends z.ZodType>(path: string, schema: T) => requestGateway({ baseUrl: base(), path: `api/v1/preview/${path}` }, schema);

const money = z.number();
const currency = z.string();

export const travelBookSchema = z.object({
  id: z.string(),
  tripId: z.string(),
  title: z.string(),
  format: z.enum(["SOFTCOVER", "HARDCOVER"]),
  pages: z.number(),
  status: z.enum(["DRAFT", "PRINTING", "SHIPPED", "DELIVERED"]),
  orderedAt: z.string().nullable(),
  total: money,
  currency,
});
export type PreviewTravelBook = z.infer<typeof travelBookSchema>;

export const collectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  itemCount: z.number(),
  updatedAt: z.string(),
  tone: z.string(),
});
export type PreviewCollection = z.infer<typeof collectionSchema>;

const invoiceSchema = z.object({
  id: z.string(),
  number: z.string(),
  amount: money,
  currency,
  status: z.string(),
  issuedAt: z.string().optional(),
  description: z.string().optional(),
  period: z.string().optional(),
});
export type PreviewInvoice = z.infer<typeof invoiceSchema>;

export const travelerBillingSchema = z.object({
  plan: z.object({ name: z.string(), price: money, currency, renewsAt: z.string().nullable(), features: z.array(z.string()) }),
  paymentMethods: z.array(z.object({ id: z.string(), brand: z.string(), label: z.string(), last4: z.string().nullable(), expires: z.string().nullable(), isDefault: z.boolean() })),
  invoices: z.array(invoiceSchema),
});
export type PreviewTravelerBilling = z.infer<typeof travelerBillingSchema>;

export const campaignSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.enum(["ACTIVE", "SCHEDULED", "ENDED"]),
  startsAt: z.string(),
  endsAt: z.string(),
  budget: money,
  spent: money,
  impressions: z.number(),
  saves: z.number(),
  currency,
});
export type PreviewCampaign = z.infer<typeof campaignSchema>;

export const reviewsSchema = z.object({
  summary: z.object({ average: z.number(), count: z.number(), distribution: z.record(z.string(), z.number()) }),
  items: z.array(z.object({ id: z.string(), author: z.string(), rating: z.number(), listing: z.string(), comment: z.string(), createdAt: z.string(), replied: z.boolean() })),
});
export type PreviewReviews = z.infer<typeof reviewsSchema>;

export const partnerAnalyticsSchema = z.object({
  period: z.string(),
  kpis: z.array(z.object({ key: z.string(), label: z.string(), value: z.number(), deltaPercent: z.number(), unit: z.string().optional() })),
  series: z.array(z.object({ date: z.string(), pins: z.number(), checkIns: z.number() })),
  topRegions: z.array(z.object({ name: z.string(), share: z.number() })),
});
export type PreviewPartnerAnalytics = z.infer<typeof partnerAnalyticsSchema>;

export const partnerBillingSchema = z.object({
  balance: z.object({ owed: money, currency, nextChargeAt: z.string() }),
  payoutMethod: z.object({ label: z.string(), verified: z.boolean() }),
  invoices: z.array(invoiceSchema),
});
export type PreviewPartnerBilling = z.infer<typeof partnerBillingSchema>;

export const affiliatesSchema = z.object({
  totals: z.object({ clicks: z.number(), conversions: z.number(), commission: money, currency }),
  partners: z.array(z.object({ id: z.string(), name: z.string(), code: z.string(), clicks: z.number(), conversions: z.number(), commission: money, status: z.string() })),
});
export type PreviewAffiliates = z.infer<typeof affiliatesSchema>;

export const financeSchema = z.object({
  totals: z.object({ revenue: money, orders: z.number(), refunds: z.number(), pendingPayout: money, currency }),
  monthly: z.array(z.object({ month: z.string(), revenue: money, orders: z.number() })),
  recentOrders: z.array(z.object({ id: z.string(), title: z.string(), amount: money, status: z.string(), paidAt: z.string().nullable() })),
});
export type PreviewFinance = z.infer<typeof financeSchema>;

export const previewApi = {
  travelBooks: () => get("me/travel-books", z.array(travelBookSchema)),
  collections: () => get("me/collections", z.array(collectionSchema)),
  travelerBilling: () => get("me/billing", travelerBillingSchema),
  partnerCampaigns: () => get("partner/campaigns", z.array(campaignSchema)),
  partnerReviews: () => get("partner/reviews", reviewsSchema),
  partnerAnalytics: () => get("partner/analytics", partnerAnalyticsSchema),
  partnerBilling: () => get("partner/billing", partnerBillingSchema),
  adminAffiliates: () => get("admin/affiliates", affiliatesSchema),
  adminFinance: () => get("admin/finance", financeSchema),
};
