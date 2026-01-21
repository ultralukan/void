import { prisma } from "../core/database.js";
import { aiService, WeeklyAnalysis, MonthlyAnalysis } from "./ai.js";
import { notifyService } from "./notify.service.js";
import { cryptoService } from "../core/crypto.js";

/**
 * SynthService
 */
class SynthService {
    /**
     * Checks if a new summary is needed and generates it.
     * Implements "Lazy Generation" with strict concurrency locking.
     */
    public async checkAndGenerateSummaries(userId: bigint) {
        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user || (user as any).isGenerating) return null;

        const now = new Date();
        const startOfThisWeek = this.getStartOfWeek(now);

        // Check if synthesis is needed
        // Only run if lastSummaryAt is before this week or null
        const needsWeekly = !(user as any).lastSummaryAt || (user as any).lastSummaryAt < startOfThisWeek;

        if (!needsWeekly) return null;

        try {
            // Set Lock
            await prisma.user.update({
                where: { id: userId },
                data: { isGenerating: true }
            });

            await this.generateWeeklyIfNeeded(user, startOfThisWeek);
            await this.generateMonthlyIfNeeded(user, now);

            // Update Metadata after success
            await prisma.user.update({
                where: { id: userId },
                data: {
                    lastSummaryAt: now,
                    isGenerating: false
                }
            });
        } catch (error) {
            console.error(`[SynthService] Synthesis failed for user ${userId}:`, error);
            // Release Lock on failure
            await prisma.user.update({
                where: { id: userId },
                data: { isGenerating: false }
            });
        }
    }

    private async generateWeeklyIfNeeded(user: any, startOfThisWeek: Date) {
        const startOfLastWeek = new Date(startOfThisWeek);
        startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);

        // Check if weekly summary for the PREVIOUS week already exists
        const existing = await prisma.summary.findFirst({
            where: {
                userId: user.id,
                type: "WEEKLY",
                startDate: startOfLastWeek
            }
        });

        if (existing) return;

        // Collect data for last week
        // Journal Entries & Conversations
        const lastWeekEntries = await prisma.entry.findMany({
            where: {
                userId: user.id,
                createdAt: {
                    gte: startOfLastWeek,
                    lt: startOfThisWeek
                }
            },
            select: {
                text: true,
                aiReply: true,
                createdAt: true
            },
            orderBy: { createdAt: "asc" }
        });

        if (lastWeekEntries.length < 3) return; // Need statistically significant data

        // Habits Data
        const habitsLogs = await prisma.habitLog.findMany({
            where: {
                userId: user.id,
                createdAt: { gte: startOfLastWeek, lt: startOfThisWeek }
            },
            include: { habit: true }
        });

        // Prepare rich data payload
        const entriesData = lastWeekEntries.map(e => ({
            date: e.createdAt.toISOString().split("T")[0],
            text: cryptoService.decrypt(e.text),
            reply: e.aiReply ? cryptoService.decrypt(e.aiReply) : ""
        }));

        const habitsData = habitsLogs.map(h => ({
            name: h.habit.title,
            status: h.status // COMPLETED, SKIPPED, FAILED
        }));

        const analysis: WeeklyAnalysis = await aiService.analyzeWeeklyPattern({
            entries: entriesData,
            habits: habitsData
        }, user.languageCode || "ru", user.isPremium);

        await prisma.summary.create({
            data: {
                userId: user.id,
                type: "WEEKLY",
                verdict: analysis.verdict,
                archetype: analysis.archetype,
                stability: analysis.stability,
                startDate: startOfLastWeek,
                endDate: startOfThisWeek
            }
        });

        // Update user archetype to the latest weekly finding
        await (prisma.user as any).update({
            where: { id: user.id },
            data: { archetype: analysis.archetype }
        });

        // Notify User
        await notifyService.notifyReportReady(user.id, "WEEKLY");
    }

    private async generateMonthlyIfNeeded(user: any, now: Date) {
        const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

        const existing = await prisma.summary.findFirst({
            where: {
                userId: user.id,
                type: "MONTHLY",
                startDate: startOfLastMonth
            }
        });

        if (existing) return;

        // Monthly reports use WEEKLY summaries as high-level context
        const weeklySummaries = await (prisma as any).summary.findMany({
            where: {
                userId: user.id,
                type: "WEEKLY",
                startDate: {
                    gte: startOfLastMonth,
                    lt: startOfThisMonth
                }
            },
            orderBy: { startDate: "asc" }
        });

        if (weeklySummaries.length < 2) return;

        const entriesData = weeklySummaries.map((s: any, index: number) => ({
            week: index + 1,
            archetype: s.archetype,
            verdict: s.verdict
        }));


        const analysis: MonthlyAnalysis = await aiService.analyzeMonthlyPattern({
            entries: entriesData,
            habits: []
        }, user.languageCode || "ru", user.isPremium);

        await (prisma as any).summary.create({
            data: {
                userId: user.id,
                type: "MONTHLY",
                verdict: analysis.verdict,
                archetype: analysis.archetype,
                stability: analysis.stability,
                startDate: startOfLastMonth,
                endDate: startOfThisMonth
            }
        });

        await notifyService.notifyReportReady(user.id, "MONTHLY");
    }

    private async calculateHabitScore(userId: bigint, start: Date, end: Date): Promise<number> {
        const logs = await prisma.habitLog.findMany({
            where: {
                userId,
                createdAt: { gte: start, lt: end }
            }
        });

        if (logs.length === 0) return 0;
        const completed = logs.filter((l: any) => (l as any).status === "COMPLETED").length;
        return Math.round((completed / logs.length) * 100);
    }

    private getStartOfWeek(date: Date): Date {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        d.setDate(diff);
        d.setHours(0, 0, 0, 0);
        return d;
    }
}

export const synthService = new SynthService();
