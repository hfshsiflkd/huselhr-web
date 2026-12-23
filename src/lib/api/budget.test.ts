import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SERVER_BUDGET_MS, withinBudget } from "./budget";

describe("withinBudget", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("амжсан, алдаатай дууссан ажлыг дууссан гэж үзнэ", async () => {
    await expect(withinBudget(Promise.resolve(1))).resolves.toBe(true);
    await expect(withinBudget(Promise.reject(new Error("500")))).resolves.toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("удааширвал хугацаа дуусмагц үргэлжлүүлнэ", async () => {
    const result = withinBudget(new Promise(() => {}));
    await vi.advanceTimersByTimeAsync(SERVER_BUDGET_MS);
    await expect(result).resolves.toBe(false);
  });
});
