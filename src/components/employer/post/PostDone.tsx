import { CircleCheck, Plus } from "lucide-react";
import { useAuth } from "@/components/auth/context";
import { CheckList } from "@/components/pages/CheckList";
import { focusOnMount } from "@/components/pages/focusOnMount";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { SubmittedJob } from "./JobForm";
import s from "@/components/dashboard/Panel.module.css";

const REVIEW = "Зуучлалын ажилтан зарыг шалгаад 1 ажлын өдрийн дотор нийтэлнэ.";
const REVIEW_UNVERIFIED =
  "Зуучлалын ажилтан 1 ажлын өдрийн дотор тантай холбогдож байгууллагыг баталгаажуулна. Баталгаажсаны дараа зар нийтлэгдэнэ.";

/** Emp-PostDone. Фокус үр дүнгийн мэдэгдэл рүү шилжинэ. */
export function PostDone({ job, again }: { job: SubmittedJob; again: () => void }) {
  const verified = useAuth()?.user?.org?.verificationStatus === "verified";
  return (
    <section className={"hr-card " + s.pad}>
      <h1 className="hr-sr">Захиалга илгээгдлээ</h1>
      <div ref={focusOnMount} tabIndex={-1} className={s.focusTarget}>
        <Notice tone="ok" icon={CircleCheck} iconSize={20} title="Захиалгыг хүлээн авлаа" role="status">
          «{job.title}» · Захиалгын код: <b>{job.orderCode}</b>. Зарын төлөв, ирсэн өргөдлийг «Ажлын зарууд» хэсгээс харна.
        </Notice>
      </div>
      <h2 className={"subhead " + s.mt24}>Дараагийн алхам</h2>
      <div className={s.mt8}>
        <CheckList
          items={[
            verified ? REVIEW : REVIEW_UNVERIFIED,
            "Зар нийтлэгдсэн өдрөөс 30 хоног хүчинтэй. 7 хоног бүр имэйлээр явцыг мэдэгдэнэ.",
            "30 дахь хоногт ажилтнаа авсан эсэхийг тодруулна.",
          ]}
        />
      </div>
      <div className={s.actions + " " + s.mt24}>
        <ButtonLink href="/employer/jobs">Миний зарууд руу</ButtonLink>
        <Button variant="sec" icon={Plus} onClick={again}>
          Өөр зар оруулах
        </Button>
      </div>
    </section>
  );
}
