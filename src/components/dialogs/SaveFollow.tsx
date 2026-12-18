"use client";
import { Bookmark } from "lucide-react";
import { useAuth } from "@/components/auth/context";
import { useMembership } from "@/lib/api/queries/membership";
import { Button } from "@/components/ui/Button";
import { JobSaveButton } from "@/components/ui/JobCard";
import { FollowButton } from "@/components/ui/CompanyCard";
import { IconButton } from "@/components/ui/IconButton";
import { useToast } from "@/components/ui/Toast";

function useToggle(kind: "saved" | "follows", id: string) {
  const auth = useAuth();
  const toast = useToast();
  const { active, busy, toggle } = useMembership(kind, id, auth?.user?.role === "seeker");
  async function click() {
    if (busy) return;
    const me = auth?.user ?? (await auth?.login());
    if (!me) return;
    if (me.role !== "seeker") {
      toast.show({ tone: "error", text: "Ажил горилогчоор нэвтэрнэ үү." });
      return;
    }
    toggle(!active, {
      onSuccess: () =>
        toast.show({
          text:
            kind === "saved"
              ? active
                ? "Зарыг хадгаласнаас хаслаа"
                : "Зарыг хадгаллаа"
              : active
                ? "Дагахаа болилоо"
                : "Байгууллагыг дагалаа",
        }),
      onError: () => toast.show({ tone: "error", text: "Өөрчлөлт хадгалагдсангүй. Дахин оролдоно уу." }),
    });
  }
  return { active, onClick: click, "aria-busy": busy };
}
export function Save({ id, view }: { id: string; view?: "detail" | "sticky" }) {
  const { active, ...props } = useToggle("saved", id);
  if (view === "detail")
    return (
      <Button variant="sec" size="lg" icon={Bookmark} pressed={active} {...props}>
        {active ? "Хадгалсан" : "Хадгалах"}
      </Button>
    );
  if (view === "sticky") return <IconButton icon={Bookmark} label="Хадгалах" pressed={active} {...props} />;
  return <JobSaveButton saved={active} {...props} />;
}
export function Follow({ id, withIcon, size }: { id: string; withIcon?: boolean; size?: "md" }) {
  const { active, ...props } = useToggle("follows", id);
  return <FollowButton following={active} withIcon={withIcon} size={size} {...props} />;
}
