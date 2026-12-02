import { expect, test } from "@playwright/test";

const sections = [
  "Cảm Hứng Điểm Đến",
  "Thử lên lịch một chuyến",
  "Dựng chuyến đi đầu tiên của bạn.",
];

test.describe("public landing page", () => {
  test.skip(!process.env.E2E_BASE_URL, "Requires E2E_BASE_URL.");

  for (const viewport of [
    { name: "mobile", width: 320, height: 800 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1440, height: 900 },
  ]) {
    test(`renders one header, main and footer without overflow at ${viewport.name} width`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");

      await expect(page.locator("header")).toHaveCount(1);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("footer")).toHaveCount(1);
      await expect(
        page.getByRole("heading", { level: 1, name: "Lên lịch cả chuyến đi trên một tấm bản đồ." }),
      ).toBeVisible();
      for (const heading of sections) {
        await expect(page.getByRole("heading", { level: 2, name: heading })).toBeAttached();
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
      ).toBe(true);
    });
  }

  test("routes the main actions to existing destinations", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const plan = page.getByRole("link", { name: "Tạo chuyến đi", exact: true }).first();
    await expect(plan).toHaveAttribute("href", "/trips/new");
    await expect(page.getByRole("link", { name: "Thử lên lịch một chuyến mẫu" })).toHaveAttribute("href", "#experience");
    await expect(page.getByRole("link", { name: "Xem lộ trình của người khác" })).toHaveAttribute("href", "/explore");
    await expect(page.getByRole("banner").getByRole("link", { name: "Đăng Nhập" }).first()).toHaveAttribute("href", "/login");

    await plan.click();
    await expect(page).toHaveURL((url) => url.pathname === "/login" && url.searchParams.get("next") === "/trips/new");
  });

  test("the live demo recalculates when its controls change", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const demo = page.locator("#experience-title").locator("xpath=ancestor::section[1]");
    await demo.scrollIntoViewIfNeeded();

    await expect(demo.getByText("147 km")).toBeVisible();
    await expect(demo.getByText("4 giờ 12 phút")).toBeVisible();

    await demo.getByText("Ô tô", { exact: true }).click();
    await expect(demo.getByText("3 giờ 41 phút")).toBeVisible();

    await demo.getByRole("switch", { name: "Thêm giờ nghỉ ăn trưa" }).click();
    await expect(demo.getByText("Nghỉ ăn trưa", { exact: true })).toBeVisible();
    await expect(demo.getByText("4 giờ 26 phút")).toBeVisible();

    await demo.getByRole("slider", { name: "Số ngày" }).fill("1");
    await expect(demo.getByText("Ngày 2")).toHaveCount(0);
  });

  test("shows no invented metrics, testimonials or AI claims, and credits every picture", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("main").innerText();
    for (const banned of ["50.000+", "4.9/5.0", "63/63", "Founder @"]) {
      expect(text).not.toContain(banned);
    }
    // The standalone word "AI", not letters inside another word (for example "KHAI" in uppercase labels).
    expect(text).not.toMatch(/(^|[^\p{L}])AI([^\p{L}]|$)/u);
    await expect(page.locator("footer").getByText("Ảnh nội bộ")).toBeVisible();
    await expect(page.locator("footer a[href*=\"commons.wikimedia.org\"]").first()).toBeVisible();
  });
});
