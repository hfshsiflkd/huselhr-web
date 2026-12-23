/**
 * E2E-ийн «одоо»: fixture-ийн өдөр (2026-12-17) 10:00, Улаанбаатар. Цаг хэвийн урсана.
 * Огноо, «Өнөөдөр», «2 цаг өмнө» artboard-тай таарч, дэлгэцийн зураг өдөр бүр өөрчлөгдөхгүй.
 * Серверт `NODE_OPTIONS=--require`, browser-т `addInitScript`-ээр ачаална.
 */
(() => {
  const RealDate = Date;
  const offset = RealDate.UTC(2026, 11, 17, 2) - RealDate.now();
  const now = () => RealDate.now() + offset;
  globalThis.Date = new Proxy(RealDate, {
    construct: (target, args, self) => Reflect.construct(target, args.length ? args : [now()], self),
    apply: () => new RealDate(now()).toString(),
    get: (target, key) => (key === "now" ? now : Reflect.get(target, key)),
  });
})();
