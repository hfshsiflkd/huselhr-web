import { ErrorState } from "@/components/ui/ErrorState";
import { contactInfo } from "@/config/legal";

export interface SystemErrorProps {
  /** Next.js error boundary-ийн `retry`. */
  retry: () => void;
}

/**
 * Sys-500-ийн агуулга (`hr-empty--error`, `role="alert"`, `pri` «Дахин оролдох»). error.tsx ба global-error.tsx
 * хуваалцана. Функц prop авдаг тул зөвхөн Client Component-оос дуудна.
 */
export function SystemError({ retry }: SystemErrorProps) {
  return (
    <ErrorState
      level="page"
      headingLevel={1}
      alert
      title="Систем түр саатлаа"
      text={`Бид засаж байна. Хэдэн минутын дараа дахин оролдоно уу. Яаралтай бол ${contactInfo.phone} дугаарт залгана уу.`}
      onRetry={retry}
    />
  );
}
