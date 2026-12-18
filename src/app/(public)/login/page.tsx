import { Suspense } from "react";
import { LoginPage } from "@/components/auth/LoginPage";
export const metadata = { title: "Нэвтэрнэ үү", robots: { index: false } };
export default function Page() {
  return (
    <Suspense>
      <LoginPage />
    </Suspense>
  );
}
