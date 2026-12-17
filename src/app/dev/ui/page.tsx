import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonDemo } from "./_demos/ButtonDemo";
import { TagDemo } from "./_demos/TagDemo";
import { BadgeDemo } from "./_demos/BadgeDemo";
import { StatusBadgeDemo } from "./_demos/StatusBadgeDemo";
import { NoticeDemo } from "./_demos/NoticeDemo";
import { ToastDemo } from "./_demos/ToastDemo";
import { EmptyStateDemo } from "./_demos/EmptyStateDemo";
import { ErrorStateDemo } from "./_demos/ErrorStateDemo";
import { SkeletonDemo } from "./_demos/SkeletonDemo";
import { InputDemo } from "./_demos/InputDemo";
import { SelectDemo } from "./_demos/SelectDemo";
import { TextareaDemo } from "./_demos/TextareaDemo";
import { CheckboxDemo } from "./_demos/CheckboxDemo";
import { RadioDemo } from "./_demos/RadioDemo";
import { ToggleDemo } from "./_demos/ToggleDemo";
import { SegmentedDemo } from "./_demos/SegmentedDemo";
import { OtpInputDemo } from "./_demos/OtpInputDemo";
import { FileUploadDemo } from "./_demos/FileUploadDemo";
import { PaginationDemo } from "./_demos/PaginationDemo";
import { TabsDemo } from "./_demos/TabsDemo";
import { MenuDemo } from "./_demos/MenuDemo";
import { PopoverDemo } from "./_demos/PopoverDemo";
import { DialogDemo } from "./_demos/DialogDemo";
import { SheetDemo } from "./_demos/SheetDemo";
import { ConfirmDialogDemo } from "./_demos/ConfirmDialogDemo";
import { SalaryRangeDemo } from "./_demos/SalaryRangeDemo";
import { CompanyLogoDemo } from "./_demos/CompanyLogoDemo";
import { JobCardDemo } from "./_demos/JobCardDemo";
import { CompanyCardDemo } from "./_demos/CompanyCardDemo";
import { CandidateCardDemo } from "./_demos/CandidateCardDemo";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "UI компонентууд",
  robots: { index: false, follow: false },
};

/** Компонент бүрийн демо: design-system/components/<Name>/preview.html-тэй харьцуулна. */
const sections = [
  { id: "button", title: "Button, IconButton", Demo: ButtonDemo },
  { id: "tag", title: "Tag, Chip", Demo: TagDemo },
  { id: "badge", title: "Badge", Demo: BadgeDemo },
  { id: "statusbadge", title: "StatusBadge", Demo: StatusBadgeDemo },
  { id: "notice", title: "Notice", Demo: NoticeDemo },
  { id: "toast", title: "Toast", Demo: ToastDemo },
  { id: "emptystate", title: "EmptyState", Demo: EmptyStateDemo },
  { id: "errorstate", title: "ErrorState", Demo: ErrorStateDemo },
  { id: "skeleton", title: "Skeleton", Demo: SkeletonDemo },
  { id: "input", title: "Input, Field", Demo: InputDemo },
  { id: "select", title: "Select", Demo: SelectDemo },
  { id: "textarea", title: "Textarea", Demo: TextareaDemo },
  { id: "checkbox", title: "Checkbox", Demo: CheckboxDemo },
  { id: "radio", title: "Radio", Demo: RadioDemo },
  { id: "toggle", title: "Toggle", Demo: ToggleDemo },
  { id: "segmented", title: "Segmented", Demo: SegmentedDemo },
  { id: "otpinput", title: "OtpInput", Demo: OtpInputDemo },
  { id: "fileupload", title: "FileUpload", Demo: FileUploadDemo },
  { id: "pagination", title: "Pagination, LoadMore", Demo: PaginationDemo },
  { id: "tabs", title: "Tabs", Demo: TabsDemo },
  { id: "menu", title: "Menu", Demo: MenuDemo },
  { id: "popover", title: "Popover", Demo: PopoverDemo },
  { id: "dialog", title: "Dialog", Demo: DialogDemo },
  { id: "sheet", title: "Sheet", Demo: SheetDemo },
  { id: "confirmdialog", title: "ConfirmDialog", Demo: ConfirmDialogDemo },
  { id: "salaryrange", title: "SalaryRange", Demo: SalaryRangeDemo },
  { id: "companylogo", title: "CompanyLogo", Demo: CompanyLogoDemo },
  { id: "jobcard", title: "JobCard", Demo: JobCardDemo },
  { id: "companycard", title: "CompanyCard", Demo: CompanyCardDemo },
  { id: "candidatecard", title: "CandidateCard", Demo: CandidateCardDemo },
];

/** Хөгжүүлэлтийн галерей. Production build-д 404. */
export default function DevUiPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <main className={styles.page}>
      <header className={styles.head}>
        <h1 className="page-title">UI компонентууд</h1>
        <p className="body">
          Эх: <code>design/design-system/components/&lt;Name&gt;/preview.html</code>. Зөвхөн хөгжүүлэлтийн орчинд.
        </p>
        <nav aria-label="Компонентууд">
          <ul className={styles.toc}>
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a className="hr-link" href={`#${id}`}>
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      {sections.map(({ id, Demo }) => (
        <Demo key={id} />
      ))}
    </main>
  );
}
