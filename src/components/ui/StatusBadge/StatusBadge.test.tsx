import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  APPLICATION_STATUSES,
  JOB_STATUSES,
  OFFER_STATUSES,
  StatusBadge,
  getStatusBadge,
  jobDisplayStatus,
  type ApplicationStatus,
  type JobStatus,
  type OfferStatus,
} from ".";

/** content.md «Өргөдлийн төлөв»: түлхүүр, ажил олгогч, горилогч, класс. */
const applicationTable: Array<[ApplicationStatus, string, string, string | null]> = [
  ["new", "Шинэ", "Илгээсэн", "hr-tag--new"],
  ["seen", "Үзсэн", "Үзсэн", null],
  ["interview", "Ярилцлага", "Ярилцлагад урьсан", "hr-tag--warn"],
  ["selected", "Сонгосон", "Сонгогдсон", "hr-tag--ok"],
  ["rejected", "Татгалзсан", "Сонгогдоогүй", "hr-tag--bad"],
  ["withdrawn", "Горилогч буцаасан", "Буцаасан", "hr-tag--outline"],
];

const jobTable: Array<[JobStatus, string, string | null]> = [
  ["draft", "Ноорог", null],
  ["open", "Нийтлэгдсэн", "hr-tag--ok"],
  ["pending", "Хянагдаж байна", "hr-tag--warn"],
  ["paused", "Түр зогссон", null],
  ["closed", "Хаагдсан", "hr-tag--outline"],
  ["rejected", "Буцаагдсан", "hr-tag--bad"],
  ["expired", "Хугацаа дууссан", "hr-tag--outline"],
];

const offerTable: Array<[OfferStatus, string, string]> = [
  ["new", "Шинэ санал", "hr-tag--new"],
  ["accepted", "Хүлээн авсан", "hr-tag--ok"],
  ["declined", "Татгалзсан", "hr-tag--outline"],
  ["expired", "Хугацаа дууссан", "hr-tag--outline"],
];

function expectTag(el: HTMLElement, toneClass: string | null) {
  expect(el).toHaveClass("hr-tag", "hr-status");
  const toneClasses = [...el.classList].filter((c) => c.startsWith("hr-tag--"));
  expect(toneClasses).toEqual(toneClass ? [toneClass] : []);
}

describe("StatusBadge: өргөдөл (хоёр талын зураглал)", () => {
  it("хүснэгт бүрэн: 6 түлхүүр", () => {
    expect(Object.keys(APPLICATION_STATUSES).sort()).toEqual(applicationTable.map(([k]) => k).sort());
  });

  it.each(applicationTable)("%s → ажил олгогч «%s», горилогч «%s»", (status, employer, seeker, toneClass) => {
    const { container } = render(
      <>
        <StatusBadge status={status} side="employer" />
        <StatusBadge status={status} side="seeker" />
      </>,
    );
    const [emp, seek] = Array.from(container.querySelectorAll<HTMLElement>(".hr-status"));
    expect(emp).toHaveTextContent(employer);
    expect(seek).toHaveTextContent(seeker);
    // Нэг төлөв хоёр талд ижил өнгөтэй.
    expectTag(emp, toneClass);
    expectTag(seek, toneClass);
  });

  it("горилогчид «Татгалзсан» гэж хэзээ ч бичихгүй", () => {
    for (const status of Object.keys(APPLICATION_STATUSES) as ApplicationStatus[]) {
      expect(getStatusBadge({ status, side: "seeker" }).label).not.toBe("Татгалзсан");
    }
  });

  it("явцын мөрийн алхам", () => {
    expect(APPLICATION_STATUSES.interview.progress).toBe("Ярилцлага");
    expect(APPLICATION_STATUSES.rejected.progress).toBe("Сонгогдоогүй");
    expect(APPLICATION_STATUSES.withdrawn.progress).toBeNull();
  });

  it("kind=application-ийг тодорхой бичиж болно", () => {
    render(<StatusBadge kind="application" status="rejected" side="seeker" />);
    expectTag(screen.getByText("Сонгогдоогүй"), "hr-tag--bad");
  });
});

describe("StatusBadge: зар", () => {
  it("хүснэгт бүрэн", () => {
    expect(Object.keys(JOB_STATUSES).sort()).toEqual(jobTable.map(([k]) => k).sort());
  });

  it.each(jobTable)("%s → «%s»", (status, label, toneClass) => {
    render(<StatusBadge kind="job" status={status} />);
    expectTag(screen.getByText(label), toneClass);
  });
});

describe("jobDisplayStatus", () => {
  it("closed + expired → «Хугацаа дууссан», бусад нь хэвээр", () => {
    expect(jobDisplayStatus({ status: "closed", closeReason: "expired" })).toBe("expired");
    expect(jobDisplayStatus({ status: "closed", closeReason: "hired" })).toBe("closed");
    expect(jobDisplayStatus({ status: "open", closeReason: null })).toBe("open");
  });
});

describe("StatusBadge: санал", () => {
  it("хүснэгт бүрэн", () => {
    expect(Object.keys(OFFER_STATUSES).sort()).toEqual(offerTable.map(([k]) => k).sort());
  });

  it.each(offerTable)("%s → «%s»", (status, label, toneClass) => {
    render(<StatusBadge kind="offer" status={status} />);
    expectTag(screen.getByText(label), toneClass);
  });
});

describe("getStatusBadge", () => {
  it("өнгө ба текстийг буцаана", () => {
    expect(getStatusBadge({ status: "interview", side: "seeker" })).toEqual({ tone: "warn", label: "Ярилцлагад урьсан" });
    expect(getStatusBadge({ kind: "job", status: "pending" })).toEqual({ tone: "warn", label: "Хянагдаж байна" });
    expect(getStatusBadge({ kind: "offer", status: "accepted" })).toEqual({ tone: "ok", label: "Хүлээн авсан" });
  });

  it("товч биш, текст нь харагдана", () => {
    render(<StatusBadge status="new" side="employer" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("Шинэ")).toBeVisible();
  });
});
