import "dotenv/config";
import { defineConfig } from "prisma/config";

const directUrl =
  process.env["DIRECT_URL"] ??
  process.env["DATABASE_URL_UNPOOLED"] ??
  process.env["POSTGRES_URL_NON_POOLING"] ??
  process.env["DATABASE_URL"] ??
  process.env["POSTGRES_URL"] ??
  process.env["POSTGRES_PRISMA_URL"];

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: directUrl,
    shadowDatabaseUrl: process.env["SHADOW_DATABASE_URL"],
  },
});
