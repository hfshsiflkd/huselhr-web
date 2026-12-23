/**
 * Нэг дор зурдаг хуудас (`/`, `/me`, `/employer`) серверийн өгөгдлийг хүлээх дээд хугацаа. Үүнээс удаан бол хүрээг
 * skeleton-той шууд илгээж, үлдсэнийг дараа нь гүйцээнэ: backend удаан үед хэрэглэгч хоосон дэлгэц харахгүй (D-018).
 */
export const SERVER_BUDGET_MS = 1_000;

/** Хугацаандаа дууссан (амжилттай эсвэл алдаатай) бол `true`. Ажлыг зогсоохгүй. */
export async function withinBudget(work: Promise<unknown>, budget = SERVER_BUDGET_MS): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), budget);
  });
  const done = work.then(
    () => true,
    () => true,
  );
  try {
    return await Promise.race([done, late]);
  } finally {
    clearTimeout(timer);
  }
}
