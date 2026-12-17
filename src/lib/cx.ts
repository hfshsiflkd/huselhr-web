/** Худал утгуудыг алгасаж классын нэрсийг нэг мөр болгоно. */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
