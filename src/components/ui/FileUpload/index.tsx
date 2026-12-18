"use client";

import { useId, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { CircleAlert, CircleCheck, FileText, Trash2, Upload } from "lucide-react";
import { cx } from "@/lib/cx";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

interface FileUploadBaseProps {
  /** Талбарын нэр. */
  title?: ReactNode;
  /** Гарчгийн дэргэд «(заавал биш)». */
  optional?: boolean;
  /** Төрөл, хэмжээний хязгаар (`hr-file__meta`). */
  meta?: ReactNode;
  /** Сонгох цонхны шүүлтүүр. Чирж оруулсан файлыг шүүхгүй: төрөл, хэмжээг `onFileSelect`-д шалгана. */
  accept?: string;
  attachText?: string;
  /** Чирж байх үеийн гарчиг. */
  dropText?: string;
  /**
   * Сонгосон эсвэл чирж оруулсан файл. Компонент файлыг хадгалахгүй (storage, URL-д бичихгүй):
   * дуудаж буй тал илгээж, `state`-ийг шинэчилнэ.
   */
  onFileSelect?: (file: File) => void;
}

type FileUploadStateProps =
  /** Энгийн (анхдагч). `dragover`: чирж буй төлвийг хүчээр харуулах (демо). Чирэхэд автоматаар. */
  | { state?: "empty" | "dragover" }
  | {
      state: "uploading";
      fileName: string;
      /** 0–100. */
      progress: number;
      onCancel?: () => void;
      uploadingText?: string;
      cancelText?: string;
    }
  | {
      state: "done";
      /** Өмнө хавсаргасан CV-г сонгох үед. */
      attached?: boolean;
      fileName: string;
      /** Хэмжээ, огноо: «248 KB · 2026.12.15 хавсаргасан» (content.md-ийн дүрмээр форматлана). */
      fileMeta?: ReactNode;
      /** «Буцаах» товчтой Toast-ыг дуудаж буй тал харуулна. */
      onRemove?: () => void;
      replaceText?: string;
      removeText?: string;
    }
  | {
      state: "error";
      /** Төрөл буруу, хэмжээ их: шалтгаан ба хязгаарыг хоёуланг хэлнэ. */
      error: ReactNode;
      fileName?: string;
    }
  | {
      state: "disabled";
      /** Яагаад боломжгүйг хэлнэ (meta-гийн байранд). */
      reason: ReactNode;
    };

export type FileUploadProps = FileUploadBaseProps & FileUploadStateProps;

/**
 * CV файл хавсаргах талбар (`hr-file`). Далд `input type="file"` (`hr-sr`) нь `label.hr-btn` дотор:
 * фокус товчин дээр хүрээгээр харагдана. Алдаа талбарын дотор (`role="alert"`), toast-оор биш.
 */
export function FileUpload(props: FileUploadProps) {
  const {
    title = "CV файл",
    optional,
    meta = "PDF, DOC, DOCX · 5MB хүртэл",
    accept = ".pdf,.doc,.docx",
    attachText = "Файл хавсаргах",
    dropText = "Файлаа энд тавина уу",
    onFileSelect,
  } = props;
  const id = useId();
  const titleId = `${id}-title`;
  const metaId = `${id}-meta`;
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);

  const state = props.state ?? "empty";
  const canDrop = state === "empty" || state === "dragover" || state === "error" || state === "done";
  const dragover = state === "dragover" || (dragging && canDrop);

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    // Ижил файлыг дахин сонгох боломжтой байлгана.
    event.currentTarget.value = "";
    if (file) onFileSelect?.(file);
  }

  function handleDragEnter(event: DragEvent<HTMLDivElement>) {
    if (!canDrop) return;
    event.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!canDrop) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  function handleDragLeave() {
    if (!canDrop) return;
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    if (!canDrop) return;
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) onFileSelect?.(file);
  }

  const titleNode = (text: ReactNode, withOptional: boolean) => (
    <span className="hr-file__title" id={titleId}>
      {text}
      {withOptional && (
        <>
          {" "}
          <span className="hr-opt hr-x-file-opt">(заавал биш)</span>
        </>
      )}
    </span>
  );

  const attachButton = (label: string, icon: LucideIcon | null, describedBy: string, invalid = false) => (
    <label className="hr-btn hr-btn--sec hr-btn--sm">
      {icon && <Icon icon={icon} />}
      {label}
      <input
        className="hr-sr"
        type="file"
        accept={accept}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        onChange={handleInputChange}
      />
    </label>
  );

  let modifier: string | undefined;
  let icon: LucideIcon = FileText;
  let body: ReactNode;
  let actions: ReactNode;

  if (dragover) {
    modifier = "is-dragover";
    icon = Upload;
    body = (
      <>
        {titleNode(dropText, false)}
        <span className="hr-file__meta" id={metaId}>
          {meta}
        </span>
      </>
    );
    actions = attachButton(attachText, Upload, `${titleId} ${metaId}`);
  } else if (props.state === "uploading") {
    const progress = Math.min(100, Math.max(0, Math.round(props.progress)));
    const uploadingText = props.uploadingText ?? "Илгээж байна…";
    modifier = "is-uploading";
    body = (
      <>
        {titleNode(props.fileName, false)}
        <div
          className="hr-progress hr-x-file-progress"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={uploadingText.replace(/…$/, "")}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <span className="hr-file__meta">
          {uploadingText} {progress}%
        </span>
      </>
    );
    actions = (
      <Button variant="ghost" size="sm" onClick={props.onCancel}>
        {props.cancelText ?? "Болих"}
      </Button>
    );
  } else if (props.state === "done") {
    modifier = props.attached ? undefined : "is-done";
    icon = props.attached ? FileText : CircleCheck;
    body = (
      <>
        {titleNode(props.fileName, false)}
        {props.fileMeta != null && (
          <span className="hr-file__meta" id={metaId}>
            {props.fileMeta}
          </span>
        )}
      </>
    );
    actions = (
      <>
        {attachButton(props.replaceText ?? "Солих", null, props.fileMeta != null ? `${titleId} ${metaId}` : titleId)}
        {props.onRemove && (
          <Button variant="ghost" size="sm" icon={Trash2} onClick={props.onRemove}>
            {props.removeText ?? "Устгах"}
          </Button>
        )}
      </>
    );
  } else if (props.state === "error") {
    modifier = "is-error";
    icon = CircleAlert;
    body = (
      <>
        {titleNode(props.fileName ?? title, props.fileName == null && Boolean(optional))}
        <span className="hr-error-text" id={metaId} role="alert">
          {props.error}
        </span>
      </>
    );
    actions = attachButton(attachText, Upload, `${titleId} ${metaId}`, true);
  } else if (props.state === "disabled") {
    modifier = "is-disabled";
    body = (
      <>
        {titleNode(title, false)}
        <span className="hr-file__meta">{props.reason}</span>
      </>
    );
    actions = (
      <span className="hr-btn hr-btn--sec hr-btn--sm" aria-disabled="true">
        {attachText}
      </span>
    );
  } else {
    body = (
      <>
        {titleNode(title, Boolean(optional))}
        <span className="hr-file__meta" id={metaId}>
          {meta}
        </span>
      </>
    );
    actions = attachButton(attachText, Upload, `${titleId} ${metaId}`);
  }

  return (
    <div
      className={cx("hr-file", modifier)}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <span className="hr-file__icon">
        <Icon icon={icon} size={20} />
      </span>
      <div className="hr-file__body">{body}</div>
      <div className="hr-file__actions">{actions}</div>
    </div>
  );
}
