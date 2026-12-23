import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/ui/Toast";
import { api } from "@/lib/api/client";
import type { CandidateDetail, EmployerApplicationPage } from "@/lib/api/schema";
import { Applications } from "./Applications";
import { CandidateCv, CandidateFacts, CandidateHead } from "./CandidateProfile";

const candidate: CandidateDetail = {
  id: "c1",
  profileType: "full",
  desiredOccupations: ["Мерчиндайзер"],
  experience: { id: "1-3", label: "1–3 жил" },
  location: { id: "bayangol", label: "Баянгол дүүрэг" },
  startTiming: null,
  highlights: [],
  matchScore: 70,
  contactVisible: true,
  name: "[ОВОГ НЭР]",
  phone: "[УТАС]",
  lastPosition: null,
  salesChannels: [],
  products: [],
  salaryExpectation: null,
  education: { level: null, major: null },
  driverLicense: null,
  cv: { id: "cv", fileName: "[ФАЙЛЫН НЭР].pdf", format: "pdf", sizeBytes: 253952, uploadedAt: "2026-12-10T14:30:00+08:00", url: null },
  offer: null,
};
const page = {
  page: 1,
  pageSize: 8,
  total: 1,
  totalPages: 1,
  jobs: [{ id: "j1", title: "Мерчиндайзер", count: 1 }],
  counts: { all: 1, new: 0, seen: 1, interview: 0, selected: 0, rejected: 0, withdrawn: 0 },
  items: [
    { id: "a1", status: "seen", job: { id: "j1", title: "Мерчиндайзер" }, candidate, matchScore: 70, isNew: false, createdAt: "2026-12-17T09:00:00+08:00", interview: null, employerNote: null, message: null },
  ],
} as unknown as EmployerApplicationPage;

type Patch = ReturnType<typeof api.PATCH>;
const failed = () => ({ error: { title: "x", status: 500, code: "server_error" }, response: new Response(null, { status: 500 }) }) as unknown as Awaited<Patch>;

function setup(ui: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <NuqsTestingAdapter>
      <QueryClientProvider client={client}>
        <ToastProvider>{ui}</ToastProvider>
      </QueryClientProvider>
    </NuqsTestingAdapter>,
  );
}
beforeEach(() => {
  vi.spyOn(api, "GET").mockImplementation((async () => ({ data: page, response: new Response() })) as unknown as typeof api.GET);
});
afterEach(() => {
  vi.restoreAllMocks();
});
async function openDialog() {
  const user = userEvent.setup();
  setup(<Applications />);
  await user.click(await screen.findByRole("button", { name: /^Анкет үзэх/ }));
  return { user, dialog: await screen.findByRole("dialog", { name: "Горилогчийн анкет" }) };
}

it("шат шууд солигдож, алдаа гарвал буцна", async () => {
  const request = Promise.withResolvers<Awaited<Patch>>();
  const patch = vi.spyOn(api, "PATCH").mockReturnValue(request.promise as Patch);
  const { user, dialog } = await openDialog();
  expect(patch).not.toHaveBeenCalled();
  await user.click(within(dialog).getByRole("radio", { name: "Сонгосон" }));
  await waitFor(() => expect(within(dialog).getByRole("radio", { name: "Сонгосон" })).toBeChecked());
  await act(async () => request.resolve(failed()));
  await waitFor(() => expect(within(dialog).getByRole("radio", { name: "Үзсэн" })).toBeChecked());
  expect(within(dialog).getByRole("alert")).toBeVisible();
});

it("сум товч шат илгээхгүй, татгалзахыг баталгаажуулна", async () => {
  const patch = vi.spyOn(api, "PATCH").mockResolvedValue(failed());
  const { user, dialog } = await openDialog();
  within(dialog).getByRole("radio", { name: "Үзсэн" }).focus();
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(within(dialog).getByRole("radio", { name: "Сонгосон" })).toHaveFocus();
  await user.click(within(dialog).getByRole("radio", { name: "Татгалзсан" }));
  expect(await screen.findByRole("alertdialog", { name: "Өргөдлөөс татгалзах уу?" })).toBeVisible();
  expect(patch).not.toHaveBeenCalled();
});

it("тэмдэглэл хадгалагдаагүй бол цонх хаагдахгүй, текст үлдэнэ", async () => {
  const patch = vi.spyOn(api, "PATCH").mockResolvedValue(failed());
  const { user, dialog } = await openDialog();
  const note = within(dialog).getByRole("textbox", { name: /Дотоод тэмдэглэл/ });
  await user.type(note, "Туршлагатай");
  await user.click(within(dialog).getByRole("button", { name: "Хаах" }));
  await waitFor(() => expect(patch).toHaveBeenCalledWith("/employer/applications/{id}", { params: { path: { id: "a1" } }, body: { employerNote: "Туршлагатай" } }));
  await waitFor(() => expect(note).toHaveAccessibleDescription(/\S/));
  expect(dialog).toBeInTheDocument();
  expect(note).toHaveValue("Туршлагатай");
});

it("contactVisible false бол нэр, утас, CV DOM-д гарахгүй", () => {
  const hidden = { ...candidate, contactVisible: false };
  const { container } = setup(
    <>
      <CandidateHead candidate={hidden} subtitle="1–3 жил" score={70} />
      <CandidateFacts candidate={hidden} />
      <CandidateCv candidate={hidden} />
    </>,
  );
  expect(container.innerHTML).not.toMatch(/ОВОГ|УТАС|tel:|CV/);
  expect(screen.getByText("Мерчиндайзер")).toBeVisible();
});
