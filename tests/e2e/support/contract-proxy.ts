import { execSync, spawn } from "node:child_process";
import { createServer, request as httpRequest } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";

/** `package.json`-ийн `api:prism`-тэй ижил хувилбар. Хэдэн зуун дамжих сантай тул төслийн dependency болгоогүй. */
const PRISM = "@stoplight/prism-cli@5.16.0";

/** `E2E_LIVE=1`: бүх бүлэг live горимд (`API_LIVE_ENDPOINTS=*`), docs/GO-LIVE.md. */
export const LIVE = process.env.E2E_LIVE === "1";

export interface ContractProxy {
  /** Frontend-ийн `API_BASE_URL`. */
  url: string;
  /** Одоогийн тестийн backend (`http://localhost:<порт>`). */
  target: string;
  /** Өмнөх дуудлагаас хойш гарсан гэрээний зөрчил. */
  violations(): string[];
  stop(): Promise<void>;
}

/** Prism-ийг npm-ийн кэшид суулгаж, эхлэх файлын замыг өгнө (global-setup). `node`-оор шууд асаавал PID нь тодорхой. */
export function installPrism(): string {
  const print = "node -p process.env.PATH.split(require('path').delimiter)[0]";
  const bin = execSync(`npm exec --yes --ignore-scripts --package=${PRISM} -c "${print}"`, { encoding: "utf8" }).trim();
  return path.join(bin, "../@stoplight/prism-cli/dist/index.js");
}

/**
 * Prism-ийн proxy горим: хүсэлт, хариу бүрийг `contracts/openapi.yaml`-тай тулгаж, зөрвөл алдаа буцаана (`--errors`).
 * Worker бүрт нэг Prism. Тест бүрийн backend өөр порттой тул ард нь `target` руу дамжуулагч тавина.
 */
export async function startContractProxy(entry: string): Promise<ContractProxy> {
  const proxy: ContractProxy = { url: "", target: "", violations: () => [], stop: async () => {} };
  const forwarder = createServer((incoming, reply) => {
    const outgoing = httpRequest(new URL("/api/v1" + incoming.url, proxy.target), { method: incoming.method, headers: incoming.headers }, (response) => {
      reply.writeHead(response.statusCode!, response.rawHeaders);
      response.pipe(reply);
    });
    outgoing.on("error", () => reply.destroy());
    incoming.pipe(outgoing);
  });
  await new Promise<void>((resolve) => forwarder.listen(0, "127.0.0.1", resolve));
  const upstream = `http://127.0.0.1:${(forwarder.address() as AddressInfo).port}`;
  // Порт 0: чөлөөт портыг Prism өөрөө сонгож, логт бичнэ.
  const child = spawn(process.execPath, [entry, "proxy", "contracts/openapi.yaml", upstream, "--port", "0", "--errors"], { stdio: ["ignore", "pipe", "pipe"] });
  let log = "";
  child.stdout.on("data", (chunk) => (log += chunk));
  child.stderr.on("data", (chunk) => (log += chunk));
  const exited = new Promise<void>((resolve) => child.once("exit", () => resolve()));
  proxy.stop = async () => {
    child.kill();
    forwarder.closeAllConnections();
    forwarder.close();
    await exited;
  };
  proxy.violations = () => {
    const lines = log.split("\n").filter((line) => /violation|UNPROCESSABLE|NO_PATH|NO_METHOD|FetchError/i.test(line));
    log = "";
    return lines;
  };
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline && child.exitCode === null) {
    const address = /listening on (http:\/\/[\d.]+:\d+)/.exec(log)?.[1];
    if (address) return Object.assign(proxy, { url: address });
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  await proxy.stop();
  throw new Error("Prism асаагүй:\n" + log.slice(-2_000));
}
