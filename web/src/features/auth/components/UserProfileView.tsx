"use client";

import Link from "next/link";
import { ArrowRight, ChevronRight, CreditCard, Map, Settings, Store } from "lucide-react";
import { Button } from "@/components/ui/button";

const accountLinks = [
  { href: "/profile/settings", label: "Cài đặt tài khoản", sub: "Tên hiển thị, email và mật khẩu", icon: Settings },
  { href: "/profile/billing", label: "Thanh toán & hoá đơn", sub: "Trạng thái gói cước hiện tại", icon: CreditCard },
  { href: "/partner/register", label: "Đăng ký trở thành đối tác", sub: "Đưa homestay, trạm dừng lên bản đồ", icon: Store },
];

export default function UserProfileView() {
  return (
    <div className="page-stack px-[var(--space-page)] py-[var(--space-section)] lg:px-0 lg:py-0">
      <header className="glass overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-sky-600 via-cyan-600 to-teal-500 sm:h-36" aria-hidden="true" />
        <div className="relative flex flex-wrap items-end justify-between gap-4 px-6 pb-6">
          <div className="-mt-10 flex items-end gap-4">
            <div
              className="grid size-20 shrink-0 place-items-center rounded-2xl border-4 border-card bg-primary text-2xl font-bold text-primary-foreground shadow-md"
              aria-hidden="true"
            >
              RT
            </div>
            <div className="pt-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-title">Hồ sơ của bạn</h1>
                <span className="rounded-lg border border-primary/20 bg-primary-soft px-2.5 py-0.5 text-[0.6875rem] font-semibold text-primary-ink">
                  Traveler Account
                </span>
              </div>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Hồ sơ phản ánh những chuyến đi, câu chuyện và mức riêng tư bạn chọn chia sẻ.
              </p>
            </div>
          </div>
          <Button asChild>
            <Link href="/profile/settings">
              <Settings aria-hidden="true" /> Chỉnh sửa hồ sơ
            </Link>
          </Button>
        </div>
      </header>

      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-12">
        <section aria-labelledby="profile-trips" className="glass space-y-3.5 p-5 lg:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <h2 id="profile-trips" className="text-sm font-bold">Những gì bạn đang lên kế hoạch</h2>
            <Link href="/trips" className="focus-ring rounded text-xs font-semibold text-primary hover:underline">
              Quản lý toàn bộ tại Chuyến đi →
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">Danh sách thực tế của bạn luôn nằm ở mục Chuyến đi.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border/80 bg-muted/60 p-4">
              <Map className="size-5 text-primary" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold">Chuyến đi của tôi</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Tạo, tiếp tục và quản lý các lịch trình mà bạn có quyền truy cập.
              </p>
            </div>
            <div className="rounded-xl border border-dashed p-4">
              <p className="text-sm font-bold">Đã lưu</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Tính năng lưu lộ trình công khai chưa được kết nối trong phiên bản này.
              </p>
            </div>
          </div>
          <Button asChild>
            <Link href="/trips">
              Mở Chuyến đi <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </section>

        <aside aria-labelledby="account-links" className="glass space-y-3 p-5 lg:col-span-4">
          <h2 id="account-links" className="text-sm font-bold">Liên kết quản lý tài khoản</h2>
          <ul className="space-y-2">
            {accountLinks.map(({ href, label, sub, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="focus-ring flex min-h-14 items-center justify-between gap-2 rounded-xl border border-border/80 bg-muted/60 p-3 text-left transition-all hover:border-primary/40 hover:bg-primary-soft/60"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/20 bg-primary-soft text-primary">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold">{label}</span>
                      <span className="block truncate text-[0.6875rem] text-muted-foreground">{sub}</span>
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
