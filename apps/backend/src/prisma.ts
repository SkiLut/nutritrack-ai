import { PrismaClient } from "@prisma/client";
import { config } from "./config.js";

declare global {
  // eslint-disable-next-line no-var
  var __nutritrackPrisma: PrismaClient | undefined;
}

export const prisma =
  globalThis.__nutritrackPrisma ??
  new PrismaClient({
    log: config.env === "development" ? ["warn", "error"] : ["error"],
  });

if (config.env !== "production") {
  globalThis.__nutritrackPrisma = prisma;
}
