import { Context } from "grammy";
import { prisma } from "../../core/database.js";
import { handlePremiumInvoice } from "./payments.js";
import { handleWrapped } from "./commands.js";

/**
 * BUTTON CLICK Handlers
 * Maps keyboard buttons to their respective logic.
 */
export async function handleMyPulse(ctx: Context) {
    const userId = BigInt(ctx.from!.id);
    const entries = await prisma.entry.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 7
    });

    if (entries.length === 0) {
        return ctx.reply("У тебя еще нет записей. Напиши что-нибудь!");
    }

    const avgMood = entries.reduce((acc, e) => acc + (e.mood || 0), 0) / entries.length;
    await ctx.reply(
        `📊 *Твои итоги:*\n` +
        `Записей за неделю: ${entries.length}\n` +
        `Среднее состояние: ${avgMood.toFixed(1)}/100`,
        { parse_mode: "Markdown" }
    );
}

export async function handleWeeklyReports(ctx: Context) {
    return handleWrapped(ctx);
}

export async function handlePremium(ctx: Context) {
    return handlePremiumInvoice(ctx);
}

export async function handleSettings(ctx: Context) {
    const user = await prisma.user.findUnique({ where: { id: BigInt(ctx.from!.id) } });
    await ctx.reply(
        "⚙️ *Настройки*\n\n" +
        `Твой пояс: \`${user?.timezone || "Europe/Moscow"}\`\n` +
        "Сменить: `/timezone Europe/Moscow`",
        { parse_mode: "Markdown" }
    );
}
