/**
 * Mock handler-ийг зөвхөн production биш орчинд ачаална. NEXT_PUBLIC_ENV build үед тогтмол болж орлогддог тул
 * production build-д доорх салаа үхмэл код болж, `@/mocks/*` (fixtures) bundle-д орохгүй.
 * Үүнийг production build-ийн дараа `.next`-ээс fixture мөр хайж шалгасан (contracts/README.md).
 */
export type MockHandler = (request: Request, apiPath: string) => Promise<Response>;

export const loadMockHandler: () => Promise<MockHandler> =
  process.env.NEXT_PUBLIC_ENV === "production"
    ? async () => {
        throw new Error("Production орчинд mock ашиглахгүй (API_LIVE_ENDPOINTS-ийг шалгана уу).");
      }
    : async () => (await import("@/mocks/handler")).handleMock;
