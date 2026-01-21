import { Request, Response } from "express";
import { prisma } from "../../core/database.js";
import { UserIdParamSchema, SyncSchema } from "../schemas/api.schemas.js";
import { profilerService } from "../../services/profiler.js";
import { systemService } from "../../services/system.js";

/**
 * USER CONTROLLER (REFACTORED FOR HIGH-LOAD)
 * - Persisted metrics: stability, archetype, indexScore are now event-driven.
 * - Instant profile retrieval without expensive on-the-fly calculations.
 */

export const getUser = async (req: Request, res: Response) => {
    try {
        const { id: userId } = UserIdParamSchema.parse(req.params);

        let user = await prisma.user.findUnique({
            where: { id: userId }
        });

        // 1. Initial Onboarding Logic (Legacy compatibility)
        if (!user) {
            user = await prisma.user.create({
                data: {
                    id: userId,
                    firstName: "Seeker",
                    archetype: "Voyager",
                    stability: 70,
                    shards: 100,
                    level: 1,
                    xp: 0
                }
            });
        }

        // 2. FETCH PERSISTED ANALYTICS (Instant)
        const rawQuote = await systemService.getDailyQuote();

        // Localization Logic
        const isRu = (user.languageCode || 'ru') === 'ru';
        const dailyQuote = {
            text: isRu ? rawQuote.text : (rawQuote.text_en || rawQuote.text),
            author: isRu ? rawQuote.author : (rawQuote.author_en || rawQuote.author),
            tag: rawQuote.tag || 'NEUTRAL'
        };

        res.json({
            ...user,
            userId: user.id.toString(),
            dailyQuote
        });
    } catch (error) {
        console.error("[UserController] Identity retrieval failure:", error);
        res.status(400).json({ error: "Ошибка идентификации личности" });
    }
};

export const syncUser = async (req: Request, res: Response) => {
    try {
        const { userId: uid } = SyncSchema.parse(req.body);
        const tzOffset = parseInt((req.body.tz || req.query.tz) as string) || 0;
        const now = new Date();
        const userNow = new Date(now.getTime() - tzOffset * 60 * 1000);

        const user = await prisma.user.findUnique({ where: { id: uid } });
        if (!user) return res.status(404).json({ error: "Личность не найдена в базе" });

        const tzName = (req.body.tzName as string) || (req.query.tzName as string) || user.timezone || 'Europe/Moscow';

        await prisma.user.update({
            where: { id: uid },
            data: {
                lastSyncAt: now,
                timezone: tzName
            }
        });

        res.json({
            success: true,
            streak: user.syncStreak
        });
    } catch (error) {
        res.status(400).json({ error: "Синхронизация прервана" });
    }
};

export const getSummaries = async (req: Request, res: Response) => {
    try {
        const { id: userId } = UserIdParamSchema.parse(req.params);

        const summaries = await prisma.summary.findMany({
            where: { userId },
            orderBy: { startDate: "desc" }
        });

        res.json(summaries.map(s => ({
            ...s,
            userId: s.userId.toString()
        })));
    } catch (error) {
        res.status(400).json({ error: "Не удалось загрузить нейро-отчеты" });
    }
};
