import type { FieldErrors, FieldPath, FieldValues, UseFormRegister } from "react-hook-form";
import { Input } from "@/components/ui/Input";
import { Radio, RadioGroup } from "@/components/ui/Radio";
import { ADDRESS_MAX } from "@/lib/forms/interview";
import c from "./candidates.module.css";

interface Shared {
  format: "inPerson" | "online";
  address: string;
}

/** «Ярилцлагын хэлбэр» + «Биечлэн» үед хаяг. Урилга ба саналын цонх хоёулаа хэрэглэнэ. */
export function InterviewFormatFields<T extends FieldValues & Shared>({
  register,
  errors,
  format,
}: {
  register: UseFormRegister<T>;
  errors: FieldErrors<Shared>;
  format: Shared["format"];
}) {
  return (
    <>
      <RadioGroup legend="Ярилцлагын хэлбэр" error={errors.format?.message}>
        <div className={c.choices}>
          <Radio label="Биечлэн" value="inPerson" {...register("format" as FieldPath<T>)} />
          <Radio label="Онлайн" value="online" {...register("format" as FieldPath<T>)} />
        </div>
      </RadioGroup>
      {format === "inPerson" && (
        <Input
          label="Ярилцлагын хаяг"
          required
          maxLength={ADDRESS_MAX}
          autoComplete="off"
          error={errors.address?.message}
          {...register("address" as FieldPath<T>)}
        />
      )}
    </>
  );
}
