import { cx } from "@/lib/cx";

/** Товчлолд тооцохгүй хуулийн хэлбэр (CompanyLogo README). */
export const LEGAL_FORMS: readonly string[] = ["ХХК", "ХК", "ТӨК", "ББСБ", "НҮТББ"];

/** Ишлэл, хаалт (`[БАЙГУУЛЛАГЫН НЭР]`, «Номин»), таслал, цэгийг үгийн хил гэж үзнэ. */
const SEPARATORS = /[\s[\]{}()«»"“”„'‘’,.;:/\\|]+/u;
const ALNUM = /[\p{L}\p{N}]/u;

/**
 * Нэрийн товчлол (2 тэмдэгт, том үсгээр): эхний 2 утгатай үгийн эхний үсэг; ганц үг бол эхний 2 үсэг.
 * `ignore` дахь үгийг (том жижиг үсэг хамаарахгүй) тооцохгүй, зөвхөн тэд л байвал хасахгүй.
 * Жишээ: «[БАЙГУУЛЛАГЫН НЭР]» → «БН», «ХҮСЭЛ HR» → «ХH», «[ОВОГ НЭР]» → «ОН».
 */
export function getInitials(name: string, ignore: readonly string[] = []): string {
  const ignored = new Set(ignore.map((w) => w.toUpperCase()));
  const words = name
    .split(SEPARATORS)
    .map((w) => Array.from(w).filter((ch) => ALNUM.test(ch)))
    .filter((chars) => chars.length > 0);
  const meaningful = words.filter((chars) => !ignored.has(chars.join("").toUpperCase()));
  const pool = meaningful.length > 0 ? meaningful : words;

  if (pool.length === 0) return "";
  const letters = pool.length >= 2 ? [pool[0][0], pool[1][0]] : pool[0].slice(0, 2);
  return letters.join("").toUpperCase();
}

/** Бүтэн нэр нь `[..]` орлуулагч (нэр тодорхойгүй) эсэх. */
const PLACEHOLDER = /^\[[^\]]*\]$/;

/**
 * Байгууллагын товчлол: ХХК, ХК, ТӨК, ББСБ, НҮТББ-г тооцохгүй.
 * Нэр тодорхойгүй орлуулагч (`[БАЙГУУЛЛАГЫН НЭР]`, `[БАЙГУУЛЛАГЫН УРТ НЭР: …]`) → «БН» (preview-ийн дүрэм).
 */
export function companyInitials(name: string): string {
  if (PLACEHOLDER.test(name.trim())) return "БН";
  return getInitials(name, LEGAL_FORMS);
}

export type CompanyLogoSize = 40 | 48 | 64;

export interface CompanyLogoProps {
  /** Байгууллагын нэр: товчлол ба alt («… лого»). Орлуулагчийг хэвээр дамжуулна (`[БАЙГУУЛЛАГЫН НЭР]`). */
  name: string;
  /** Лого зургийн хаяг. Байхгүй бол товчлол. */
  src?: string;
  /**
   * 40: хажуу багана, утасны мөр, мэдэгдэл. 48 (анхдагч): зарын жагсаалт, зарын дэлгэрэнгүйн карт.
   * 64: байгууллагын хуудасны толгой, самбар.
   */
  size?: CompanyLogoSize;
  /** Хажууд нь нэр бичигдсэн бол (`aria-hidden`): дэлгэц уншигч нэрийг хоёр дахин уншихгүй. */
  decorative?: boolean;
}

/**
 * Байгууллагын лого (`hr-logo`): зураг эсвэл 2 үсгийн товчлол.
 * Ганцаараа бол `role="img"` + «[НЭР] лого»; нэрийн дэргэд бол `decorative`.
 */
export function CompanyLogo({ name, src, size = 48, decorative = false }: CompanyLogoProps) {
  const className = cx("hr-logo", size === 40 && "hr-logo--40", size === 64 && "hr-logo--64");
  const label = `${name} лого`;

  if (src) {
    return (
      <span className={className} aria-hidden={decorative || undefined}>
        {/* Лого backend-ийн CDN-ээс ирнэ; bundle.css `.hr-logo img` нь хэмжээ, padding, object-fit-ийг өгнө. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={decorative ? "" : label} />
      </span>
    );
  }

  const initials = companyInitials(name);
  if (decorative) {
    return (
      <span className={className} aria-hidden="true">
        {initials}
      </span>
    );
  }
  return (
    <span className={className} role="img" aria-label={label}>
      {initials}
    </span>
  );
}
