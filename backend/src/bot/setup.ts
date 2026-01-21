import { bot } from "./instance.js";
import { gatekeeper } from "./middlewares/gatekeeper.js";
import {
    handleStart,
    handleWrapped,
    handleAdminStats,
    handleBackup,
    handleTimezone
} from "./handlers/commands.js";
import {
    handleMyPulse,
    handleWeeklyReports,
    handlePremium,
    handleSettings
} from "./handlers/hears.js";
import {
    handlePreCheckout,
    handleSuccessfulPayment
} from "./handlers/payments.js";
import { handleTextMessage } from "./handlers/messages.js";

/**
 * VOID Bot Orchestrator
 * Wires up middlewares, commands, handlers and event listeners.
 */
export async function setupBot() {
    // 1. Global Middlewares
    bot.use(gatekeeper);

    // 2. Command Handlers
    bot.command("start", handleStart);
    bot.command("wrapped", handleWrapped);
    bot.command("admin_stats", handleAdminStats);
    bot.command("ban", async (ctx) => { /* logic in commands.ts if needed, but simple for now */ });
    bot.command("backup", handleBackup);
    bot.command("timezone", handleTimezone);
    bot.command("premium", handlePremium);

    // 3. Button Click Listeners (Hears)
    bot.hears("📊 Мой Пульс", handleMyPulse);
    bot.hears("✨ Итоги недели", handleWeeklyReports);
    bot.hears("💎 Premium", handlePremium);
    bot.hears("⚙️ Настройки", handleSettings);

    // 4. Payment Events
    bot.on("pre_checkout_query", handlePreCheckout);
    bot.on("message:successful_payment", handleSuccessfulPayment);

    // 5. Generic Message Processor
    bot.on("message:text", handleTextMessage);

    return bot;
}
