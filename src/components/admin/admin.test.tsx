import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { api } from "@/lib/api/client";
import { AdminJobs } from "./Jobs";
import { AdminMessages } from "./Messages";
import { AdminOrgs } from "./Orgs";
import { AdminReports } from "./Reports";
import { AdminSpecial } from "./Special";
import { AdminSearch } from "./AdminSearch";

const since = "2026-12-16T09:12:00+08:00";
const row = { id: "q1", targetId: "t1", title: "Промоутер", subtitle: "Регистр [РЕГИСТР]", orgName: "[БАЙГУУЛЛАГЫН НЭР]", status: "pending", waitingSince: since, overdue: true, decided: null, count: null };
const queue = {
  page: 1,
  pageSize: 8,
  total: 1,
  totalPages: 1,
  items: [{ ...row, type: "job_review", org: { contactName: "[ОВОГ НЭР]", phone: "[УТАС]", industry: { id: "food", label: "Хүнс" }, pendingJobsCount: 1 } }],
  statusCounts: [{ id: "pending", label: "Хүлээгдэж буй", count: 1 }],
};
const org = {
  id: "t1",
  name: "[БАЙГУУЛЛАГЫН НЭР]",
  logoUrl: null,
  registerNumber: "[РЕГИСТР]",
  industry: { id: "food", label: "Хүнс" },
  contactName: "[ОВОГ НЭР]",
  contactPosition: "Менежер",
  phone: "[УТАС]",
  email: "[ИМЭЙЛ]",
  verificationStatus: "pending",
  rejectReason: null,
  createdAt: since,
  contract: { contractCode: "АОХЗГ-1.0", acceptedAt: since },
  checklist: { registryMatch: true, phoneConfirmed: true, hiringNeedConfirmed: false },
  note: null,
  pendingJobsCount: 1,
  decided: null,
};
const job = {
  job: {
    id: "t1",
    slug: "promouter-t1",
    orderCode: "ЗХ-[КОД]",
    title: "Промоутер",
    status: "pending",
    company: { id: "c1", slug: "c", name: "[БАЙГУУЛЛАГЫН НЭР]", logoUrl: null, supporterSince: null, openJobsCount: 1 },
    salary: { type: "range", min: 1, max: 2, period: "month" },
    location: { id: "d", label: "Баянзүрх дүүрэг" },
    workDays: { id: "5", label: "5 өдөр" },
    workMode: { id: "field", label: "Гадуур" },
    schedule: { id: "full", label: "Бүтэн цагийн" },
    level: { id: "staff", label: "Гүйцэтгэх ажилтан" },
    requirements: ["21–40 насны"],
    duties: ["Танилцуулах"],
    allowances: [],
    benefits: [],
    tags: [],
    postedAt: null,
    headcount: 2,
  },
  org: { id: "c1", name: "[БАЙГУУЛЛАГЫН НЭР]", verificationStatus: "verified" },
  submittedAt: since,
  checklist: { salaryRealistic: false, noPaymentDemand: false, noDiscrimination: false, noDirectContact: false },
  flags: [{ code: "age", title: "Анхаарах: насны хязгаар", message: "«21–40 насны» гэсэн шаардлага байна." }],
  decided: null,
};
const thread = (id: string, text: string) => ({
  id,
  counterpart: { type: "seeker", name: "[ОВОГ НЭР]", orgId: null, registerNumber: null, activeJobsCount: null },
  subject: text,
  status: "unanswered",
  lastMessageAt: since,
  lastMessagePreview: text,
  messages: [{ id: `${id}-1`, text, sender: "seeker", authorName: "[ОВОГ НЭР]", createdAt: since }],
  decided: null,
});
const inbox = { page: 1, pageSize: 20, total: 2, totalPages: 1, counts: { unanswered: 2, all: 2 }, items: [thread("m1", "Код ирэхгүй байна"), thread("m2", "Анкетаа хэрхэн сунгах вэ?")] };
const answer = (data: unknown) => ({ data, response: new Response() }) as never;

const serve = (detail: unknown) => vi.spyOn(api, "GET").mockImplementation((async (path: string) => answer(path === "/admin/queue" ? queue : path === "/admin/messages" ? inbox : detail)) as never);

function setup(ui: React.ReactNode, detail: unknown) {
  serve(detail);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(
    <NuqsTestingAdapter>
      <QueryClientProvider client={client}>
        <ToastProvider>{ui}</ToastProvider>
      </QueryClientProvider>
    </NuqsTestingAdapter>,
  );
}

it("шалгах жагсаалт дутуу бол байгууллагыг баталгаажуулахгүй", async () => {
  setup(<AdminOrgs />, org);
  const patch = vi.spyOn(api, "PATCH").mockImplementation((async (_path: string, { body }: { body: object }) => answer({ ...org, ...body })) as never);
  await userEvent.click(await screen.findByRole("button", { name: "Баталгаажуулах" }));
  expect(screen.getByText("Шалгах жагсаалтыг бүрэн тэмдэглэнэ үү.")).toBeInTheDocument();
  const missing = screen.getByRole("checkbox", { name: /бодит хэрэгцээ/ });
  expect(missing).toHaveFocus();
  expect(patch).not.toHaveBeenCalled();

  await userEvent.click(missing);
  await waitFor(() => expect(patch).toHaveBeenCalledTimes(1));
  await userEvent.click(screen.getByRole("button", { name: "Баталгаажуулах" }));
  await userEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Баталгаажуулах" }));
  await waitFor(() => expect(patch).toHaveBeenCalledTimes(2));
  expect(patch.mock.calls[1][1]).toMatchObject({ body: { status: "verified", checklist: { hiringNeedConfirmed: true } } });
});

it("шалтгаангүйгээр зар буцаахгүй", async () => {
  setup(<AdminJobs />, job);
  const returned = { ...job, job: { ...job.job, status: "rejected", rejectReason: "Насны хязгаар" }, decided: { by: "[ОВОГ НЭР]", at: since } };
  const patch = vi.spyOn(api, "PATCH").mockImplementation((async () => {
    serve(returned);
    return answer(returned);
  }) as never);
  expect(await screen.findByText("Анхаарах: насны хязгаар")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Засуулахаар буцаах" }));
  const dialog = within(await screen.findByRole("alertdialog"));
  await userEvent.click(dialog.getByRole("button", { name: "Буцаах" }));
  expect(dialog.getByText("Буцаах шалтгаанаа бичнэ үү.")).toBeInTheDocument();
  expect(patch).not.toHaveBeenCalled();

  await userEvent.type(dialog.getByRole("textbox"), "Насны хязгаар");
  await userEvent.click(dialog.getByRole("button", { name: "Буцаах" }));
  expect(await screen.findByText("Шалтгаан: Насны хязгаар")).toBeInTheDocument();
  expect(patch.mock.calls[0][1]).toMatchObject({ body: { status: "rejected", rejectReason: "Насны хязгаар", resubmittable: true } });
  expect(screen.queryByRole("button", { name: "Нийтлэх" })).not.toBeInTheDocument();
});

it("хайлтын үг URL-д биш, хүсэлтийн биед явна", async () => {
  setup(<AdminSearch />, null);
  const post = vi.spyOn(api, "POST").mockResolvedValue(answer({ items: queue.items, total: 1 }));
  await userEvent.type(screen.getByRole("searchbox", { name: "Хайх" }), "99112233{Enter}");
  expect(await screen.findByRole("link", { name: /Промоутер/ })).toHaveAttribute("href", "/admin/jobs?id=t1");
  expect(post).toHaveBeenCalledWith("/admin/search", { body: { q: "99112233" } });
  expect(window.location.href).not.toContain("99112233");
});

it("мэдээллийг шийдэхэд сонголт заавал, хариуг шийдвэрт нь тааруулж санал болгоно", async () => {
  const report = {
    id: "t1",
    job: { id: "j1", title: "Промоутер", status: "open", orgId: "c1", orgName: "[БАЙГУУЛЛАГЫН НЭР]", orgPhone: "[УТАС]" },
    primaryReason: "payment_demand",
    reportCount: 1,
    status: "new",
    lastReportedAt: since,
    waitingSince: since,
    reports: [{ id: "r1", reason: "payment_demand", details: null, createdAt: since, reporterRole: "seeker" }],
    decision: null,
    replyToReporters: null,
    decided: null,
  };
  setup(<AdminReports />, report);
  const patch = vi.spyOn(api, "PATCH").mockImplementation((async () => answer(report)) as never);
  await userEvent.click(await screen.findByRole("button", { name: "Шийдвэр хадгалах" }));
  expect(screen.getByText("Шийдвэрээ сонгоно уу.")).toBeInTheDocument();
  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

  const reply = screen.getByRole("textbox", { name: "Мэдээлсэн хүмүүст очих хариу" });
  await userEvent.click(screen.getByRole("radio", { name: "Ажил олгогчид сануулга өгөх" }));
  expect(reply).toHaveValue("Таны мэдээллийн дагуу ажил олгогчид сануулга өглөө. Анхааралтай байсанд баярлалаа.");
  await userEvent.clear(reply);
  await userEvent.type(reply, "Баярлалаа.");
  await userEvent.click(screen.getByRole("radio", { name: /Үндэслэлгүй/ }));
  expect(reply).toHaveValue("Баярлалаа.");
  await userEvent.click(screen.getByRole("button", { name: "Шийдвэр хадгалах" }));
  await userEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Хадгалах" }));
  await waitFor(() => expect(patch.mock.calls[0][1]).toMatchObject({ body: { decision: "dismiss", replyToReporters: "Баярлалаа." } }));
});

it("бэлэн хариу талбарт орж, илгээж чадаагүй бол текст үлдэнэ", async () => {
  setup(<AdminMessages />, inbox.items[0]);
  const post = vi.spyOn(api, "POST").mockResolvedValue({ error: { code: "INTERNAL", message: "Систем түр саатлаа." }, response: new Response(null, { status: 500 }) } as never);
  await userEvent.click(await screen.findByRole("button", { name: "Бэлэн хариу" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Баярлалаа" }));
  const field = screen.getByRole("textbox", { name: "Хариу" });
  await waitFor(() => expect(field).toHaveValue("Баярлалаа. Өөр асуулт байвал энд бичээрэй."));
  await userEvent.click(screen.getByRole("button", { name: "Илгээх" }));
  await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
  expect(field).toHaveValue("Баярлалаа. Өөр асуулт байвал энд бичээрэй.");
  expect(field).toHaveAccessibleDescription(/.+/);
});

it("тусгай хүсэлт: сонгох хүртэл хувийн мэдээлэл ачаалахгүй", async () => {
  setup(<AdminSpecial />, null);
  expect(await screen.findByRole("heading", { level: 1, name: "Хөдөлмөр зуучлалын тусгай үйлчилгээ" })).toBeInTheDocument();
  expect(vi.mocked(api.GET).mock.calls.map((call: unknown[]) => call[0])).not.toContain("/admin/special-requests/{id}");
});
