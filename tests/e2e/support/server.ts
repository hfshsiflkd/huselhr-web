import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import path from "node:path";

export const OTP_CODE = "135790";
/** Playwright, `npm run lighthouse` хоёул төслийн үндсэн хавтаснаас ажиллана. */
const root = process.cwd();

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "localhost", () => {
      const address = probe.address();
      probe.close(() => (address && typeof address === "object" ? resolve(address.port) : reject(new Error("Порт олдсонгүй"))));
    });
  });
}

/** `.next` нь `npm run e2e:build`-ийнх эсэх (энгийн build-д огноо, орчин өөр). */
export function assertE2eBuild() {
  const read = (name: string) => {
    try {
      return readFileSync(path.join(root, ".next", name), "utf8");
    } catch {
      return null;
    }
  };
  const id = read("BUILD_ID");
  if (!id || id !== read("E2E_BUILD_ID")) throw new Error("E2E build алга эсвэл хуучирсан. Эхлээд `npm run e2e:build` ажиллуулна уу.");
}

/** Бэлэн build дээр `next start`. Mock өгөгдөл сервер бүрт тусдаа тул тестүүд бие биедээ нөлөөлөхгүй. */
export async function startServer(env: Record<string, string> = {}) {
  const port = await freePort();
  const url = `http://localhost:${port}`;
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "localhost", "-p", String(port)], {
    cwd: root,
    env: {
      ...process.env,
      NEXT_PUBLIC_ENV: "staging",
      NODE_OPTIONS: "--require ./tests/e2e/support/shift-date.cjs",
      MOCK_OTP_CODE: OTP_CODE,
      ...env,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  child.stdout.on("data", (chunk) => (log += chunk));
  child.stderr.on("data", (chunk) => (log += chunk));
  const exited = new Promise<void>((resolve) => child.once("exit", () => resolve()));
  const stop = async () => {
    child.kill();
    await exited;
  };
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline && child.exitCode === null) {
    try {
      if ((await fetch(url + "/robots.txt")).ok) return { url, stop, log: () => log };
    } catch {
      // Сервер бэлэн болоогүй.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  await stop();
  throw new Error("Сервер асаагүй:\n" + log);
}
