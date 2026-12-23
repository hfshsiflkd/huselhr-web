import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider, ToastRegion } from "@/components/ui/Toast";
import { OfflineBanner, OfflineFallback, OfflineState } from ".";

let offline = false;
vi.mock("next/offline", () => ({ useOffline: () => offline }));

const fetchMock = vi.fn();
beforeEach(() => vi.stubGlobal("fetch", fetchMock));
afterEach(() => {
  offline = false;
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe("OfflineBanner", () => {
  it("live region үргэлж байрандаа, текст нь сүлжээ тасрахад гарна", () => {
    const { rerender } = render(<OfflineBanner />);
    const region = screen.getByRole("status");
    expect(region).toBeEmptyDOMElement();
    offline = true;
    rerender(<OfflineBanner />);
    expect(screen.getByRole("status")).toBe(region);
    expect(region).toHaveTextContent("Интернэт холболт тасарлаа. Холбогдмогц автоматаар үргэлжилнэ.");
  });
});

describe("OfflineFallback", () => {
  it("сүлжээтэй үед skeleton, сүлжээгүй үед Sys-Offline", () => {
    const view = (
      <ToastProvider>
        <OfflineFallback section>
          <p>Ачаалж байна</p>
        </OfflineFallback>
      </ToastProvider>
    );
    const { rerender } = render(view);
    expect(screen.getByText("Ачаалж байна")).toBeInTheDocument();
    offline = true;
    rerender(
      <ToastProvider>
        <OfflineFallback section>
          <p>Ачаалж байна</p>
        </OfflineFallback>
      </ToastProvider>,
    );
    expect(screen.queryByText("Ачаалж байна")).toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Интернэт холболт алга" })).toBeInTheDocument();
  });
});

describe("OfflineState «Дахин оролдох»", () => {
  it("холбогдоогүй бол мэдэгдэл, холбогдсон бол `online` үйл явдал", async () => {
    const online = vi.fn();
    window.addEventListener("online", online);
    render(
      <ToastProvider>
        <OfflineState />
        <ToastRegion />
      </ToastProvider>,
    );
    const retry = screen.getByRole("button", { name: "Дахин оролдох" });

    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await userEvent.click(retry);
    expect((await screen.findAllByText("Интернэт холболт алга хэвээр байна.")).length).toBeGreaterThan(0);
    expect(online).not.toHaveBeenCalled();

    fetchMock.mockResolvedValueOnce(new Response());
    await userEvent.click(retry);
    await act(async () => {});
    expect(online).toHaveBeenCalledOnce();
    window.removeEventListener("online", online);
  });
});
