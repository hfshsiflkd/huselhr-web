import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "./headers";

const directive = (policy: string, name: string) => policy.split("; ").find((part) => part.startsWith(name + " "));

describe("contentSecurityPolicy", () => {
  it("production: зөвхөн өөрийн эх сурвалж, eval, гадны домэйнгүй", () => {
    const policy = contentSecurityPolicy({ https: true });
    expect(policy).not.toMatch(/unsafe-eval|https:|wss?:|\*/);
    expect(directive(policy, "connect-src")).toBe("connect-src 'self'");
    expect(directive(policy, "frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directive(policy, "object-src")).toBe("object-src 'none'");
    expect(policy).toContain("upgrade-insecure-requests");
  });

  it("preview: зөвхөн Vercel toolbar нэмэгдэнэ", () => {
    const policy = contentSecurityPolicy({ vercelPreview: true, https: true });
    expect(directive(policy, "script-src")).toBe("script-src 'self' 'unsafe-inline' https://vercel.live");
    expect(directive(policy, "frame-src")).toBe("frame-src https://vercel.live");
  });

  it("development: eval, WebSocket; https руу шилжүүлэхгүй", () => {
    const policy = contentSecurityPolicy({ development: true });
    expect(directive(policy, "script-src")).toContain("'unsafe-eval'");
    expect(directive(policy, "connect-src")).toBe("connect-src 'self' ws:");
    expect(policy).not.toContain("upgrade-insecure-requests");
  });
});

describe("securityHeaders", () => {
  it("HSTS зөвхөн https сайтад", () => {
    const keys = (https: boolean) => securityHeaders({ https }).map(({ key }) => key);
    expect(keys(true)).toContain("Strict-Transport-Security");
    expect(keys(false)).not.toContain("Strict-Transport-Security");
    expect(keys(false)).toEqual(expect.arrayContaining(["Content-Security-Policy", "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy", "X-Frame-Options"]));
  });
});
