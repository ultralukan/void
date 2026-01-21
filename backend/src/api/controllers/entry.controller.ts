import { Request, Response } from "express";
import { prisma } from "../../core/database.js";
import { aiService } from "../../services/ai.js";
import { cryptoService } from "../../core/crypto.js";
import { CreateEntrySchema, UserIdParamLegacySchema } from "../schemas/api.schemas.js";
import { analysisQueue } from "../../core/queues.js";

/**
 * Entry Controller
 */

export const getEntries = async (req: Request, res: Response) => {
    try {
        const { userId: uid } = UserIdParamLegacySchema.parse(req.params);
        const isAll = req.query.all === 'true';
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const tzOffset = parseInt(req.query.tz as string) || 0;

        const { from, to } = req.query;
        const fromDateUTC = from ? new Date(new Date(from as string).getTime() + tzOffset * 60 * 1000) : null;
        const toDateUTC = to ? new Date(new Date(to as string).getTime() + (24 * 60 * 60 * 1000) + tzOffset * 60 * 1000) : null;

        const where: any = { userId: uid };
        if (fromDateUTC || toDateUTC) {
            const dateFilter: any = {};
            if (fromDateUTC) dateFilter.gte = fromDateUTC;
            if (toDateUTC) dateFilter.lt = toDateUTC;
            where.createdAt = dateFilter;
        } else if (!isAll && page === 1) {
            if (!req.query.page) {
                const now = new Date();
                const userNow = new Date(now.getTime() - tzOffset * 60 * 1000);
                const startOfDayUTC = new Date(Date.UTC(userNow.getUTCFullYear(), userNow.getUTCMonth(), userNow.getUTCDate()));
                const startOfDayInUTC = new Date(startOfDayUTC.getTime() + tzOffset * 60 * 1000);
                const endOfDayInUTC = new Date(startOfDayInUTC.getTime() + 24 * 60 * 60 * 1000);
                where.createdAt = { gte: startOfDayInUTC, lt: endOfDayInUTC };
            }
        }

        const entries = await prisma.entry.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take: limit,
            skip: (page - 1) * limit
        });

        res.json(entries.map(e => ({
            ...e,
            userId: e.userId.toString(),
            text: cryptoService.decrypt(e.text),
            aiReply: e.aiReply ? cryptoService.decrypt(e.aiReply) : null
        })));
    } catch (error) {
        res.status(400).json({ error: "Ошибка получения истории" });
    }
};

export const createEntry = async (req: Request, res: Response) => {
    try {
        const { userId: uid, text } = CreateEntrySchema.parse(req.body);

        const user = await prisma.user.findUnique({ where: { id: uid } });
        if (!user) return res.status(404).json({ error: "Пользователь не найден" });

        const tzOffset = parseInt(req.body.tz as string) || parseInt(req.query.tz as string) || 0;
        const now = new Date();
        const userNow = new Date(now.getTime() - tzOffset * 60 * 1000);
        const userTodayStr = userNow.toISOString().split('T')[0];

        const startOfDayUTC = new Date(Date.UTC(userNow.getUTCFullYear(), userNow.getUTCMonth(), userNow.getUTCDate()));
        const startOfDay = new Date(startOfDayUTC.getTime() + tzOffset * 60 * 1000);
        const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

        const currentEntriesCount = await prisma.entry.count({
            where: { userId: uid, createdAt: { gte: startOfDay, lt: endOfDay } }
        });

        const maxStorage = user.isPremium ? 10 : 1;
        if (currentEntriesCount >= maxStorage) {
            return res.status(403).json({ error: user.isPremium ? "JOURNAL_LIMIT_PREMIUM" : "JOURNAL_LIMIT_FREE" });
        }

        let dailyAiCount = user.dailyAiCount || 0;
        const lastUpdateStr = user.lastAiUpdateAt ?
            new Date(new Date(user.lastAiUpdateAt).getTime() - tzOffset * 60 * 1000).toISOString().split('T')[0] : "";

        if (lastUpdateStr !== userTodayStr) dailyAiCount = 0;

        const maxAiRequests = user.isPremium ? 15 : 2;
        if (dailyAiCount >= maxAiRequests) {
            return res.status(403).json({ error: "AI_LIMIT_REACHED" });
        }

        const encryptedText = cryptoService.encrypt(text);

        const analysis = await aiService.analyzeDailyEntry(text, user.languageCode || "ru", user.isPremium);

        const savedEntry = await prisma.entry.create({
            data: {
                userId: uid,
                text: encryptedText,
                mood: analysis.mood || 50,
                energy: analysis.energy || 50,
                stress: analysis.stress || 50,
                vibe: analysis.vibe || "Neutral",
                aiReply: analysis.reply ? cryptoService.encrypt(analysis.reply) : null
            }
        });

        const lastEntry = await prisma.entry.findFirst({
            where: { userId: uid, id: { not: savedEntry.id } },
            orderBy: { createdAt: 'desc' }
        });

        let newStreak = user.syncStreak;
        if (lastEntry) {
            const lastEntryDate = new Date(new Date(lastEntry.createdAt).getTime() - tzOffset * 60 * 1000);
            const lastEntryStr = lastEntryDate.toISOString().split('T')[0];
            const yesterday = new Date(userNow);
            yesterday.setDate(userNow.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            if (lastEntryStr === yesterdayStr) newStreak += 1;
            else if (lastEntryStr !== userTodayStr) newStreak = 1;
        } else {
            newStreak = 1;
        }

        const xpEarned = 25;
        await prisma.user.update({
            where: { id: uid },
            data: {
                syncStreak: newStreak,
                lastSyncAt: now,
                xp: { increment: xpEarned },
                level: Math.floor((Number(user.xp || 0) + xpEarned) / 100) + 1,
                lastAiUpdateAt: now,
                dailyAiCount: (lastUpdateStr === userTodayStr) ? (user.dailyAiCount + 1) : 1
            }
        });

        res.json({
            ...savedEntry,
            userId: savedEntry.userId.toString(),
            text,
            aiReply: analysis.reply,
            xpEarned
        });
    } catch (error) {
        console.error("[EntryController] Write failure:", error);
        res.status(500).json({ error: "Ошибка нейронной записи" });
    }
};

export const deleteEntry = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = (req.query.userId as string);
        if (!userId) return res.status(400).json({ error: "MISSING_USER_ID" });

        const entry = await prisma.entry.findUnique({ where: { id: id as string } });
        if (!entry || entry.userId.toString() !== userId) return res.status(404).json({ error: "ENTRY_NOT_FOUND" });

        const DELETION_WINDOW_MS = 5 * 60 * 1000;
        if (Date.now() - new Date(entry.createdAt).getTime() > DELETION_WINDOW_MS) {
            return res.status(403).json({ error: "DELETE_WINDOW_EXPIRED" });
        }

        await prisma.$transaction([
            prisma.entry.delete({ where: { id: id as string } }),
            prisma.user.update({
                where: { id: BigInt(userId) },
                data: { xp: { decrement: 25 } }
            })
        ]);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: "Ошибка деактивации" });
    }
};

export const getHeatmap = async (req: Request, res: Response) => {
    try {
        const { userId: uid } = UserIdParamLegacySchema.parse(req.params);
        const { tz, from, to } = req.query;
        const tzOffset = parseInt(tz as string) || 0;
        const fromDateUTC = from ? new Date(new Date(from as string).getTime() + tzOffset * 60 * 1000) : null;
        const toDateUTC = to ? new Date(new Date(to as string).getTime() + (24 * 60 * 60 * 1000) + tzOffset * 60 * 1000) : null;

        const dateFilter: any = {};
        if (fromDateUTC) dateFilter.gte = fromDateUTC;
        if (toDateUTC) dateFilter.lt = toDateUTC;

        const entries = await prisma.entry.findMany({
            where: { userId: uid, ...(fromDateUTC || toDateUTC ? { createdAt: dateFilter } : {}) },
            select: { createdAt: true }
        });

        const habitLogs = await prisma.habitLog.findMany({
            where: { userId: uid, status: 'COMPLETED', ...(fromDateUTC || toDateUTC ? { createdAt: dateFilter } : {}) },
            select: { createdAt: true }
        });

        const densityMap = new Map<string, { habitCount: number; hasEntry: boolean }>();
        entries.forEach(e => {
            const dateKey = new Date(new Date(e.createdAt).getTime() - tzOffset * 60 * 1000).toISOString().split('T')[0];
            const current = densityMap.get(dateKey) || { habitCount: 0, hasEntry: false };
            densityMap.set(dateKey, { ...current, hasEntry: true });
        });

        habitLogs.forEach(h => {
            const dateKey = new Date(new Date(h.createdAt).getTime() - tzOffset * 60 * 1000).toISOString().split('T')[0];
            const current = densityMap.get(dateKey) || { habitCount: 0, hasEntry: false };
            densityMap.set(dateKey, { ...current, habitCount: current.habitCount + 1 });
        });

        res.json(Array.from(densityMap.entries()).map(([date, data]) => ({
            date,
            value: Math.min(100, data.habitCount * 20),
            hasEntry: data.hasEntry
        })));
    } catch (error) {
        res.status(400).json({ error: "Ошибка загрузки карты" });
    }
};
