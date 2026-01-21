import { Context } from "grammy";
import { prisma } from "../../core/database.js";
import { CONFIG } from "../../core/config.js";
import { budgetManager } from "../../core/budget.js";
import { analyzeDailyEntry } from "../../services/ai.js";
import { cryptoService } from "../../core/crypto.js";
import { DateTime } from "luxon";
import { analysisQueue } from "../../core/queues.js";

/**
 * TEXT Message Handler
 * Core logic for processing daily journal entries.
 */
export async function handleTextMessage(ctx: Context) {
    const text = ctx.message?.text || "";
    const userId = BigInt(ctx.from!.id);

    if (text.length > CONFIG.USER.MAX_ENTRY_LENGTH) {
        return ctx.reply(`❌ Слишком много мыслей! Попробуй уложиться в ${CONFIG.USER.MAX_ENTRY_LENGTH} символа.`);
    }

    const statusMsg = await ctx.reply("✨ VOID анализирует твою структуру...");

    try {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        const userTz = user?.timezone || "Europe/Moscow";

        // Time window: Today (Corrected to user's local timezone via Luxon)
        const userNow = DateTime.now().setZone(userTz);
        const startOfDay = userNow.startOf("day").toJSDate();
        const endOfDay = userNow.endOf("day").toJSDate();

        const existingEntry = await prisma.entry.findFirst({
            where: {
                userId,
                createdAt: { gte: startOfDay, lte: endOfDay }
            }
        });

        if (existingEntry) {
            // Update logic (Premium only)
            if (!user?.isPremium) {
                await ctx.api.deleteMessage(ctx.chat!.id, statusMsg.message_id);
                return ctx.reply("💎 Ты уже зафиксировал состояние сегодня. Внесение правок в поток доступно только в *Premium*.", { parse_mode: "Markdown" });
            }

            const updateCount = (existingEntry.text.match(/\n/g) || []).length;
            if (updateCount >= CONFIG.USER.MAX_UPDATES_PER_DAY) {
                await ctx.api.deleteMessage(ctx.chat!.id, statusMsg.message_id);
                return ctx.reply("🚀 На сегодня плотность данных максимальна. Достаточно.");
            }

            if (!budgetManager.checkAiBudget()) {
                await ctx.api.deleteMessage(ctx.chat!.id, statusMsg.message_id);
                return ctx.reply("🚑 Ядро VOID перегружено. Дай мне минуту.");
            }

            const decryptedExistingText = cryptoService.decrypt(existingEntry.text);
            const updatedText = `${decryptedExistingText}\n${text}`.slice(0, 1000);
            const encryptedUpdatedText = cryptoService.encrypt(updatedText);

            await prisma.entry.update({
                where: { id: existingEntry.id },
                data: { text: encryptedUpdatedText }
            });

            // Queue AI Re-analysis
            await analysisQueue.add("daily-analysis", {
                entryId: existingEntry.id,
                userId: Number(userId),
                text: updatedText,
                lang: user?.languageCode || "ru",
                isPremium: user?.isPremium || false
            });

            await ctx.api.editMessageText(
                ctx.chat!.id,
                statusMsg.message_id,
                `📝 *Поток дополнен.*\n\n_VOID синхронизирует аналитику в фоне..._`,
                {
                    parse_mode: "Markdown",
                    reply_markup: {
                        inline_keyboard: [[{ text: "🧬 Открыть VOID", url: "https://t.me/pulse_herobot/app" }]]
                    }
                }
            );
        } else {
            // New entry logic
            if (!budgetManager.checkAiBudget()) {
                await ctx.api.deleteMessage(ctx.chat!.id, statusMsg.message_id);
                return ctx.reply("🚑 Ядро VOID перегружено. Попробуй позже.");
            }

            const encryptedText = cryptoService.encrypt(text);

            const newEntry = await prisma.entry.create({
                data: {
                    userId,
                    text: encryptedText,
                    mood: 50, energy: 50, stress: 50 // Placeholders
                }
            });

            // Queue AI Analysis
            await analysisQueue.add("daily-analysis", {
                entryId: newEntry.id,
                userId: Number(userId),
                text: text,
                lang: user?.languageCode || "ru",
                isPremium: user?.isPremium || false
            });

            await ctx.api.editMessageText(
                ctx.chat!.id,
                statusMsg.message_id,
                `✨ *Состояние зафиксировано.*\n\n_Анализ структуры начат. Результаты появятся в Mini App через мгновение._`,
                {
                    parse_mode: "Markdown",
                    reply_markup: {
                        inline_keyboard: [[{ text: "🧬 Открыть VOID", url: "https://t.me/pulse_herobot/app" }]]
                    }
                }
            );
        }
    } catch (error) {
        console.error("Entry processing error:", error);
        await ctx.api.editMessageText(ctx.chat!.id, statusMsg.message_id, "Ой, что-то пошло не так. Попробуй позже.");
    }
}
