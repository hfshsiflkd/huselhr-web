import { useToast } from "@/components/ui/Toast";
import { useRemove } from "@/lib/api/queries/removal";

export function useUndoRemoval(kind: "saved" | "alerts") {
  const toast = useToast();
  const mutation = useRemove(kind, () => toast.show({ text: "Устгаж чадсангүй. Дахин оролдоно уу.", tone: "error" }));
  return (id: string) => {
    const { promise, resolve } = Promise.withResolvers<boolean>();
    mutation.mutate({ id, decision: promise });
    toast.show({
      text: kind === "saved" ? "Зарыг хадгаласнаас хаслаа" : "Зарын мэдэгдлийг устгалаа",
      action: { label: "Буцаах", onClick: () => resolve(false) },
      onClose: () => resolve(true),
    });
  };
}
