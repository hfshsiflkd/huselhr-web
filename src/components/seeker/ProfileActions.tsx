import { Pause, Play, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useUpdateProfileStatus } from "@/lib/api/queries/seeker";
import type { Profile } from "@/lib/api/schema";
import s from "@/components/dashboard/Panel.module.css";
export const statusLabel = (p: Profile) => (p.status === "active" ? "Идэвхтэй" : "Идэвхгүй");
export function ProfileActions({ profile, extend = false }: { profile: Profile; extend?: boolean }) {
  const mutation = useUpdateProfileStatus();
  const toast = useToast();
  const active = profile.status === "active";
  function act(action: "extend" | "activate" | "deactivate") {
    mutation.mutate(
      { action },
      {
        onSuccess: () =>
          toast.show({ text: action === "extend" ? "Анкетын хугацааг сунгалаа" : "Анкетын төлөв өөрчлөгдлөө" }),
        onError: () => toast.show({ text: "Анкетын төлөв өөрчлөгдсөнгүй", tone: "error" }),
      },
    );
  }
  return (
    <div className={s.actions}>
      {extend && active && (
        <Button icon={CalendarPlus} size="sm" disabled={mutation.isPending} onClick={() => act("extend")}>
          30 хоногоор сунгах
        </Button>
      )}
      <Button
        icon={active ? Pause : Play}
        variant="sec"
        size={extend ? "sm" : "md"}
        disabled={mutation.isPending}
        onClick={() => act(active ? "deactivate" : "activate")}
      >
        {active ? "Идэвхгүй болгох" : "Идэвхтэй болгох"}
      </Button>
    </div>
  );
}
