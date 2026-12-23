import { useRef, useState } from "react";
import { errorText } from "@/lib/api/errors";

/** Дотоод тэмдэглэл: талбараас гарахад (цонх бол хаахад ч) хадгална. Хадгалж чадаагүй бол текст хэвээр үлдэнэ. */
export function useNote(initial: string | null, write: (note: string | null) => Promise<unknown>) {
  const [value, setValue] = useState(initial ?? "");
  const [status, setStatus] = useState<"saving" | "saved" | undefined>();
  const [error, setError] = useState("");
  const saved = useRef(value);
  const running = useRef<{ text: string; done: Promise<boolean> } | null>(null);
  async function send(text: string) {
    setStatus("saving");
    setError("");
    try {
      await write(text.trim() || null);
      saved.current = text;
      setStatus("saved");
      return true;
    } catch (e) {
      setStatus(undefined);
      setError(errorText(e));
      return false;
    } finally {
      running.current = null;
    }
  }
  return {
    value,
    status,
    error,
    change(next: string) {
      setValue(next);
      setStatus(undefined);
    },
    save(text = value): Promise<boolean> {
      if (running.current?.text === text) return running.current.done;
      if (text === saved.current) return Promise.resolve(true);
      const done = send(text);
      running.current = { text, done };
      return done;
    },
  };
}
