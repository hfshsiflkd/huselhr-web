import { cx } from "@/lib/cx";
import { formatSalary, type Salary } from "@/lib/format/salary";

export interface SalaryRangeProps {
  /** API-ийн хэлбэр: `{ min?, max?, negotiable, period }`. Текстийг `lib/format/salary` гаргана. */
  salary: Salary;
  /** lg 20px: зарын дэлгэрэнгүй, наалттай мөр (`hr-salary--lg`). md 15px анхдагч. */
  size?: "md" | "lg";
}

/**
 * Цалин (`hr-salary`): дүн + хугацаа («/ сар», «/ өдөр»). Дүнгүй эсвэл тохиролцоно бол
 * «Цалин тохиролцоно» (`hr-salary--negotiable`, хугацаагүй). «0 – 0₮» хэзээ ч гарахгүй.
 */
export function SalaryRange({ salary, size = "md" }: SalaryRangeProps) {
  const { amount, period, negotiable } = formatSalary(salary);
  return (
    <span className={cx("hr-salary", negotiable && "hr-salary--negotiable", size === "lg" && "hr-salary--lg")}>
      <span className="hr-salary__amount">{amount}</span>
      {period && <span className="hr-salary__period">{period}</span>}
    </span>
  );
}
