import { Context } from "grammy";
import { prisma } from "../../core/database.js";
import { CONFIG } from "../../core/config.js";

/**
 * PREMIUM Command / Invoice
 */
export async function handlePremiumInvoice(ctx: Context) {
    const userId = ctx.from?.id;
    if (!userId) return;

    await ctx.replyWithInvoice(
        "Pulse Premium (1 месяц)",
        "💎 Глубокий ИИ-анализ недели\n🚀 До 10 обновлений записи в день\n✨ Генерация Итогов в любое время",
        `premium_monthly_${userId}_${Date.now()}`,
        "RUB",
        [{ label: "Pulse Premium", amount: 29000 }],
        { provider_token: CONFIG.TELEGRAM.PAYMENT_TOKEN }
    );
}

/**
 * PRE-CHECKOUT Query
 */
export async function handlePreCheckout(ctx: Context) {
    await ctx.answerPreCheckoutQuery(true);
}

/**
 * SUCCESSFUL PAYMENT Handler
 */
export async function handleSuccessfulPayment(ctx: Context) {
    const userId = BigInt(ctx.from!.id);
    const paymentInfo = ctx.message?.successful_payment;

    if (paymentInfo) {
        await prisma.user.update({
            where: { id: userId },
            data: { isPremium: true }
        });

        await ctx.reply(
            "💎 *Поздравляю! Теперь ты в Pulse Premium.*\n\n" +
            "Твои возможности расширены. Наслаждайся глубокой аналитикой и отсутствием лимитов.",
            { parse_mode: "Markdown" }
        );
        console.log(`💰 New Premium User: ${userId} (${paymentInfo.total_amount / 100} RUB)`);
    }
}
