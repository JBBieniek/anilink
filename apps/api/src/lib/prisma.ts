import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/prisma/client.js";

// Database URL from environment or default to file-based SQLite
const dbUrl = process.env.DATABASE_URL || "file:./prisma/dev.db";

// Create Prisma adapter with libsql
const adapter = new PrismaLibSql({
  url: dbUrl,
});

// Create singleton instance
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
