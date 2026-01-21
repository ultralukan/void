import { PrismaClient } from "@prisma/client";

/**
 * Prisma Database Client Singleton
 * Ensures a single connection instance across the application.
 */
export const prisma = new PrismaClient();

// Optional: Graceful shutdown
process.on("beforeExit", async () => {
    await prisma.$disconnect();
});
