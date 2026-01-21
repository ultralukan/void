import { Context, NextFunction } from "grammy";
import { prisma } from "../../core/database.js";
import { CONFIG } from "../../core/config.js";

const userRateLimits = new Map<number, number>();

/**
 * Pulse Gatekeeper Middleware
 * Handles security: bans and rate limiting.
 */
export async function gatekeeper(ctx: Context, next: NextFunction) {
    if (!ctx.from) return next();
    const userId = ctx.from.id;

    // 1. Check if user is banned
    const user = await prisma.user.findUnique({
        where: { id: BigInt(userId) },
        select: { isBanned: true }
    });

    if (user?.isBanned) {
        // Silently ignore banned users
        return;
    }

    // 2. Global Rate Limiting
    const now = Date.now();
    const lastSeen = userRateLimits.get(userId) || 0;

    if (now - lastSeen < CONFIG.USER.COOLDOWN_MS && userId !== CONFIG.TELEGRAM.ADMIN_ID) {
        // Prevent command spamming
        return;
    }

    userRateLimits.set(userId, now);

    return next();
}
