/**
 * Холбоос одоогийн хуудсанд хамаарах эсэх. `/` зөвхөн яг таарахад, бусад нь дэд хаягтайгаа хамт
 * (`/employer` нь `/employer/jobs` дээр идэвхгүй: илүү нарийн холбоос байвал тэр нь идэвхтэй болно).
 */
export function isCurrentPath(pathname: string | null, href: string, siblings: string[] = []): boolean {
  if (!pathname) return false;
  const path = href.split(/[?#]/)[0];
  if (path === "/") return pathname === "/";
  if (pathname === path) return true;
  if (!pathname.startsWith(`${path}/`)) return false;
  // Илүү урт (нарийн) ах дүү холбоос таарвал энэ нь идэвхгүй.
  return !siblings.some((other) => other !== path && other.startsWith(`${path}/`) && pathname.startsWith(other));
}
