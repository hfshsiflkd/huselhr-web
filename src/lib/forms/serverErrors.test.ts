// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { applyServerErrors } from "./serverErrors";

type Values = { phone: string; registerNumber: string };
const FIELDS = ["phone", "registerNumber"] as const;

describe("applyServerErrors", () => {
  it("400 fields → талбарын алдаа, эхнийх рүү focus", () => {
    const setError = vi.fn();
    const error = new ApiError(400, { code: "validation_failed", message: "Шалгалт", fields: { phone: "Утасны дугаар 8 оронтой байна.", other: "x" } });
    expect(applyServerErrors<Values>(error, setError, FIELDS)).toEqual({ kind: "fields" });
    expect(setError).toHaveBeenCalledTimes(1);
    expect(setError).toHaveBeenCalledWith("phone", { type: "server", message: "Утасны дугаар 8 оронтой байна." }, { shouldFocus: true });
  });

  it("409 → заасан талбар", () => {
    const setError = vi.fn();
    const error = new ApiError(409, { code: "conflict", message: "Энэ регистрийн дугаартай байгууллага бүртгэлтэй байна." });
    expect(applyServerErrors<Values>(error, setError, FIELDS, "registerNumber")).toEqual({ kind: "fields" });
    expect(setError).toHaveBeenCalledWith("registerNumber", expect.objectContaining({ message: error.message }), { shouldFocus: true });
  });

  it("401 → нэвтрэх, 500 болон сүлжээ → илгээж чадсангүй", () => {
    const setError = vi.fn();
    expect(applyServerErrors<Values>(new ApiError(401, { code: "unauthorized", message: "" }), setError, FIELDS)).toEqual({ kind: "auth" });
    expect(applyServerErrors<Values>(new ApiError(500, { code: "internal", message: "x" }), setError, FIELDS)).toEqual({ kind: "failed", message: null });
    expect(applyServerErrors<Values>(new TypeError("fetch failed"), setError, FIELDS)).toEqual({ kind: "failed", message: null });
    expect(setError).not.toHaveBeenCalled();
  });
});
