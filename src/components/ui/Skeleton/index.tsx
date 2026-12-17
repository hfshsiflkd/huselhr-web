import { cx } from "@/lib/cx";

/** Текстийн мөрийн өндрүүд (preview, State-Home-Loading artboard): 12 caption … 28 stat, 44 avatar. */
export type SkeletonHeight = 12 | 14 | 16 | 18 | 24 | 28 | 44;

export interface SkeletonProps {
  /** Хувиар (`"46%"`) эсвэл px (`96`). Агуулгын жинхэнэ өргөнийг дуурайна. */
  width: number | `${number}%`;
  height: SkeletonHeight;
  /** Дугуй (avatar). */
  circle?: boolean;
}

/**
 * Нэг саарал блок (`hr-skel`), туслах технологиос нуусан (`aria-hidden`). Хэмжээг агуулгын хэлбэрээр өгнө:
 * энэ нь preview-ийн `style="height;width"`-ийг орлох цорын ганц inline style.
 * Эх контейнерт `aria-busy` + шошго заавал (доорх SkeletonJobList … эсвэл өөрийн контейнер).
 */
export function Skeleton({ width, height, circle }: SkeletonProps) {
  return <span className={cx("hr-skel", circle && "hr-x-skel-circle")} style={{ width, height }} aria-hidden="true" />;
}

interface SkeletonGroupProps {
  /** Ачааллын шошго (`aria-label`): «Зар ачаалж байна» гэх мэт. */
  label?: string;
}

/** Контейнерийн a11y: role=status (aria-label хүчинтэй байх), aria-busy, шошго (Skeleton README). */
function busyProps(label: string) {
  return { role: "status", "aria-busy": true, "aria-label": label } as const;
}

export interface SkeletonJobListProps extends SkeletonGroupProps {
  /** Хэдэн JobCard-ийн хэлбэр (анхдагч 3). */
  count?: number;
  /** Картан дотор (`hr-card hr-joblist`, preview). Хуудасны жагсаалтад (artboard) `false`. */
  card?: boolean;
}

/** JobCard-ийн мөрүүдтэй ижил skeleton (`hr-joblist` > `hr-job`). */
export function SkeletonJobList({ count = 3, card = false, label = "Ачаалж байна" }: SkeletonJobListProps) {
  return (
    <div className={cx(card && "hr-card", "hr-joblist")} {...busyProps(label)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="hr-job" aria-hidden="true">
          <span className="hr-logo hr-skel hr-x-skel-logo" />
          <div className="hr-job__body">
            <Skeleton height={18} width="46%" />
            <Skeleton height={14} width="30%" />
            <Skeleton height={16} width="38%" />
            <Skeleton height={14} width="62%" />
            <div className="hr-x-skel-row">
              <Skeleton height={24} width={96} />
              <Skeleton height={24} width={120} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Тоон үзүүлэлтийн карт (самбар). */
export function SkeletonStat({ label = "Ачаалж байна" }: SkeletonGroupProps) {
  return (
    <div className="hr-card hr-x-skel-stat" {...busyProps(label)}>
      <Skeleton height={12} width="60%" />
      <Skeleton height={28} width="40%" />
    </div>
  );
}

/** Avatar + 2 мөр: CandidateCard, мэдэгдлийн мөр. */
export function SkeletonItem({ label = "Ачаалж байна" }: SkeletonGroupProps) {
  return (
    <div className="hr-card hr-x-skel-item" {...busyProps(label)}>
      <Skeleton width={44} height={44} circle />
      <div className="hr-x-skel-item__body">
        <Skeleton height={14} width="70%" />
        <Skeleton height={12} width="45%" />
      </div>
    </div>
  );
}
