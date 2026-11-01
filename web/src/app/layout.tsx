import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import LoginAnalyticsMarker from "@/lib/analytics/LoginAnalyticsMarker";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter-loaded",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Tripz - Lên lịch cả chuyến đi trên một tấm bản đồ", template: "%s · Tripz" },
  description: "Lên kế hoạch, bám sát lộ trình, lưu giữ kỷ niệm và quyết toán chi phí cho các chuyến đi phượt.",
};

// Every screen size renders from the device width; nothing assumes a laptop viewport.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#12181a" },
  ],
};

// Runs before paint so the saved (or system) theme never flashes.
const themeScript = `try{var t=localStorage.getItem("tripz-theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning className={`antialiased ${inter.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh flex flex-col bg-background text-foreground">
        <LoginAnalyticsMarker />
        <div className="relative flex min-h-dvh w-full flex-1 flex-col">{children}</div>
        <Toaster />
      </body>
    </html>
  );
}
