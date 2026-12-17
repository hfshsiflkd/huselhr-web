import { render, screen } from "@testing-library/react";
import { Clock, WifiOff } from "lucide-react";
import { describe, expect, it } from "vitest";
import { Banner, Notice } from ".";

describe("Notice", () => {
  it("анхдагч warn: hr-notice, гарчиг, дүрс aria-hidden, live region биш", () => {
    const { container } = render(
      <Notice title="Ажил горилогчоос төлбөр авахгүй">
        Ажилд орохын тулд танаас хэн ч сургалт, хувцас, бүртгэл зэрэг ямар ч нэрээр төлбөр шаардах ёсгүй.
      </Notice>,
    );
    const notice = container.firstElementChild!;
    expect(notice.className).toBe("hr-notice");
    expect(notice).not.toHaveAttribute("role");
    expect(screen.getByText("Ажил горилогчоос төлбөр авахгүй")).toHaveClass("hr-notice__title");
    const svg = notice.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("width", "16");
  });

  it("tone, icon, iconSize", () => {
    const { container } = render(
      <Notice tone="info" icon={Clock} iconSize={20} title="Зар хянагдаж байна">
        Зуучлалын ажилтан шалгасны дараа нийтлэгдэнэ.
      </Notice>,
    );
    const notice = container.firstElementChild!;
    expect(notice).toHaveClass("hr-notice", "hr-notice--info");
    expect(notice.querySelector("svg")).toHaveClass("lucide-clock");
    expect(notice.querySelector("svg")).toHaveAttribute("width", "20");
  });

  it("хэрэглэгчийн үйлдлийн дараах алдаа: role=alert", () => {
    render(
      <Notice tone="bad" role="alert" title="Анкет илгээгдсэнгүй">
        Сүлжээний алдаа гарлаа.
      </Notice>,
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveClass("hr-notice--bad");
    expect(alert).toHaveTextContent("Анкет илгээгдсэнгүйСүлжээний алдаа гарлаа.");
  });

  it("гарчиггүй байж болно", () => {
    const { container } = render(<Notice tone="ok">Захиалгыг хүлээн авлаа</Notice>);
    expect(container.querySelector(".hr-notice__title")).toBeNull();
  });
});

describe("Banner", () => {
  it("hr-banner, role=status, текст span дотор", () => {
    render(
      <Banner icon={WifiOff} role="status">
        Интернэт холболт тасарлаа. Холбогдмогц автоматаар үргэлжилнэ.
      </Banner>,
    );
    const banner = screen.getByRole("status");
    expect(banner).toHaveClass("hr-banner");
    expect(banner.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText(/Интернэт холболт тасарлаа/).tagName).toBe("SPAN");
  });
});
