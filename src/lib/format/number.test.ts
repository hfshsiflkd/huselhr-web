import { expect, it } from "vitest";
import { formatNumber } from "./number";

it("мянгатын таслал", () => {
  expect([0, 12, 999, 1284, 1_250_000].map(formatNumber)).toEqual(["0", "12", "999", "1,284", "1,250,000"]);
});
