import { afterEach, it, expect, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, ToastRegion } from "@/components/ui/Toast";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/api/queries/keys";
import { Alerts } from "./Alerts";

afterEach(() => vi.restoreAllMocks());

it("горилогчийн түлхүүр нь хуудас, шүүлтүүр ба үйлдлийг ялгана", () => {
  expect(qk.me.saved({ page: 2 })).not.toEqual(qk.me.saved({ page: 1 }));
  expect(qk.me.alerts()).not.toEqual(qk.me.saved());
  expect(qk.me.removal("saved")).not.toEqual(qk.me.removal("alerts"));
  expect(qk.me.applications({ state: "all" })).not.toEqual(qk.me.applications({ state: "closed" }));
  expect(qk.me.matches()).toEqual(["me", "matches", {}]);
});
const key = qk.me.alerts({ page: 1, pageSize: 8 });
const first = {
  id: "one",
  label: "Эхний мэдэгдэл",
  channels: ["sms"],
  frequency: "daily",
  enabled: true,
  lastMatchCount: 2,
};
function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(qk.me.session(), { id: "test" });
  client.setQueryData(key, { page: 1, total: 1, pageSize: 8, items: [first] });
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <Alerts />
        <ToastRegion />
      </ToastProvider>
    </QueryClientProvider>,
  );
  return client;
}
it("Буцаах дарахад мөрийг сэргээж, DELETE хүсэлт явуулахгүй", async () => {
  const user = userEvent.setup();
  const del = vi.spyOn(api, "DELETE");
  setup();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Зарын мэдэгдэл");
  await user.click(screen.getByRole("button", { name: "Мэдэгдэл устгах" }));
  await waitFor(() => expect(screen.queryByText(first.label)).toBeNull());
  await user.click(screen.getByRole("button", { name: "Буцаах" }));
  expect(await screen.findByText(first.label)).toBeVisible();
  expect(del).not.toHaveBeenCalled();
});
it("устгалын алдаанд хуучин мөрийг сэргээж, зэрэг нэмэгдсэн мөрийг хадгална", async () => {
  const user = userEvent.setup();
  const del = vi.spyOn(api, "DELETE").mockRejectedValueOnce(new Error("offline"));
  const client = setup();
  await user.click(screen.getByRole("button", { name: "Мэдэгдэл устгах" }));
  await waitFor(() => expect(screen.queryByText(first.label)).toBeNull());
  act(() => {
    client.setQueryData(key, {
      page: 1,
      pageSize: 8,
      total: 2,
      items: [first, { ...first, id: "two", label: "Нэмсэн мөр" }],
    });
  });
  expect(await screen.findByText("Нэмсэн мөр")).toBeVisible();
  expect(screen.queryByText(first.label)).toBeNull();
  await user.click(screen.getByRole("button", { name: "Хаах" }));
  expect(await screen.findByText(first.label)).toBeVisible();
  expect(screen.getByText("Нэмсэн мөр")).toBeVisible();
  expect(del).toHaveBeenCalledOnce();
});
