/** `npm exec --package=@stoplight/prism-cli` дотроос ажиллаж, Prism-ийн эхлэх файлын замыг хэвлэнэ (contract-proxy.ts). */
import { existsSync } from "node:fs";
import path from "node:path";

const entries = process.env.PATH.split(path.delimiter).map((bin) => path.join(bin, "../@stoplight/prism-cli/dist/index.js"));
process.stdout.write(entries.find((entry) => existsSync(entry)) ?? "");
