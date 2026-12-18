import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CompanyLogo, companyInitials, getInitials } from ".";

describe("companyInitials", () => {
  it.each([
    ["[БАЙГУУЛЛАГЫН НЭР]", "БН"],
    ["ХҮСЭЛ HR", "ХH"],
    // Бодит нэр биш: тоон үгээр дүрмийг шалгана.
    ["Нэг Хоёр Гурав ХХК", "НХ"],
    ["Нэгдүгээр ХХК", "НЭ"],
    ["Нэг ХК", "НЭ"],
    ["Хоёр ТӨК", "ХО"],
    ["Гурав ББСБ", "ГУ"],
    ["Дөрөв НҮТББ", "ДӨ"],
    ["өндөр ххк", "ӨН"],
    ["«Үе шат» ХХК", "ҮШ"],
    ["Нэг-Хоёр гурав", "НГ"],
    ["  ", ""],
  ])("«%s» → «%s»", (name, expected) => {
    expect(companyInitials(name)).toBe(expected);
  });

  it("нэр тодорхойгүй орлуулагч бүр «БН»", () => {
    expect(companyInitials("[БАЙГУУЛЛАГЫН УРТ НЭР: ХОЁР МӨРӨӨС ХЭТЭРВЭЛ ГУРАВ ДАХЬ МӨР НЬ ЦЭГЭЭР ТАСАРНА]")).toBe("БН");
    expect(companyInitials(" [БАЙГУУЛЛАГЫН НЭР] ")).toBe("БН");
  });

  it("зөвхөн хуулийн хэлбэр бол түүнийг ашиглана", () => {
    expect(companyInitials("ХХК")).toBe("ХХ");
  });

  it("тодорхой (deterministic)", () => {
    expect(companyInitials("[БАЙГУУЛЛАГЫН НЭР]")).toBe(companyInitials("[БАЙГУУЛЛАГЫН НЭР]"));
  });
});

describe("getInitials", () => {
  it("хүний нэр, мэргэжил (хуулийн хэлбэр шүүхгүй)", () => {
    expect(getInitials("[ОВОГ НЭР]")).toBe("ОН");
    expect(getInitials("Худалдааны төлөөлөгч, Супервайзер")).toBe("ХТ");
    expect(getInitials("[ОВОГ]. [НЭР]")).toBe("ОН");
    expect(getInitials("Нягтлан")).toBe("НЯ");
  });
});

describe("CompanyLogo", () => {
  it("анхдагч 48, товчлол, role=img + «… лого»", () => {
    render(<CompanyLogo name="[БАЙГУУЛЛАГЫН НЭР]" />);
    const logo = screen.getByRole("img", { name: "[БАЙГУУЛЛАГЫН НЭР] лого" });
    expect(logo.className).toBe("hr-logo");
    expect(logo).toHaveTextContent("БН");
  });

  it("хэмжээ 40, 64", () => {
    render(
      <>
        <CompanyLogo name="[БАЙГУУЛЛАГЫН НЭР]" size={40} />
        <CompanyLogo name="ХҮСЭЛ HR" size={64} />
      </>,
    );
    expect(screen.getByRole("img", { name: "[БАЙГУУЛЛАГЫН НЭР] лого" })).toHaveClass("hr-logo", "hr-logo--40");
    expect(screen.getByRole("img", { name: "ХҮСЭЛ HR лого" })).toHaveClass("hr-logo", "hr-logo--64");
  });

  it("нэрийн дэргэд: aria-hidden, a11y модонд орохгүй", () => {
    const { container } = render(<CompanyLogo name="[БАЙГУУЛЛАГЫН НЭР]" size={40} decorative />);
    const logo = container.querySelector(".hr-logo");
    expect(logo).toHaveAttribute("aria-hidden", "true");
    expect(logo).not.toHaveAttribute("role");
    expect(logo).toHaveTextContent("БН");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("зураг: <img alt=«… лого»>", () => {
    const { container } = render(<CompanyLogo name="ХҮСЭЛ HR" src="/brand/logo.svg" size={64} />);
    const img = screen.getByRole("img", { name: "ХҮСЭЛ HR лого" });
    expect(img.tagName).toBe("IMG");
    expect(img).toHaveAttribute("src", "/brand/logo.svg");
    expect(img.parentElement).toHaveClass("hr-logo", "hr-logo--64");
    expect(container.querySelector(".hr-logo")).not.toHaveAttribute("aria-hidden");
  });

  it("зураг + decorative: alt хоосон, aria-hidden", () => {
    const { container } = render(<CompanyLogo name="ХҮСЭЛ HR" src="/brand/logo.svg" decorative />);
    expect(container.querySelector(".hr-logo")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("зураг ачаалагдахгүй бол товчлол руу буцна (role=img, ижил нэр)", () => {
    const { container } = render(<CompanyLogo name="Нэг Хоёр ХХК" src="/broken.png" size={40} />);
    fireEvent.error(container.querySelector("img") as HTMLImageElement);
    expect(container.querySelector("img")).not.toBeInTheDocument();
    const logo = screen.getByRole("img", { name: "Нэг Хоёр ХХК лого" });
    expect(logo).toHaveTextContent("НХ");
    expect(logo).toHaveClass("hr-logo", "hr-logo--40");
  });

  it("src null (логогүй байгууллага) → товчлол", () => {
    render(<CompanyLogo name="Нэг Хоёр ХХК" src={null} />);
    expect(screen.getByRole("img", { name: "Нэг Хоёр ХХК лого" })).toHaveTextContent("НХ");
  });
});
