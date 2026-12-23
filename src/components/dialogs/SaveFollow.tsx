"use client";
import { useState } from "react";
import { Bookmark } from "lucide-react";
import { useAuth } from "@/components/auth/context";
import { useUndoRemoval } from "./useUndoRemoval";
import { usePendingRemovals } from "@/lib/api/queries/removal";
import { useMembership } from "@/lib/api/queries/membership";
import { Button } from "@/components/ui/Button";
import { JobSaveButton } from "@/components/ui/JobCard";
import { FollowButton, type FollowButtonProps } from "@/components/ui/CompanyCard";
import { IconButton } from "@/components/ui/IconButton";
import { useToast } from "@/components/ui/Toast";

function useToggle(kind: "saved" | "follows", id: string, known?: boolean) {
  const auth = useAuth();
  const toast = useToast();
  const { active, busy, waiting, toggle } = useMembership(kind, id, auth?.user?.role === "seeker", known);
  const undoRemove = useUndoRemoval("saved");
  const removing = usePendingRemovals("saved").includes(id) && kind === "saved";
  const [asking, setAsking] = useState(false);
  async function click() {
    if (busy || removing || asking) return;
    setAsking(true);
    const me = auth?.user ?? (await auth?.login());
    setAsking(false);
    if (!me) return;
    if (me.role !== "seeker") {
      toast.show({ tone: "error", text: "Ажил горилогчоор нэвтэрнэ үү." });
      return;
    }
    if (kind === "saved" && active) {
      undoRemove(id);
      return;
    }
    toggle(!active, {
      onSuccess: () =>
        toast.show({
          text: kind === "saved" ? "Зарыг хадгаллаа" : active ? "Дагахаа болилоо" : "Байгууллагыг дагалаа",
        }),
      onError: () => toast.show({ tone: "error", text: "Өөрчлөлт хадгалагдсангүй. Дахин оролдоно уу." }),
    });
  }
  // Session эсвэл жагсаалтыг хүлээж байхад spinner. Нэвтрэх цонх нээгдвэл spinner хэрэггүй.
  return { active: active && !removing, onClick: click, loading: waiting || (asking && !auth?.active), "aria-busy": busy || removing };
}
/** `saved`, `following`: хуудасны өгөгдөлтэй хамт ирсэн төлөв (`viewer`), байвал. */
export function Save({ id, saved, view }: { id: string; saved?: boolean; view?: "detail" | "sticky" }) {
  const { active, ...props } = useToggle("saved", id, saved);
  if (view === "detail")
    return (
      <Button variant="sec" size="lg" icon={Bookmark} pressed={active} loadingText="Хадгалж байна…" {...props}>
        {active ? "Хадгалсан" : "Хадгалах"}
      </Button>
    );
  if (view === "sticky") return <IconButton icon={Bookmark} label="Хадгалах" pressed={active} {...props} />;
  return <JobSaveButton saved={active} {...props} />;
}
export function Follow({ id, following, ...view }: { id: string; following?: boolean } & Pick<FollowButtonProps, "withIcon" | "primary" | "size">) {
  const { active, ...props } = useToggle("follows", id, following);
  return <FollowButton following={active} {...view} {...props} />;
}
