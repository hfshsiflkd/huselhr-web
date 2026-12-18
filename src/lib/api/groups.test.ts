// @vitest-environment node
/** groups.ts ↔ contracts/openapi.yaml ↔ mock handler: endpoint бүр бүлэгтэй, handler-тэй. */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import YAML from "yaml";
import { mockRoutes } from "@/mocks/handlers";
import { API_GROUPS, API_OPERATIONS, matchOperation, pathExists } from "./groups";

type Operation = { tags?: string[]; security?: Record<string, unknown>[] };
const openapi = YAML.parse(readFileSync(path.resolve(process.cwd(), "contracts/openapi.yaml"), "utf8")) as { paths: Record<string, Record<string, Operation>> };
const METHODS = ["get", "post", "put", "patch", "delete"];
const contractOps = Object.entries(openapi.paths).flatMap(([p, item]) =>
  METHODS.filter((m) => item[m]).map((m) => ({ key: `${m.toUpperCase()} ${p}`, op: item[m] })),
);

describe("API бүлгүүд", () => {
  it("гэрээний үйлдлүүд ба groups.ts тэнцүү (67)", () => {
    expect(API_OPERATIONS.map((op) => `${op.method} ${op.path}`).sort()).toEqual(contractOps.map((op) => op.key).sort());
    expect(API_OPERATIONS).toHaveLength(67);
  });

  it("бүлэг нь гэрээний tag-тай ижил, 15 бүлэг бүгд ашиглагдана", () => {
    for (const operation of API_OPERATIONS) {
      const contract = contractOps.find((op) => op.key === `${operation.method} ${operation.path}`)!;
      expect(contract.op.tags, operation.path).toEqual([operation.group]);
    }
    expect(new Set(API_OPERATIONS.map((op) => op.group))).toEqual(new Set(API_GROUPS));
  });

  it("public (cookie дамжуулахгүй) үйлдэл гэрээнд нэвтрэлтгүй", () => {
    for (const operation of API_OPERATIONS.filter((op) => op.access === "public")) {
      const contract = contractOps.find((op) => op.key === `${operation.method} ${operation.path}`)!;
      expect(contract.op.security, operation.path).toEqual([]);
    }
  });

  it("mock handler үйлдэл бүрт яг нэг", () => {
    expect(Object.keys(mockRoutes).sort()).toEqual(API_OPERATIONS.map((op) => `${op.method} ${op.path}`).sort());
  });

  it("matchOperation: тогтмол сегмент параметрээс давуу, URL decode", () => {
    expect(matchOperation("GET", "/companies/featured")?.operation.path).toBe("/companies/featured");
    expect(matchOperation("get", "/companies/%D0%B1%D0%BD")?.params).toEqual({ slug: "бн" });
    expect(matchOperation("GET", "/jobs/12/similar")?.params).toEqual({ id: "12" });
    expect(matchOperation("DELETE", "/jobs")).toBeNull();
    expect(pathExists("/jobs")).toBe(true);
    expect(pathExists("/nope")).toBe(false);
  });
});
