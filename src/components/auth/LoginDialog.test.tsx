import { fireEvent, render, screen, act } from "@testing-library/react";
import { vi, expect, it, afterEach } from "vitest";
import { authConfig } from "@/config/auth";
import { ApiError } from "@/lib/api/errors";
import { LoginDialog } from "./LoginDialog";
const config = authConfig.otp;
const verify = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api/queries/auth", () => ({
  useRequestOtp: () => ({
    mutate: (_: unknown, { onSuccess }: { onSuccess: (data: unknown) => void }) =>
      onSuccess({ ...config, maskedPhone: "99•• ••33", expiresIn: config.ttlSeconds, resendIn: config.resendSeconds }),
  }),
  useVerifyOtp: () => ({ mutate: verify }),
}));
afterEach(() => vi.useRealTimers());
function start(audience: "seeker" | "employer" = "seeker") {
  vi.useFakeTimers();
  render(<LoginDialog audience={audience} expired={false} origin={null} finish={vi.fn()} />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "0".repeat(audience === "seeker" ? 8 : 7) } });
  fireEvent.click(screen.getByRole("button", { name: "Код авах" }));
}
it("тоолуур, хугацаа дуусах, шинэ код", () => {
  start();
  const resend = () => screen.getByRole("button", { name: "Код дахин авах" });
  expect(resend()).toBeDisabled();
  act(() => vi.advanceTimersByTime(config.ttlSeconds * 1000));
  expect(screen.getByText(/Кодын хугацаа дууссан/)).toBeVisible();
  fireEvent.click(resend());
  expect(resend()).toBeDisabled();
});
it("ажил олгогч: код очсон дугаарыг API-аас ирсэн далдалсан хэлбэрээр харуулна", () => {
  start("employer");
  expect(screen.getByText(/Код бүртгэлтэй 99•• ••33 руу илгээлээ\./)).toBeVisible();
});
it("буруу оролдлогын үлдэгдэл, түр хаалт", () => {
  start();
  const submit = () => fireEvent.click(screen.getByRole("button", { name: "Нэвтрэх" }));
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "0".repeat(config.codeLength) } });
  verify.mockImplementationOnce((_, { onError }) =>
    onError(new ApiError(400, { code: "OTP_INVALID", message: "", attemptsLeft: 1 })),
  );
  submit();
  expect(screen.getByText(/1 оролдлого үлдлээ/)).toBeVisible();
  verify.mockImplementationOnce((_, { onError }) =>
    onError(new ApiError(423, { code: "OTP_LOCKED", message: "Түр хүлээнэ үү." })),
  );
  submit();
  expect(screen.getByText("Түр хаагдлаа")).toBeVisible();
});
