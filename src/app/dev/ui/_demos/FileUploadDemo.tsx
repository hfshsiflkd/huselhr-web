import { FileUpload } from "@/components/ui/FileUpload";
import { DemoGrid, DemoSection, DemoState } from "../_kit/Demo";

/**
 * design-system/components/FileUpload/preview.html. Фокусыг Tab-аар шалгана.
 * «Энгийн» дээр файл чирж оруулахад is-dragover автоматаар асна.
 */
export function FileUploadDemo() {
  return (
    <DemoSection id="fileupload" title="FileUpload" source="FileUpload">
      <DemoGrid wide>
        <DemoState caption="Энгийн" stretch>
          <FileUpload optional />
        </DemoState>
        <DemoState caption="Hover / чирж оруулах" stretch>
          <FileUpload state="dragover" />
        </DemoState>
        <DemoState caption="Идэвхгүй" stretch>
          <FileUpload state="disabled" reason="Анкет идэвхгүй үед файл хавсаргах боломжгүй." />
        </DemoState>
        <DemoState caption="Ачаалж буй" stretch>
          <FileUpload state="uploading" fileName="[ФАЙЛЫН НЭР].pdf" progress={64} />
        </DemoState>
        <DemoState caption="Алдаа" stretch>
          <FileUpload state="error" fileName="[ФАЙЛЫН НЭР].jpg" error="Зөвхөн PDF, DOC, DOCX файл хавсаргана." />
        </DemoState>
        <DemoState caption="Амжилттай" stretch>
          <FileUpload state="done" fileName="[ФАЙЛЫН НЭР].pdf" fileMeta="248 KB · 2026.12.15 хавсаргасан" />
        </DemoState>
        <DemoState caption="Алдаа: хэмжээ" stretch>
          <FileUpload
            state="error"
            fileName="[ФАЙЛЫН НЭР].pdf"
            error="Файлын хэмжээ 5MB-аас ихгүй байна (7.2MB)."
          />
        </DemoState>
      </DemoGrid>
    </DemoSection>
  );
}
