import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { EmployerRegistrationForm } from "./EmployerRegistrationForm";
import { AuthContext } from "@/components/auth/context";
import { SpecialRequestForm } from "./SpecialRequestForm";

const api = vi.hoisted(() => ({ register: vi.fn(), special: vi.fn() }));

vi.mock("@/lib/api/queries/employer", async () => {
  const { useMutation } = await import("@tanstack/react-query");
  return {
    useRegisterEmployer: () => useMutation({ mutationFn: api.register }),
    useCreateSpecialRequest: () => useMutation({ mutationFn: api.special }),
  };
});

function wrap(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const industries = [{ id: "import", label: "Импорт, түгээлт" }];
const options = {
  professions: [{ id: "sales-rep", label: "Худалдааны төлөөлөгч" }],
  industries,
  contactTimes: [{ id: "morning", label: "09:00–12:00" }],
};

beforeEach(() => {
  api.register.mockReset();
  api.special.mockReset();
});

describe("EmployerRegistrationForm", () => {
  it("хоосон илгээхэд алдаа талбар бүрийн доор, эхний талбар руу focus", async () => {
    const user = userEvent.setup();
    wrap(<EmployerRegistrationForm industries={industries} />);
    await user.click(screen.getByRole("button", { name: "Бүртгүүлэх" }));
    const name = screen.getByRole("textbox", { name: /Байгууллагын нэр/ });
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("Байгууллагын нэрээ бичнэ үү.");
    expect(name).toHaveFocus();
    expect(screen.getByText("Регистрийн дугаар 7 оронтой байна.")).toBeInTheDocument();
    expect(screen.getByText("Нөхцөлийг зөвшөөрнө үү.")).toBeInTheDocument();
    expect(api.register).not.toHaveBeenCalled();
  });

  async function fillValid(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByRole("textbox", { name: /Байгууллагын нэр/ }), "Тест ХХК");
    await user.type(screen.getByRole("textbox", { name: /Регистрийн дугаар/ }), "1234567");
    await user.selectOptions(screen.getByRole("combobox", { name: /Үйл ажиллагааны чиглэл/ }), "import");
    await user.type(screen.getByRole("textbox", { name: /Холбогдох хүний нэр/ }), "Тест");
    await user.type(screen.getByRole("textbox", { name: /Албан тушаал/ }), "Менежер");
    await user.type(screen.getByRole("textbox", { name: /Утас/ }), "99112233");
    await user.type(screen.getByRole("textbox", { name: /Имэйл/ }), "hr@example.mn");
    await user.click(screen.getByRole("checkbox", { name: /уншиж, зөвшөөрч байна/ }));
  }

  it("409 бол регистрийн талбарын доор серверийн алдаа", async () => {
    const user = userEvent.setup();
    api.register.mockRejectedValue(
      new ApiError(409, { code: "CONFLICT", message: "Энэ регистрийн дугаартай байгууллага бүртгэлтэй байна." }),
    );
    wrap(<EmployerRegistrationForm industries={industries} />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: "Бүртгүүлэх" }));
    const reg = await screen.findByRole("textbox", { name: /Регистрийн дугаар/, description: /бүртгэлтэй байна/ });
    expect(reg).toHaveFocus();
    expect(api.register.mock.calls[0]![0]).toMatchObject({
      registerNumber: "1234567",
      industryId: "import",
      contractAccepted: true,
    });
  });

  it("амжилттай бол «Бүртгэлийг хүлээн авлаа»", async () => {
    const user = userEvent.setup();
    api.register.mockResolvedValue({});
    wrap(<EmployerRegistrationForm industries={industries} />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: "Бүртгүүлэх" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Бүртгэлийг хүлээн авлаа");
    expect(screen.queryByRole("button", { name: "Бүртгүүлэх" })).not.toBeInTheDocument();
  });
});

describe("SpecialRequestForm", () => {
  async function fillSeeker(user: ReturnType<typeof userEvent.setup>) {
    await user.selectOptions(screen.getByRole("combobox", { name: /Хайж буй ажил/ }), "sales-rep");
    await user.selectOptions(screen.getByRole("combobox", { name: /салбарын бүлэг/ }), "import");
    await user.type(screen.getByRole("textbox", { name: /Одоо ажиллаж буй байгууллага/ }), "Одоогийн");
  }

  it("зочин нэвтэрсний дараа хүсэлтээ үргэлжлүүлнэ", async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockResolvedValue({ role: "seeker" });
    api.special.mockResolvedValue({ code: "demo" });
    wrap(
      <AuthContext.Provider value={{ login, user: null, logout: vi.fn(), active: false }}>
        <SpecialRequestForm options={options} />
      </AuthContext.Provider>,
    );
    await fillSeeker(user);
    await user.click(screen.getByRole("button", { name: "Хүсэлт илгээх" }));
    expect(login).toHaveBeenCalledWith("seeker");
    expect(api.special).toHaveBeenCalledTimes(1);
  });

  it("ажил олгогч: байгууллагын талбаргүй, body-д null", async () => {
    const user = userEvent.setup();
    api.special.mockResolvedValue({ code: "ТҮ-[КОД]" });
    wrap(<SpecialRequestForm options={options} />);
    await user.click(screen.getByRole("radio", { name: "Ажил олгогч" }));
    expect(screen.queryByRole("textbox", { name: /Одоо ажиллаж буй байгууллага/ })).not.toBeInTheDocument();
    await user.selectOptions(screen.getByRole("combobox", { name: /Хайж буй ажилтан/ }), "sales-rep");
    await user.selectOptions(screen.getByRole("combobox", { name: /Байгууллагын салбарын бүлэг/ }), "import");
    await user.click(screen.getByRole("button", { name: "Хүсэлт илгээх" }));
    expect(await screen.findByRole("status")).toHaveTextContent("ТҮ-[КОД]");
    expect(api.special.mock.calls[0]![0]).toEqual({
      requesterType: "employer",
      professionId: "sales-rep",
      industryGroupId: "import",
      currentEmployer: null,
      previousEmployers: [],
      preferredContactTimeId: null,
    });
    expect(screen.getByRole("link", { name: "Самбар руу очих" })).toHaveAttribute("href", "/employer");
  });

  it("илгээсний дараа «Шинэ хүсэлт» хоосон маягт руу буцаана", async () => {
    const user = userEvent.setup();
    api.special.mockResolvedValue({ code: "ТҮ-[КОД]" });
    wrap(<SpecialRequestForm options={options} />);
    await fillSeeker(user);
    await user.click(screen.getByRole("button", { name: "Хүсэлт илгээх" }));
    await user.click(await screen.findByRole("button", { name: "Шинэ хүсэлт" }));
    expect(screen.getByRole("combobox", { name: /Хайж буй ажил/ })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: /Одоо ажиллаж буй байгууллага/ })).toHaveValue("");
  });
});
