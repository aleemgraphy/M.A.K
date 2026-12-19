import "server-only";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createPrismaClient() {
  const connectionString =
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.POSTGRES_PRISMA_URL ??
    process.env.DATABASE_URL_UNPOOLED ??
    process.env.POSTGRES_URL_NON_POOLING;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not configured. Add your Neon connection string to the Vercel project's Environment Variables and redeploy.",
    );
  }

  const adapter = /neon\.tech/i.test(connectionString)
    ? new PrismaNeon({ connectionString })
    : new PrismaPg({ connectionString });

  return new PrismaClient({ adapter });
}

type PrismaSingleton = ReturnType<typeof createPrismaClient>;

const globalForPrisma = globalThis as unknown as {
  __makPrisma?: PrismaSingleton;
};

function getPrismaClient() {
  if (!globalForPrisma.__makPrisma) {
    globalForPrisma.__makPrisma = createPrismaClient();
  }
  return globalForPrisma.__makPrisma;
}

/**
 * Lazy proxy: importing this module during `next build` must not require a
 * live database. The real client is created on the first query at runtime.
 */
export const prisma = new Proxy({} as PrismaSingleton, {
  get(_target, property) {
    const client = getPrismaClient();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
