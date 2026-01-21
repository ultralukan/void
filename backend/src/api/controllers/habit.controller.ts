import { Request, Response } from "express";
import { prisma } from "../../core/database.js";
import { UserIdParamLegacySchema, ToggleHabitSchema, CreateHabitSchema, ReorderHabitsSchema } from "../schemas/api.schemas.js";
import { z } from "zod";
import { profilerService } from "../../services/profiler.js";

export const getHabits = async (req: Request, res: Response) => {
    try {
        const { userId: uid } = UserIdParamLegacySchema.parse(req.params);
        const { date, tz } = req.query;
        const tzOffset = parseInt(tz as string) || 0;

        let targetDate: Date;

        if (date) {
            // Parse YYYY-MM-DD in user's timezone context
            const [year, month, day] = (date as string).split('-').map(Number);
            // Create date at midnight in user's timezone, then convert to UTC
            targetDate = new Date(Date.UTC(year, month - 1, day));
            // Adjust for timezone offset to get the correct UTC time
            targetDate = new Date(targetDate.getTime() + tzOffset * 60 * 1000);
        } else {
            // Calculate "today" in user's timezone
            const now = new Date();
            const userNow = new Date(now.getTime() - tzOffset * 60 * 1000);
            targetDate = new Date(Date.UTC(userNow.getUTCFullYear(), userNow.getUTCMonth(), userNow.getUTCDate()));
            targetDate = new Date(targetDate.getTime() + tzOffset * 60 * 1000);
        }

        const nextDate = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);

        // Get the actual day of the week in the user's timezone context
        const userFacingDate = new Date(targetDate.getTime() - tzOffset * 60 * 1000);
        const dayNum = userFacingDate.getUTCDay() === 0 ? 7 : userFacingDate.getUTCDay();
        const dayStr = dayNum.toString();

        const allHabits = await prisma.habit.findMany({
            where: {
                userId: uid,
                createdAt: { lte: nextDate }, // Must be created before or on the target date
                OR: [
                    { archivedAt: null },
                    { archivedAt: { gt: targetDate } }
                ]
            },
            orderBy: {
                sortOrder: 'asc'
            },
            include: {
                logs: {
                    where: {
                        createdAt: {
                            gte: targetDate,
                            lt: nextDate
                        }
                    }
                }
            }
        });

        res.json(allHabits.filter((h: any) => {
            const days = (h.daysOfWeek as string).split(',');
            return days.includes(dayStr);
        }).map((h: any) => ({
            id: h.id,
            title: h.title,
            category: h.category,
            reward: h.reward,
            completed: h.logs.some((l: any) => l.status === "COMPLETED"),
            skipped: h.logs.some((l: any) => l.status === "SKIPPED"),
            daysOfWeek: h.daysOfWeek
        })));
    } catch (error) {
        console.error("getHabits error:", error);
        res.status(400).json({ error: "Invalid request parameters" });
    }
};

export const createHabit = async (req: Request, res: Response) => {
    try {
        const { userId: uid, title, category } = CreateHabitSchema.parse(req.body);

        const user = await prisma.user.findUnique({ where: { id: uid } });
        if (!user) return res.status(404).json({ error: "User not found" });

        const maxHabitsPerCategory = user.isPremium ? 10 : 1;

        const habitsInCategory = await prisma.habit.count({
            where: {
                userId: uid,
                isActive: true,
                category
            }
        });

        if (habitsInCategory >= maxHabitsPerCategory) {
            const errorCode = user.isPremium ? "LIMIT_REACHED_PREMIUM" : "LIMIT_REACHED_FREE";
            return res.status(403).json({ error: errorCode });
        }

        const habit = await prisma.habit.create({
            data: {
                userId: uid,
                title,
                category,
                reward: 10,
                isSystem: false,
                daysOfWeek: (req.body as any).daysOfWeek || "1,2,3,4,5,6,7"
            }
        });

        res.json({
            id: habit.id,
            title: habit.title,
            category: habit.category,
            reward: habit.reward,
            completed: false,
            skipped: false
        });
    } catch (error) {
        res.status(400).json({ error: "Ошибка нейронного синтеза" });
    }
};

export const deleteHabit = async (req: Request, res: Response) => {
    try {
        const { id: habitId } = z.object({ id: z.string() }).parse(req.params);

        // Archive rather than delete
        await prisma.habit.update({
            where: { id: habitId },
            data: {
                isActive: false,
                archivedAt: new Date()
            }
        });

        res.json({ success: true });
    } catch (error) {
        res.status(400).json({ error: "Ошибка деконструкции" });
    }
};

export const toggleHabit = async (req: Request, res: Response) => {
    try {
        const { userId: uid, habitId, status } = ToggleHabitSchema.parse(req.body);

        const habit = await prisma.habit.findUnique({ where: { id: habitId } });
        if (!habit) return res.status(404).json({ error: "Осколок не найден" });

        const { date, tz } = req.body;
        const tzOffset = parseInt(tz as string) || 0;

        let targetDate: Date;
        if (date) {
            const [year, month, day] = (date as string).split('-').map(Number);
            targetDate = new Date(Date.UTC(year, month - 1, day));
            targetDate = new Date(targetDate.getTime() + tzOffset * 60 * 1000);
        } else {
            const now = new Date();
            const userNow = new Date(now.getTime() - tzOffset * 60 * 1000);
            targetDate = new Date(Date.UTC(userNow.getUTCFullYear(), userNow.getUTCMonth(), userNow.getUTCDate()));
            targetDate = new Date(targetDate.getTime() + tzOffset * 60 * 1000);
        }

        const nextDate = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);

        const existingLog = await prisma.habitLog.findFirst({
            where: {
                habitId,
                createdAt: {
                    gte: targetDate,
                    lt: nextDate
                }
            }
        });

        const now = new Date();
        const userNow = new Date(now.getTime() - tzOffset * 60 * 1000);
        const userTodayDate = new Date(Date.UTC(userNow.getUTCFullYear(), userNow.getUTCMonth(), userNow.getUTCDate()));
        const todayAtUserUTC = new Date(userTodayDate.getTime() + tzOffset * 60 * 1000);

        const isFuture = targetDate.getTime() > todayAtUserUTC.getTime();
        if (isFuture) {
            return res.status(403).json({ error: "Будущее заблокировано для изменений" });
        }

        const user = await prisma.user.findUnique({ where: { id: uid } });
        if (!user) return res.status(404).json({ error: "User not found" });

        if (existingLog) {
            // If we are toggling the SAME status, delete the log (uncheck)
            // If we are toggling DIFFERENT status (e.g. from completed to skipped), update it
            if ((existingLog as any).status === status) {
                await prisma.habitLog.delete({ where: { id: existingLog.id } });

                // Revert rewards
                if ((existingLog as any).status === "COMPLETED") {
                    await prisma.user.update({
                        where: { id: uid },
                        data: {
                            shards: { decrement: habit.reward },
                            xp: { decrement: habit.reward },
                            stability: { decrement: 1 }
                        }
                    });
                }
                return res.json({ completed: false, skipped: false });
            } else {
                // Update status (e.g. COMPLETED -> SKIPPED)
                await prisma.habitLog.update({
                    where: { id: existingLog.id },
                    data: { status }
                });

                // Adjust rewards
                if (status === "SKIPPED" && (existingLog as any).status === "COMPLETED") {
                    await prisma.user.update({
                        where: { id: uid },
                        data: {
                            shards: { decrement: habit.reward },
                            xp: { decrement: habit.reward },
                            stability: { decrement: 1 }
                        }
                    });
                } else if (status === "COMPLETED" && (existingLog as any).status === "SKIPPED") {
                    await prisma.user.update({
                        where: { id: uid },
                        data: {
                            // shards removed
                            xp: { increment: habit.reward },
                            stability: { increment: 1 }
                        }
                    });
                }
                return res.json({ completed: status === "COMPLETED", skipped: status === "SKIPPED" });
            }
        } else {
            // Create new log
            await prisma.habitLog.create({
                data: {
                    userId: uid,
                    habitId,
                    status,
                    createdAt: targetDate > new Date() ? new Date() : targetDate
                }
            });

            if (status === "COMPLETED") {
                await prisma.user.update({
                    where: { id: uid },
                    data: {
                        // shards removed
                        xp: { increment: habit.reward },
                        stability: { increment: 1 }
                    }
                });
            }

            const result = {
                completed: status === "COMPLETED",
                skipped: status === "SKIPPED"
            };

            // Trigger stats recalculation
            await profilerService.updateStats(uid, prisma, tzOffset);

            return res.json(result);
        }
    } catch (error) {
        console.error("toggleHabit error:", error);
        res.status(400).json({ error: "Действие отклонено ядром" });
    }
};

export const reorderHabits = async (req: Request, res: Response) => {
    try {
        const { userId: uid, habitIds } = ReorderHabitsSchema.parse(req.body);

        // Perform updates in a transaction
        await prisma.$transaction(
            habitIds.map((id, index) =>
                prisma.habit.update({
                    where: { id, userId: uid },
                    data: { sortOrder: index }
                })
            )
        );

        res.json({ success: true });
    } catch (error) {
        console.error("reorderHabits error:", error);
        res.status(400).json({ error: "Ошибка переупорядочивания" });
    }
};
export const getHabitLogs = async (req: Request, res: Response) => {
    try {
        const { userId: uid } = UserIdParamLegacySchema.parse(req.params);
        const { from, to, tz } = req.query;
        const tzOffset = parseInt(tz as string) || 0;
        const fromDateUTC = from ? new Date(new Date(from as string).getTime() + tzOffset * 60 * 1000) : null;
        const toDateUTC = to ? new Date(new Date(to as string).getTime() + (24 * 60 * 60 * 1000) + tzOffset * 60 * 1000) : null;

        const where: any = { userId: uid };
        if (fromDateUTC || toDateUTC) {
            where.createdAt = {};
            if (fromDateUTC) where.createdAt.gte = fromDateUTC;
            if (toDateUTC) where.createdAt.lt = toDateUTC;
        }

        const logs = await prisma.habitLog.findMany({
            where,
            orderBy: { createdAt: 'desc' }
        });

        res.json(logs.map(l => ({
            ...l,
            userId: l.userId.toString()
        })));
    } catch (error) {
        console.error("getHabitLogs error:", error);
        res.status(400).json({ error: "Не удалось загрузить логи привычек" });
    }
};
