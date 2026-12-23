import { useState } from "react";
import { Upload } from "lucide-react";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { FileUpload } from "@/components/ui/FileUpload";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { uploadAccept, uploadError, uploadHint } from "@/config/uploads";
import { ApiError } from "@/lib/api/errors";
import { useUploadLogo } from "@/lib/api/queries/employer";
import s from "@/components/dashboard/Panel.module.css";

const hint = uploadHint("logo") + " · дөрвөлжин";

/** Лого тусдаа, шууд байршина (маягтын «Хадгалах» хамаарахгүй). Байршуулах, алдааны төлөв нь FileUpload. */
export function LogoField({ name, logoUrl }: { name: string; logoUrl: string | null }) {
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string>();
  const upload = useUploadLogo(setProgress);
  const toast = useToast();
  function select(file: File | undefined) {
    if (!file || upload.isPending) return;
    const problem = uploadError("logo", file);
    setError(problem);
    if (problem) return;
    setProgress(0);
    upload.mutate(file, {
      onSuccess: () => toast.show({ text: "Лого солигдлоо" }),
      onError: (e) =>
        setError((e instanceof ApiError && (e.fields.file ?? e.message)) || "Лого байршуулж чадсангүй. Дахин оролдоно уу."),
    });
  }
  return (
    <div className={s.logo}>
      <CompanyLogo name={name} src={logoUrl} size={64} />
      {upload.isPending ? (
        <div className={s.grow}>
          <FileUpload state="uploading" fileName={upload.variables.name} progress={progress} />
        </div>
      ) : error ? (
        <div className={s.grow}>
          <FileUpload state="error" title="Байгууллагын лого" error={error} meta={hint} accept={uploadAccept("logo")} onFileSelect={select} />
        </div>
      ) : (
        <div>
          <div className="body-strong" id="logo-title">
            Байгууллагын лого
          </div>
          <div className={"caption " + s.muted} id="logo-hint">
            {hint}
          </div>
          <label className={"hr-btn hr-btn--sec hr-btn--sm " + s.mt8}>
            <Icon icon={Upload} />
            Лого байршуулах
            <input
              className="hr-sr"
              type="file"
              accept={uploadAccept("logo")}
              aria-describedby="logo-title logo-hint"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                select(file);
              }}
            />
          </label>
        </div>
      )}
    </div>
  );
}
