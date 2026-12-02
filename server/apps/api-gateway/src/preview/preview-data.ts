/**
 * TODO(preview-data): every value in this file is FAKE sample data served by PreviewController so the
 * workspace screens can be built and reviewed before their real services exist.
 * Replace each block with a real source and delete it here; the tracking list is docs/TODO-preview-data.md.
 */

const vnd = 'VND';

/** Traveler: printed travel books ordered from finished trips. */
export const travelBooks = [
  {
    id: 'tb-001',
    tripId: '16d00f2d-0ea0-5427-87c3-826fd5ee9d99',
    title: 'Hà Giang, cao nguyên đá',
    format: 'HARDCOVER',
    pages: 48,
    status: 'DELIVERED',
    orderedAt: '2026-09-04',
    total: 389000,
    currency: vnd,
  },
  {
    id: 'tb-002',
    tripId: '5b0f7c1e-3d1a-5a55-9a0e-7a5c1d9a0001',
    title: 'Hải Vân và Hội An, ba ngày chậm',
    format: 'SOFTCOVER',
    pages: 32,
    status: 'SHIPPED',
    orderedAt: '2026-11-18',
    total: 219000,
    currency: vnd,
  },
  {
    id: 'tb-003',
    tripId: '5b0f7c1e-3d1a-5a55-9a0e-7a5c1d9a0002',
    title: 'Phú Quốc cuối tuần',
    format: 'SOFTCOVER',
    pages: 24,
    status: 'PRINTING',
    orderedAt: '2026-11-27',
    total: 189000,
    currency: vnd,
  },
  {
    id: 'tb-004',
    tripId: '5b0f7c1e-3d1a-5a55-9a0e-7a5c1d9a0003',
    title: 'Tây Bắc mùa lúa chín',
    format: 'HARDCOVER',
    pages: 56,
    status: 'DRAFT',
    orderedAt: null,
    total: 429000,
    currency: vnd,
  },
] as const;

/** Traveler: personal collections of saved places, routes and posts. */
export const collections = [
  {
    id: 'col-001',
    name: 'Đèo đẹp nhất miền Bắc',
    description: 'Những cung đường đèo đáng đi một lần trong đời.',
    itemCount: 12,
    updatedAt: '2026-11-20',
    tone: 'amber',
  },
  {
    id: 'col-002',
    name: 'Quán cà phê dọc đường',
    description: 'Điểm dừng chân để nghỉ và nạp lại năng lượng.',
    itemCount: 27,
    updatedAt: '2026-11-11',
    tone: 'rose',
  },
  {
    id: 'col-003',
    name: 'Biển miền Trung',
    description: 'Bãi tắm vắng, hải sản tươi và hoàng hôn.',
    itemCount: 9,
    updatedAt: '2026-10-30',
    tone: 'sky',
  },
  {
    id: 'col-004',
    name: 'Chờ cuối năm',
    description: 'Danh sách mơ ước cho chuyến đi sau Tết.',
    itemCount: 5,
    updatedAt: '2026-12-01',
    tone: 'emerald',
  },
] as const;

/** Traveler: plan, payment methods and invoices. */
export const travelerBilling = {
  plan: {
    name: 'Tripz Miễn phí',
    price: 0,
    currency: vnd,
    renewsAt: null,
    features: [
      'Lên lịch không giới hạn chuyến đi',
      'Chia sẻ lịch trình với bạn đồng hành',
      'Đặt in sổ tay du lịch theo đơn lẻ',
    ],
  },
  paymentMethods: [
    {
      id: 'pm-001',
      brand: 'VietQR',
      label: 'Chuyển khoản VietQR',
      last4: null,
      expires: null,
      isDefault: true,
    },
    {
      id: 'pm-002',
      brand: 'Visa',
      label: 'Visa kết thúc 4242',
      last4: '4242',
      expires: '08/28',
      isDefault: false,
    },
  ],
  invoices: [
    {
      id: 'inv-1003',
      number: 'TRZ-2026-1003',
      issuedAt: '2026-11-27',
      description: 'Sổ tay: Phú Quốc cuối tuần',
      amount: 189000,
      currency: vnd,
      status: 'PAID',
    },
    {
      id: 'inv-0988',
      number: 'TRZ-2026-0988',
      issuedAt: '2026-11-18',
      description: 'Sổ tay: Hải Vân và Hội An, ba ngày chậm',
      amount: 219000,
      currency: vnd,
      status: 'PAID',
    },
    {
      id: 'inv-0871',
      number: 'TRZ-2026-0871',
      issuedAt: '2026-09-04',
      description: 'Sổ tay: Hà Giang, cao nguyên đá',
      amount: 389000,
      currency: vnd,
      status: 'PAID',
    },
  ],
} as const;

/** Partner: promotion campaigns. */
export const partnerCampaigns = [
  {
    id: 'cp-001',
    name: 'Ưu đãi đoàn phượt ghé trạm',
    status: 'ACTIVE',
    startsAt: '2026-11-01',
    endsAt: '2026-12-31',
    budget: 5000000,
    spent: 3180000,
    impressions: 48200,
    saves: 1260,
    currency: vnd,
  },
  {
    id: 'cp-002',
    name: 'Nổi bật cung Hà Giang mùa lúa',
    status: 'ACTIVE',
    startsAt: '2026-11-15',
    endsAt: '2027-01-15',
    budget: 3000000,
    spent: 820000,
    impressions: 19400,
    saves: 412,
    currency: vnd,
  },
  {
    id: 'cp-003',
    name: 'Chào năm mới 2027',
    status: 'SCHEDULED',
    startsAt: '2027-01-01',
    endsAt: '2027-02-15',
    budget: 4000000,
    spent: 0,
    impressions: 0,
    saves: 0,
    currency: vnd,
  },
  {
    id: 'cp-004',
    name: 'Mùa hè 2026',
    status: 'ENDED',
    startsAt: '2026-06-01',
    endsAt: '2026-08-31',
    budget: 6000000,
    spent: 5940000,
    impressions: 91300,
    saves: 2875,
    currency: vnd,
  },
] as const;

/** Partner: ratings and reviews of the partner's listings. */
export const partnerReviews = {
  summary: {
    average: 4.6,
    count: 128,
    distribution: { '5': 84, '4': 31, '3': 9, '2': 3, '1': 1 },
  },
  items: [
    {
      id: 'rv-001',
      author: 'Minh Trí',
      rating: 5,
      listing: 'Trạm dừng Quản Bạ',
      comment: 'Chủ trạm nhiệt tình, cà phê ngon, có chỗ sạc cho xe máy.',
      createdAt: '2026-11-29',
      replied: true,
    },
    {
      id: 'rv-002',
      author: 'Hải Linh',
      rating: 4,
      listing: 'Homestay Đồng Văn',
      comment: 'Phòng sạch, view đẹp. Nước nóng hơi yếu vào buổi tối.',
      createdAt: '2026-11-24',
      replied: false,
    },
    {
      id: 'rv-003',
      author: 'Hoàng Đạt',
      rating: 5,
      listing: 'Trạm dừng Quản Bạ',
      comment: 'Điểm dừng lý tưởng trên cung Hà Giang, sẽ quay lại.',
      createdAt: '2026-11-19',
      replied: true,
    },
    {
      id: 'rv-004',
      author: 'Thu Hà',
      rating: 3,
      listing: 'Homestay Đồng Văn',
      comment: 'Vị trí tốt nhưng bữa sáng chưa nhiều lựa chọn.',
      createdAt: '2026-11-12',
      replied: false,
    },
    {
      id: 'rv-005',
      author: 'Quốc Bảo',
      rating: 5,
      listing: 'Xưởng sửa xe Yên Minh',
      comment: 'Sửa nhanh, giá hợp lý, rất đáng tin giữa đường.',
      createdAt: '2026-11-05',
      replied: true,
    },
  ],
} as const;

/** Partner: 30-day performance. */
export const partnerAnalytics = {
  period: '30 ngày gần nhất',
  kpis: [
    {
      key: 'pins',
      label: 'Lượt ghim vào lịch trình',
      value: 1840,
      deltaPercent: 12.4,
    },
    {
      key: 'checkIns',
      label: 'Lượt check-in thực tế',
      value: 612,
      deltaPercent: 7.9,
    },
    {
      key: 'conversion',
      label: 'Tỷ lệ từ lập kế hoạch sang check-in',
      value: 33.3,
      deltaPercent: -1.2,
      unit: '%',
    },
    { key: 'saves', label: 'Lượt lưu ưu đãi', value: 1672, deltaPercent: 18.1 },
  ],
  series: Array.from({ length: 14 }, (_, index) => ({
    date: `2026-11-${String(index + 17).padStart(2, '0')}`,
    pins: 48 + ((index * 7) % 23) + index,
    checkIns: 14 + ((index * 5) % 11),
  })),
  topRegions: [
    { name: 'Hà Giang', share: 38 },
    { name: 'Đà Nẵng và Huế', share: 24 },
    { name: 'Tây Bắc', share: 19 },
    { name: 'Phú Quốc', share: 12 },
    { name: 'Khác', share: 7 },
  ],
} as const;

/** Partner: fees and payouts. */
export const partnerBilling = {
  balance: { owed: 1240000, currency: vnd, nextChargeAt: '2026-12-15' },
  payoutMethod: { label: 'Chuyển khoản Vietcombank •••• 9021', verified: true },
  invoices: [
    {
      id: 'pinv-011',
      number: 'PTN-2026-011',
      period: '11/2026',
      amount: 1240000,
      currency: vnd,
      status: 'DUE',
    },
    {
      id: 'pinv-010',
      number: 'PTN-2026-010',
      period: '10/2026',
      amount: 980000,
      currency: vnd,
      status: 'PAID',
    },
    {
      id: 'pinv-009',
      number: 'PTN-2026-009',
      period: '09/2026',
      amount: 1105000,
      currency: vnd,
      status: 'PAID',
    },
  ],
} as const;

/** Admin: affiliate links and commissions. */
export const adminAffiliates = {
  totals: {
    clicks: 18240,
    conversions: 612,
    commission: 14850000,
    currency: vnd,
  },
  partners: [
    {
      id: 'af-001',
      name: 'Phượt Việt Blog',
      code: 'PHUOTVIET',
      clicks: 7420,
      conversions: 268,
      commission: 6420000,
      status: 'ACTIVE',
    },
    {
      id: 'af-002',
      name: 'Đi Là Đến',
      code: 'DILADEN',
      clicks: 5110,
      conversions: 171,
      commission: 4310000,
      status: 'ACTIVE',
    },
    {
      id: 'af-003',
      name: 'Xe Máy Tây Bắc',
      code: 'XMTAYBAC',
      clicks: 3790,
      conversions: 124,
      commission: 2980000,
      status: 'ACTIVE',
    },
    {
      id: 'af-004',
      name: 'Camper Việt',
      code: 'CAMPERVN',
      clicks: 1920,
      conversions: 49,
      commission: 1140000,
      status: 'PAUSED',
    },
  ],
} as const;

/** Admin: revenue, orders and reconciliation. */
export const adminFinance = {
  totals: {
    revenue: 86400000,
    orders: 412,
    refunds: 3,
    pendingPayout: 5420000,
    currency: vnd,
  },
  monthly: [
    { month: '2026-06', revenue: 9800000, orders: 51 },
    { month: '2026-07', revenue: 11200000, orders: 58 },
    { month: '2026-08', revenue: 13100000, orders: 66 },
    { month: '2026-09', revenue: 14700000, orders: 71 },
    { month: '2026-10', revenue: 16900000, orders: 80 },
    { month: '2026-11', revenue: 20700000, orders: 86 },
  ],
  recentOrders: [
    {
      id: 'ord-5120',
      title: 'Sổ tay: Phú Quốc cuối tuần',
      amount: 189000,
      status: 'PAID',
      paidAt: '2026-11-27',
    },
    {
      id: 'ord-5107',
      title: 'Gia hạn gói đối tác',
      amount: 590000,
      status: 'PAID',
      paidAt: '2026-11-26',
    },
    {
      id: 'ord-5098',
      title: 'Sổ tay: Hải Vân và Hội An',
      amount: 219000,
      status: 'REFUNDED',
      paidAt: '2026-11-24',
    },
    {
      id: 'ord-5082',
      title: 'Sổ tay: Tây Bắc mùa lúa chín',
      amount: 429000,
      status: 'PAID',
      paidAt: '2026-11-22',
    },
    {
      id: 'ord-5071',
      title: 'Chiến dịch: Nổi bật cung Hà Giang',
      amount: 3000000,
      status: 'PENDING',
      paidAt: null,
    },
  ],
} as const;
