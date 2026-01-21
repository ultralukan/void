import { Worker, Job } from "bullmq";
import { bullMqConnection } from "./queues.js";
import { bot } from "../bot/instance.js";
import { aiService } from "../services/ai.js";
import { prisma } from "./database.js";
import { cryptoService } from "./crypto.js";
import { profilerService } from "../services/profiler.js";

/**
 * Notification Worker
 */
export const notificationWorker = new Worker("notification-queue", async (job) => {
    const { chatId, text, options } = job.data;
    try {
        await bot.api.sendMessage(chatId, text, options);
    } catch (error) {
        console.error(`[Worker] Notification failed for ${chatId}:`, error);
        throw error; // Let BullMQ handle retries
    }
}, {
    connection: bullMqConnection,
    limiter: {
        max: 30, // Telegram limit: 30 messages per second
        duration: 1000
    }
});

/**
 * Analysis Worker
 */
export const analysisWorker = new Worker("analysis-queue", async (job) => {
    const { entryId, userId, text, lang, isPremium, tzOffset } = job.data;

    try {
        // AI Analysis
        const analysis = await aiService.analyzeDailyEntry(text, lang, isPremium);
        const encryptedReply = cryptoService.encrypt(analysis.reply);

        await prisma.entry.update({
            where: { id: entryId },
            data: {
                mood: analysis.mood,
                energy: analysis.energy,
                stress: analysis.stress,
                vibe: analysis.vibe,
                aiReply: encryptedReply
            }
        });

        console.log(`[Worker] Analysis complete for Entry ${entryId}`);

        // Trigger stats recalculation
        await profilerService.updateStats(userId as unknown as bigint, prisma, tzOffset || 0);
    } catch (error) {
        console.error(`[Worker] Analysis failed for Entry ${entryId}:`, error);
        throw error;
    }
}, { connection: bullMqConnection, concurrency: 5 });

/**
 * Synthesis Worker
 */
export const synthesisWorker = new Worker("synthesis-queue", async (job) => {
    // Logic will be moved here from SynthService
    console.log(`[Worker] Processing synthesis job ${job.id}`);
}, { connection: bullMqConnection, concurrency: 2 });

console.log("⚡ [VOID] Background Workers initialized.");
