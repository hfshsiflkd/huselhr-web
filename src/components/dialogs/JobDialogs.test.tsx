import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { it, expect, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { qk } from "@/lib/api/queries/keys";
import { Help } from "./OtherDialogs";
import { api } from "@/lib/api/client";
import { Register } from "./Registration";
import { Share, Report } from "./JobDialogs";
import { changeDialog, selectedDialog } from "./navigation";
it("зөвхөн цонхны төлвийг сольж, үндсэн шүүлтийг үлдээнэ", () => {
  history.replaceState(null, "", "/?prof=sales");
  changeDialog("register");
  changeDialog("quick");
  expect(selectedDialog(new URLSearchParams(location.search))).toBe("quick");
  changeDialog(null);
  expect(location.search).toBe("?prof=sales");
});
it("бүртгэлд 7 асуулт", () => {
  render(<Register />);
  expect(screen.getByRole("radio", { name: /7 асуулт/ })).toBeChecked();
  expect(screen.getByRole("radio", { name: /Бүрэн анкет/ })).not.toBeChecked();
});
it("холбоос шүүлт ба цонхны төлөвгүй", async () => {
  const user = userEvent.setup();
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  render(
    <ToastProvider>
      <Share path="/jobs/1001-test" />
    </ToastProvider>,
  );
  await user.click(screen.getByRole("button", { name: "Холбоос хуулах" }));
  expect(write).toHaveBeenCalledWith(expect.stringMatching(/\/jobs\/1001-test$/));
});
it("мэдээлэх шалтгааныг нэгээр сонгоно", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(qk.jobs.detail("demo"), { title: "Зар" });
  render(
    <QueryClientProvider client={client}>
      <ToastProvider>
        <Report id="demo" />
      </ToastProvider>
    </QueryClientProvider>,
  );
  expect(screen.getByRole("radiogroup", { name: "Шалтгаан" })).toBeVisible();
  await userEvent.setup().click(screen.getByRole("radio", { name: "Бусад" }));
  expect(screen.getByRole("radio", { name: "Бусад" })).toBeChecked();
});

it("тусламжид ангилал ирсний дараа эхний сэдвийг илгээнэ", async () => {
  const user = userEvent.setup();
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  const loading = Promise.withResolvers<{ data: unknown; response: Response }>();
  const get = vi.spyOn(api, "GET").mockImplementationOnce(() => loading.promise as ReturnType<typeof api.GET>);
  const post = vi.spyOn(api, "POST").mockResolvedValueOnce({ data: {}, response: new Response() });
  try {
    render(
      <QueryClientProvider client={client}>
        <Help />
      </QueryClientProvider>,
    );
    await waitFor(() => expect(get).toHaveBeenCalled());
    await act(async () => {
      loading.resolve({ data: { helpTopics: [{ id: "profile", label: "Анкет, бүртгэл" }] }, response: new Response() });
    });
    await screen.findByRole("option", { name: "Анкет, бүртгэл" });
    await user.type(screen.getByRole("textbox", { name: "Утас" }), "11111111");
    await user.type(screen.getByRole("textbox", { name: "Таны бичих зүйл" }), "Туршилт");
    await user.click(screen.getByRole("button", { name: "Илгээх" }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith("/feedback", { body: expect.objectContaining({ topicId: "profile" }) }),
    );
  } finally {
    get.mockRestore();
    post.mockRestore();
  }
});
