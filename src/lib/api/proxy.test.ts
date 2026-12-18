// @vitest-environment node
/** BFF proxy ба ApiError хувиргалт. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, networkError, toApiError, unwrap } from "./errors";
import { proxyToUpstream, rewriteSetCookie, stripHopByHop } from "./proxy";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ApiError", () => {
  it("гэрээний Error-ийг задлана, нэмэлт талбарыг details-д хадгална", () => {
    const error = toApiError(400, { code: "OTP_INVALID", message: "Код буруу байна. 4 оролдлого үлдлээ.", attemptsLeft: 4, fields: { code: "x", bad: 1 } });
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, code: "OTP_INVALID", fields: { code: "x" }, details: { attemptsLeft: 4 } });
    expect(error.is("OTP_INVALID")).toBe(true);
  });

  it("JSON биш хариу, сүлжээний алдаа", () => {
    expect(toApiError(502, "<html>")).toMatchObject({ code: "UPSTREAM_UNAVAILABLE", message: "Систем түр саатлаа. Дахин оролдоно уу." });
    expect(toApiError(404, null).code).toBe("NOT_FOUND");
    expect(networkError(new TypeError("fetch failed")).code).toBe("NETWORK");
    expect(networkError(new DOMException("t", "TimeoutError"))).toMatchObject({ code: "UPSTREAM_TIMEOUT", status: 504 });
  });

  it("unwrap: data буцаана эсвэл ApiError шиднэ", async () => {
    await expect(unwrap(Promise.resolve({ data: { a: 1 }, response: new Response("{}") }))).resolves.toEqual({ a: 1 });
    await expect(unwrap(Promise.resolve({ error: { code: "NOT_FOUND", message: "Зар олдсонгүй." }, response: new Response("", { status: 404 }) }))).rejects.toMatchObject({
      code: "NOT_FOUND",
      message: "Зар олдсонгүй.",
    });
    await expect(unwrap(Promise.reject(new TypeError("fetch failed")))).rejects.toMatchObject({ code: "NETWORK" });
  });
});

describe("proxy", () => {
  it("hop-by-hop толгой ба Connection-д нэрлэгдсэнийг хасна", () => {
    const headers = stripHopByHop(new Headers({ connection: "x-secret", "x-secret": "1", "keep-alive": "5", host: "a", accept: "json" }));
    expect([...headers.keys()]).toEqual(["accept"]);
  });

  it("Set-Cookie-ийн Domain-ийг хасна", () => {
    expect(rewriteSetCookie("hr_session=a; Domain=api.example.com; Path=/; HttpOnly")).toBe("hr_session=a; Path=/; HttpOnly");
  });

  it("method, query, body, Cookie-г дамжуулж, Set-Cookie-г буцаана", async () => {
    const upstream = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers();
      headers.append("set-cookie", "hr_session=t; Domain=api.example.com; Path=/; HttpOnly; SameSite=Lax");
      headers.set("content-type", "application/json");
      headers.set("connection", "close");
      return new Response(JSON.stringify({ url: String(input), method: init?.method, cookie: new Headers(init?.headers).get("cookie") }), { status: 201, headers });
    });
    vi.stubGlobal("fetch", upstream);
    const request = new Request("http://localhost:3000/api/v1/auth/otp/verify?x=1", {
      method: "POST",
      headers: { cookie: "hr_session=old", "content-type": "application/json", connection: "keep-alive" },
      body: JSON.stringify({ a: 1 }),
    });
    const response = await proxyToUpstream({ baseUrl: "https://api.example.com/v1", pathAndQuery: "/auth/otp/verify?x=1", request, forwardCookies: true });
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ url: "https://api.example.com/v1/auth/otp/verify?x=1", method: "POST", cookie: "hr_session=old" });
    expect(response.headers.get("set-cookie")).toBe("hr_session=t; Path=/; HttpOnly; SameSite=Lax");
    expect(response.headers.get("connection")).toBeNull();
    expect(response.headers.get("x-hr-source")).toBe("live");
  });

  it("public endpoint-д cookie дамжуулахгүй; хариугүй бол 504, холболтгүй бол 502", async () => {
    const seen: (string | null)[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      seen.push(new Headers(init?.headers).get("cookie"));
      return Response.json({ items: [] });
    }));
    await proxyToUpstream({ baseUrl: "https://api.example.com/v1", pathAndQuery: "/jobs", request: new Request("http://localhost/api/v1/jobs", { headers: { cookie: "hr_session=s" } }), forwardCookies: false });
    expect(seen).toEqual([null]);

    vi.stubGlobal("fetch", vi.fn((_input: RequestInfo | URL, init?: RequestInit) => new Promise((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal!.reason)))));
    const timeout = await proxyToUpstream({ baseUrl: "https://api.example.com/v1", pathAndQuery: "/jobs", request: new Request("http://localhost/api/v1/jobs"), timeoutMs: 20 });
    expect(timeout.status).toBe(504);
    expect(await timeout.json()).toMatchObject({ code: "UPSTREAM_TIMEOUT" });

    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
    const down = await proxyToUpstream({ baseUrl: "https://api.example.com/v1", pathAndQuery: "/jobs", request: new Request("http://localhost/api/v1/jobs") });
    expect(down.status).toBe(502);
  });
});
