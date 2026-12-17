/**
 * Mock handler-ийг зөвхөн production биш орчинд ачаална. NEXT_PUBLIC_ENV build үед орлогддог тул
 * production build-д нөхцөл тогтмол болж, mock код (fixtures) bundle-д орохгүй.
 */
export type MockHandler = (request: Request, apiPath: string) => Promise<Response>;

export async function loadMockHandler(): Promise<MockHandler> {
  if (process.env.NEXT_PUBLIC_ENV === "production") {
    throw new Error("Production орчинд mock ашиглахгүй (API_LIVE_ENDPOINTS-ийг шалгана уу).");
  }
  const { handleMock } = await import("@/mocks/handler");
  return handleMock;
}
