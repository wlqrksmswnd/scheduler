import { describe, expect, test } from "vitest";
import { siteUrl } from "@/lib/site";

describe("siteUrl", () => {
  test("prefers NEXT_PUBLIC_SITE_URL", () => {
    expect(siteUrl({ NEXT_PUBLIC_SITE_URL: "https://a.test", VERCEL_PROJECT_PRODUCTION_URL: "b.vercel.app" })).toBe(
      "https://a.test",
    );
  });
  test("falls back to the Vercel production domain", () => {
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "b.vercel.app" })).toBe("https://b.vercel.app");
  });
  test("falls back to localhost in development", () => {
    expect(siteUrl({})).toBe("http://localhost:3000");
  });
});
