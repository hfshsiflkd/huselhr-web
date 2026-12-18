import { useState } from "react";
import { FileUpload } from "@/components/ui/FileUpload";
import { useToast } from "@/components/ui/Toast";
import { cvValidationError, uploadHint, uploadLimits } from "@/config/uploads";
import { useDeleteCv, useUploadCv } from "@/lib/api/queries/seeker";
import { formatDate } from "@/lib/format/date";
import type { CvFile } from "@/lib/api/schema";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/Button";
export function CvField({ file, disabled }: { file: CvFile | null; disabled: boolean }) {
  const toast = useToast();
  const [progress, setProgress] = useState(0);
  const upload = useUploadCv(setProgress);
  const remove = useDeleteCv();
  const [error, setError] = useState<string>();
  const [removing, setRemoving] = useState(false);
  function select(f: File) {
    const problem = cvValidationError(f);
    setError(problem);
    if (problem || upload.isPending) return;
    setProgress(0);
    upload.mutate(f, {
      onError: (e) => setError(e instanceof ApiError ? e.message : "Файл хавсаргаж чадсангүй. Дахин оролдоно уу."),
    });
  }
  function detach() {
    setRemoving(true);
    toast.show({
      text: "CV файлыг хаслаа",
      action: { label: "Буцаах", onClick: () => setRemoving(false) },
      onClose: async () => {
        try {
          await remove.mutateAsync();
        } catch {
          toast.show({ tone: "error", text: "CV файлыг устгаж чадсангүй." });
        } finally {
          setRemoving(false);
        }
      },
    });
  }
  if (removing || disabled)
    return (
      <FileUpload state="disabled" reason={removing ? "CV файлыг хаслаа" : "Эхлээд үндсэн мэдээллээ хадгална уу."} />
    );
  if (upload.isPending) return <FileUpload state="uploading" fileName={upload.variables.name} progress={progress} />;
  const props = {
    onFileSelect: select,
    accept: uploadLimits.cv.formats.map((f) => "." + f).join(","),
    meta: uploadHint("cv"),
  };
  if (error)
    return (
      <>
        <FileUpload {...props} state="error" error={error} />
        {file && (
          <Button variant="ghost" onClick={() => setError(undefined)}>
            Өмнөх файл руу буцах
          </Button>
        )}
      </>
    );
  return file ? (
    <FileUpload
      {...props}
      state="done"
      attached={!upload.isSuccess}
      fileName={file.fileName}
      fileMeta={Math.ceil(file.sizeBytes / 1024) + " KB · " + formatDate(file.uploadedAt) + "-нд хавсаргасан"}
      onRemove={detach}
    />
  ) : (
    <FileUpload {...props} optional />
  );
}
