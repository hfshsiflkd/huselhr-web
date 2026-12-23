/** Хуудасны кодоос өмнө нэг удаа ажиллана (Next.js `instrumentation-client`). */
import { config } from "zod/v4/core";

// Zod шалгалтаа хурдасгах гэж `new Function`-ийг туршдаг. CSP `eval` хориглодог тул огт оролдуулахгүй (D-018).
config({ jitless: true });
