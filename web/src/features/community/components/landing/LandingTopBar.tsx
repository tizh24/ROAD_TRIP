import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { landingRoutes } from "./content";

/** Floating glass bar: the mark on the left, one account action on the right. */
export default function LandingTopBar({ signedIn }: { signedIn: boolean }) {
  const account = signedIn
    ? { href: landingRoutes.dashboard, label: "Chuyến đi của tôi" }
    : { href: landingRoutes.login, label: "Đăng nhập" };

  return (
    <header className="absolute inset-x-0 top-0 z-20 px-3 pt-3 sm:px-5">
      <div className="glass mx-auto flex min-h-14 w-full max-w-[var(--content-max)] items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <Link href="/" aria-label="Tripz, về trang chủ" className="focus-ring inline-flex items-center gap-2.5 rounded-xl">
          <span className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Compass className="size-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-bold tracking-tight">Tripz</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href={landingRoutes.explore}>Khám phá</Link>
          </Button>
          <Button asChild variant={signedIn ? "default" : "secondary"}>
            <Link href={account.href}>{account.label}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
