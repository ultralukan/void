import fetch from "node-fetch";
import { CONFIG } from "../core/config.js";

/**
 * NotifyService: Handles communications with the user via Telegram.
 * Used for AI report alerts and system notifications.
 */
class NotifyService {
    private readonly BOT_TOKEN = CONFIG.TELEGRAM.TOKEN;
    private readonly API_BASE = `https://api.telegram.org/bot${this.BOT_TOKEN}`;

    /**
     * Sends a notification to the user about a newly generated AI report.
     */
    public async notifyReportReady(userId: bigint, type: "WEEKLY" | "MONTHLY") {
        const title = type === "WEEKLY" ? "⚡️ ЕЖЕНЕДЕЛЬНЫЙ СИНТЕЗ ГОТОВ" : "🪐 МЕСЯЧНЫЙ ЦИКЛ ЗАВЕРШЕН";
        const message = type === "WEEKLY"
            ? "Твой отчет за прошлую неделю сформирован. Твои паттерны поведения деконструированы. Зайди в приложение, чтобы увидеть вердикт."
            : "Твоя эволюция за месяц зафиксирована. Архитектор выдал финальный вердикт. Узнай свой новый статус.";

        const keyboard = {
            inline_keyboard: [[
                {
                    text: "Открыть VOID",
                    url: `${CONFIG.APP.WEBAPP_URL}?tgWebAppStartParam=summary_${type.toLowerCase()}`
                }
            ]]
        };

        try {
            await this.sendMessage(userId, `<b>${title}</b>\n\n${message}`, keyboard);
        } catch (error) {
            console.error(`[NotifyService] Failed to notify user ${userId}:`, error);
        }
    }

    private async sendMessage(chatId: bigint | number, text: string, replyMarkup?: any) {
        const url = `${this.API_BASE}/sendMessage`;
        const body = {
            chat_id: chatId.toString(),
            text,
            parse_mode: "HTML",
            reply_markup: replyMarkup
        };

        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        const data: any = await res.json();
        if (!data.ok) {
            throw new Error(`Telegram API Error: ${data.description}`);
        }
    }
}

export const notifyService = new NotifyService();
