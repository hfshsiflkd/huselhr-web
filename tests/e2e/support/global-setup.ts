import { installPrism, LIVE } from "./contract-proxy";
import { assertE2eBuild } from "./server";

export default function globalSetup() {
  assertE2eBuild();
  // Worker-ууд process.env-ийг өвлөнө.
  if (LIVE) process.env.E2E_PRISM = installPrism();
}
