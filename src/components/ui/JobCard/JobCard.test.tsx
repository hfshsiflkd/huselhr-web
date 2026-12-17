import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";
import { JobCard, JobList, JobSaveButton, type JobCardProps } from ".";

const base: JobCardProps = {
  title: "Худалдааны төлөөлөгч /жижиглэн/",
  href: "/jobs/1-x",
  company: { name: "[БАЙГУУЛЛАГЫН НЭР]", supporterSince: 2025, openJobs: 3 },
  salary: { min: 2500000, max: 3500000, negotiable: false, period: "month" },
  dateLabel: "Өнөөдөр",
  meta: ["Баянзүрх дүүрэг", "7 хоног 5 өдөр", "Гадуур", "Бүтэн цагийн"],
  tags: ["Гүйцэтгэх ажилтан", "Жижиглэн буюу дүүрэг"],
};

function renderCard(props: Partial<JobCardProps> = {}) {
  const utils = render(
    <JobList>
      <JobCard {...base} {...props} />
    </JobList>,
  );
  const article = utils.container.querySelector("article") as HTMLElement;
  return { ...utils, article };
}

describe("JobCard", () => {
  it("бүтэц: hr-joblist > article.hr-job, лого aria-hidden, h3 > холбоос", () => {
    const { container, article } = renderCard({ urgent: true, isNew: true });
    expect(container.firstElementChild).toHaveClass("hr-card", "hr-joblist");
    expect(article.className).toBe("hr-job");

    const logo = article.querySelector(".hr-logo");
    expect(logo?.className).toBe("hr-logo");
    expect(logo).toHaveAttribute("aria-hidden", "true");
    expect(logo).toHaveTextContent("БН");

    const heading = screen.getByRole("heading", { level: 3 });
    expect(heading).toHaveClass("hr-job__title");
    const link = within(heading).getByRole("link", { name: base.title });
    expect(link).toHaveAttribute("href", "/jobs/1-x");

    const flags = heading.querySelector(".hr-job__flags") as HTMLElement;
    expect(within(flags).getByText("Яаралтай")).toHaveClass("hr-tag", "hr-tag--sm", "hr-tag--urgent");
    expect(within(flags).getByText("Шинэ")).toHaveClass("hr-tag", "hr-tag--sm", "hr-tag--new");
  });

  it("байгууллага, дэмжигч, нээлттэй зар, цалин, огноо, мета, таг", () => {
    const { article } = renderCard();
    const co = article.querySelector(".hr-job__co") as HTMLElement;
    expect(within(co).getByText("[БАЙГУУЛЛАГЫН НЭР]")).toBeInTheDocument();
    expect(within(co).getByText("Дэмжигч · 2025 оноос")).toHaveClass("hr-tag--supporter");
    expect(within(co).getByText("3 нээлттэй зар")).toHaveClass("hr-muted");

    const pay = article.querySelector(".hr-job__pay") as HTMLElement;
    expect(within(pay).getByText("2,500,000 – 3,500,000₮")).toHaveClass("hr-salary__amount");
    expect(within(pay).getByText("/ сар")).toBeInTheDocument();
    expect(within(pay).getByText("Өнөөдөр")).toHaveClass("hr-job__date");

    expect(article.querySelector(".hr-job__meta")).toHaveTextContent(
      "Баянзүрх дүүрэг · 7 хоног 5 өдөр · Гадуур · Бүтэн цагийн",
    );
    const tags = article.querySelector(".hr-job__tags") as HTMLElement;
    expect(within(tags).getAllByText(/./).map((t) => t.textContent)).toEqual(base.tags);
  });

  it("дэмжигч биш, нээлттэй зар байхгүй бол харуулахгүй; хоосон flags хадгалагдана", () => {
    const { article } = renderCard({ company: { name: "[БАЙГУУЛЛАГЫН НЭР]" } });
    expect(article.querySelector(".hr-tag--supporter")).toBeNull();
    expect(article.querySelector(".hr-muted")).toBeNull();
    expect(article.querySelector(".hr-job__flags")).toBeEmptyDOMElement();
  });

  it("цалингүй зар «Цалин тохиролцоно», «0 – 0₮» биш", () => {
    const { article } = renderCard({ salary: { min: 0, max: 0, negotiable: false, period: "month" } });
    expect(article).toHaveTextContent("Цалин тохиролцоно");
    expect(article).not.toHaveTextContent("0 – 0₮");
  });

  it("үзсэн: is-viewed + «Үзсэн · » текст гарчгийн өмнө", () => {
    const { article } = renderCard({ viewed: true });
    expect(article).toHaveClass("hr-job", "is-viewed");
    const seen = article.querySelector(".hr-job__seen");
    expect(seen?.textContent).toBe("Үзсэн · ");
    expect(seen?.nextElementSibling?.tagName).toBe("A");
  });

  it("нээлттэй: applyAction слот (жагсаалтад sec товч)", () => {
    renderCard({ applyAction: <Button variant="sec">Анкет илгээх</Button> });
    const btn = screen.getByRole("button", { name: "Анкет илгээх" });
    expect(btn).toHaveClass("hr-btn", "hr-btn--sec");
    expect(btn.parentElement).toHaveClass("hr-job__foot");
  });

  it("нээлттэй: applyHref → «Анкет илгээх» холбоос", () => {
    renderCard({ applyHref: "/jobs/1-x#apply" });
    const link = screen.getByRole("link", { name: "Анкет илгээх" });
    expect(link).toHaveClass("hr-btn", "hr-btn--sec");
    expect(link).toHaveAttribute("href", "/jobs/1-x#apply");
  });

  it("илгээсэн: hr-btn--done «Илгээсэн», товч биш", () => {
    const { article } = renderCard({ state: "applied", applyHref: "/x" });
    const done = within(article).getByText("Илгээсэн");
    expect(done).toHaveClass("hr-btn", "hr-btn--done");
    expect(done.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(within(article).queryByRole("link", { name: "Анкет илгээх" })).toBeNull();
  });

  it("хаагдсан: is-closed, «Хаагдсан» таг (Яаралтай/Шинэ-гүй), «Зар хаагдсан» aria-disabled", () => {
    const { article } = renderCard({ state: "closed", urgent: true, isNew: true, applyHref: "/x" });
    expect(article).toHaveClass("hr-job", "is-closed");
    const flags = article.querySelector(".hr-job__flags") as HTMLElement;
    expect(flags.children).toHaveLength(1);
    const closedTag = within(flags).getByText("Хаагдсан");
    expect(closedTag.className).toBe("hr-tag hr-tag--sm");
    const action = within(article).getByText("Зар хаагдсан");
    expect(action).toHaveClass("hr-btn", "hr-btn--sec");
    expect(action).toHaveAttribute("aria-disabled", "true");
    expect(within(article).queryByRole("link", { name: "Анкет илгээх" })).toBeNull();
  });

  it("хадгалах слот: JobSaveButton гарчгийн мөрөнд", async () => {
    const onClick = vi.fn();
    const { article } = renderCard({ save: <JobSaveButton saved={false} onClick={onClick} /> });
    const btn = within(article).getByRole("button", { name: "Зар хадгалах" });
    expect(btn.parentElement).toHaveClass("hr-job__top");
    expect(btn).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("JobSaveButton", () => {
  it("хадгалсан: aria-pressed=true, нэр хэвээр", () => {
    render(<JobSaveButton saved />);
    const btn = screen.getByRole("button", { name: "Зар хадгалах" });
    expect(btn).toHaveClass("hr-iconbtn");
    expect(btn).toHaveAttribute("aria-pressed", "true");
  });
});
