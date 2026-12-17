import { adminRoutes } from "./admin";
import { authRoutes } from "./auth";
import { employerRoutes } from "./employer";
import { publicRoutes } from "./public";
import { seekerRoutes } from "./seeker";
import type { MockRoutes } from "./types";

/** Гэрээний 60 үйлдэл бүрт нэг handler (src/lib/api/groups.ts-тэй тест тулгана). */
export const mockRoutes: MockRoutes = {
  ...publicRoutes,
  ...authRoutes,
  ...seekerRoutes,
  ...employerRoutes,
  ...adminRoutes,
};
