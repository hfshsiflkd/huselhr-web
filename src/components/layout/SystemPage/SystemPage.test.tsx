import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchX } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { EmptyState } from "@/components/ui/EmptyState";
import { SystemError } from "./SystemError";
import { SystemPage } from "./index";

describe("SystemPage", () => {
  it("карт дотор төлөв ба алдааны кодыг харуулна (Sys-404)", () => {
    const { container } = render(
      <SystemPage code={404}>
        <EmptyState icon={SearchX} headingLevel={1} title="Хуудас олдсонгүй" />
      </SystemPage>,
    );
    expect(container.querySelector("section.hr-card")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Хуудас олдсонгүй" })).toHaveClass("hr-empty__title");
    expect(screen.getByText("Алдааны код: 404")).toHaveClass("caption");
  });

  it("Sys-500: role=alert, h1, «Дахин оролдох» retry-г дуудна", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    render(
      <SystemPage code={500}>
        <SystemError retry={retry} />
      </SystemPage>,
    );
    expect(screen.getByRole("alert")).toHaveClass("hr-empty--error");
    expect(screen.getByRole("heading", { level: 1, name: "Систем түр саатлаа" })).toBeInTheDocument();
    expect(screen.getByText(/\[УТАС\] дугаарт/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Дахин оролдох" }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByText("Алдааны код: 500")).toBeInTheDocument();
  });
});
