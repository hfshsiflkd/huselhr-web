import { describe, expect, it } from "vitest";
import { isCrossSiteWrite } from "./origin";

const request = (method: string, headers: Record<string, string>) =>
  new Request("http://internal:3000/api/v1/me/saved/1001", { method, headers: { host: "husel.example", ...headers } });

describe("isCrossSiteWrite (D-020)", () => {
  it.each([
    ["ижил домэйн", "PUT", { origin: "https://husel.example", "sec-fetch-site": "same-origin" }],
    ["proxy-ийн ард: x-forwarded-host давуу", "POST", { host: "internal:3000", "x-forwarded-host": "husel.example", origin: "https://husel.example" }],
    ["browser биш", "POST", {}],
    ["унших хүсэлт", "GET", { origin: "https://evil.example", "sec-fetch-site": "cross-site" }],
  ])("зөвшөөрнө: %s", (_name, method, headers) => {
    expect(isCrossSiteWrite(request(method, headers as Record<string, string>))).toBe(false);
  });

  it.each([
    ["өөр домэйн", "POST", { origin: "https://evil.example" }],
    ["дэд домэйн", "PATCH", { origin: "https://blog.husel.example", "sec-fetch-site": "same-site" }],
    ["өөр порт", "PUT", { origin: "https://husel.example:8443" }],
    ["sandbox iframe (null)", "DELETE", { origin: "null" }],
    ["Origin-гүй ч Sec-Fetch-Site өөр", "POST", { "sec-fetch-site": "cross-site" }],
  ])("хориглоно: %s", (_name, method, headers) => {
    expect(isCrossSiteWrite(request(method, headers as Record<string, string>))).toBe(true);
  });
});
