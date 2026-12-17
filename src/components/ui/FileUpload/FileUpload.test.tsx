import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FileUpload } from ".";

function cvFile(name = "cv.pdf", type = "application/pdf") {
  return new File(["%PDF"], name, { type });
}

function root(container: HTMLElement) {
  return container.querySelector(".hr-file") as HTMLElement;
}

describe("FileUpload", () => {
  it("энгийн: «CV файл», хязгаар, далд input label.hr-btn дотор", () => {
    const { container } = render(<FileUpload optional />);
    expect(root(container)).toHaveClass("hr-file");
    expect(root(container).className).toBe("hr-file");
    expect(screen.getByText("PDF, DOC, DOCX · 5MB хүртэл")).toHaveClass("hr-file__meta");
    expect(screen.getByText("(заавал биш)")).toHaveClass("hr-opt");
    const input = screen.getByLabelText("Файл хавсаргах");
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("accept", ".pdf,.doc,.docx");
    expect(input).toHaveClass("hr-sr");
    expect(input.closest("label")).toHaveClass("hr-btn", "hr-btn--sec", "hr-btn--sm");
    expect(input).toHaveAccessibleDescription("CV файл (заавал биш) PDF, DOC, DOCX · 5MB хүртэл");
  });

  it("файл сонгоход onFileSelect", async () => {
    const onFileSelect = vi.fn();
    render(<FileUpload onFileSelect={onFileSelect} />);
    const file = cvFile();
    await userEvent.upload(screen.getByLabelText("Файл хавсаргах"), file);
    expect(onFileSelect).toHaveBeenCalledWith(file);
  });

  it("чирж оруулахад is-dragover, «Файлаа энд тавина уу», тавихад onFileSelect", () => {
    const onFileSelect = vi.fn();
    const { container } = render(<FileUpload onFileSelect={onFileSelect} />);
    const zone = root(container);
    const file = cvFile();
    const dataTransfer = { files: [file], dropEffect: "none", types: ["Files"] };

    fireEvent.dragEnter(zone, { dataTransfer });
    expect(zone).toHaveClass("is-dragover");
    expect(screen.getByText("Файлаа энд тавина уу")).toHaveClass("hr-file__title");

    const drop = createEvent.drop(zone, { dataTransfer });
    fireEvent(zone, drop);
    expect(drop.defaultPrevented).toBe(true);
    expect(onFileSelect).toHaveBeenCalledWith(file);
    expect(zone).not.toHaveClass("is-dragover");
  });

  it("dragover төлвийг prop-оор харуулна", () => {
    const { container } = render(<FileUpload state="dragover" />);
    expect(root(container)).toHaveClass("is-dragover");
    expect(screen.getByText("Файлаа энд тавина уу")).toBeInTheDocument();
  });

  it("uploading: progressbar, «Илгээж байна… 64%», «Болих»", async () => {
    const onCancel = vi.fn();
    const { container } = render(
      <FileUpload state="uploading" fileName="[ФАЙЛЫН НЭР].pdf" progress={64} onCancel={onCancel} />,
    );
    expect(root(container)).toHaveClass("is-uploading");
    const bar = screen.getByRole("progressbar", { name: "Илгээж байна" });
    expect(bar).toHaveClass("hr-progress");
    expect(bar).toHaveAttribute("aria-valuenow", "64");
    expect(screen.getByText("Илгээж байна… 64%")).toHaveClass("hr-file__meta");
    expect(screen.queryByLabelText("Файл хавсаргах")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Болих" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("uploading үед чирж оруулахгүй", () => {
    const onFileSelect = vi.fn();
    const { container } = render(
      <FileUpload state="uploading" fileName="cv.pdf" progress={10} onFileSelect={onFileSelect} />,
    );
    const zone = root(container);
    fireEvent.dragEnter(zone, { dataTransfer: { files: [cvFile()] } });
    expect(zone).not.toHaveClass("is-dragover");
    fireEvent.drop(zone, { dataTransfer: { files: [cvFile()] } });
    expect(onFileSelect).not.toHaveBeenCalled();
  });

  it("done: нэр, мэдээлэл, «Солих» (далд input), «Устгах»", async () => {
    const onRemove = vi.fn();
    const { container } = render(
      <FileUpload
        state="done"
        fileName="[ФАЙЛЫН НЭР].pdf"
        fileMeta="248 KB · 2026.12.15 хавсаргасан"
        onRemove={onRemove}
      />,
    );
    expect(root(container)).toHaveClass("is-done");
    expect(screen.getByLabelText("Солих")).toHaveAttribute("type", "file");
    expect(screen.getByLabelText("Солих")).toHaveAccessibleDescription(
      "[ФАЙЛЫН НЭР].pdf 248 KB · 2026.12.15 хавсаргасан",
    );
    await userEvent.click(screen.getByRole("button", { name: "Устгах" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("error: role=alert талбарын дотор, input aria-invalid", () => {
    const { container } = render(
      <FileUpload state="error" fileName="[ФАЙЛЫН НЭР].jpg" error="Зөвхөн PDF, DOC, DOCX файл хавсаргана." />,
    );
    expect(root(container)).toHaveClass("is-error");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveClass("hr-error-text");
    expect(alert).toHaveTextContent("Зөвхөн PDF, DOC, DOCX файл хавсаргана.");
    expect(root(container)).toContainElement(alert);
    const input = screen.getByLabelText("Файл хавсаргах");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("[ФАЙЛЫН НЭР].jpg Зөвхөн PDF, DOC, DOCX файл хавсаргана.");
  });

  it("disabled: шалтгаан, input байхгүй, товч aria-disabled", () => {
    const { container } = render(
      <FileUpload state="disabled" reason="Анкет идэвхгүй үед файл хавсаргах боломжгүй." />,
    );
    expect(root(container)).toHaveClass("is-disabled");
    expect(screen.getByText("Анкет идэвхгүй үед файл хавсаргах боломжгүй.")).toHaveClass("hr-file__meta");
    expect(container.querySelector("input")).toBeNull();
    expect(screen.getByText("Файл хавсаргах")).toHaveAttribute("aria-disabled", "true");
  });
});
