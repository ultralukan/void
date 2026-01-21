import { Context, Keyboard, InputFile } from "grammy";
import { prisma } from "../../core/database.js";
import { CONFIG } from "../../core/config.js";
import { budgetManager } from "../../core/budget.js";
import { synthService } from "../../services/synth.service.js";
import { DateTime } from "luxon";

/**
 * START Command
 * Entry point for new users.
 */
export async function handleStart(ctx: Context) {
    const { id, first_name, username } = ctx.from!;

    await prisma.user.upsert({
        where: { id: BigInt(id) },
        update: { username, firstName: first_name },
        create: { id: BigInt(id), username, firstName: first_name },
    });

    const mainMenu = new Keyboard()
        .webApp("🖥 VOID App", CONFIG.APP.WEBAPP_URL).row()
        .text("📊 Мой Пульс").text("✨ Итоги недели").row()
        .text("💎 Premium").text("⚙️ Настройки")
        .resized();

    await ctx.reply(
        `Привет, ${first_name}! 👋 Системы VOID в режиме ожидания.\n\n` +
        "Я — твой нейронный Архитектор. Я деконструирую твой опыт, выявляю паттерны и помогаю достичь идеальной синхронизации.\n\n" +
        "📝 *Поток данных*: Пиши мне о своих мыслях и действиях. Каждое слово — это фрагмент твоей эволюции.\n" +
        "🩺 *Клинический анализ*: Мой ИИ анализирует твой вайб, стресс и энергию в реальном времени.\n" +
        "📊 *Итоги*: Каждое воскресенье Система формирует еженедельный вердикт и определяет твой Архетип.\n" +
        "💎 *Premium*: Ручная генерация синтезов и неограниченный доступ к архивам.\n\n" +
        "Начнем деконструкцию прямо сейчас?",
        {
            parse_mode: "Markdown",
            reply_markup: mainMenu
        }
    );
}

/**
 * WRAPPED Command
 * Manual report generation.
 */
export async function handleWrapped(ctx: Context) {
    const userId = BigInt(ctx.from!.id);
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user?.isPremium) {
        return ctx.reply("✨ Твои персональные Итоги формируются Системой автоматически в конце цикла.\n\nРучная деконструкция доступна только в *Premium* версии.", { parse_mode: "Markdown" });
    }

    if (user.lastReportAt) {
        if (DateTime.fromJSDate(user.lastReportAt).hasSame(DateTime.now(), "day")) {
            return ctx.reply("📊 Ты уже генерировал отчет сегодня. Давай дождемся завтра!");
        }
    }

    if (!budgetManager.checkAiBudget()) {
        return ctx.reply("🚑 Pulse сейчас перегружен. Попробуй через пару минут!");
    }

    await prisma.user.update({
        where: { id: userId },
        data: { lastReportAt: new Date() }
    });

    await ctx.reply("🧪 Сигналы получены. Процесс синтеза запущен. Я пришлю уведомление, когда отчет будет готов.");

    // Trigger synthesis asynchronously
    synthService.checkAndGenerateSummaries(userId).catch(err => {
        console.error("[ManualSynth] Failed:", err);
    });
}

/**
 * ADMIN STATS Command
 */
export async function handleAdminStats(ctx: Context) {
    if (ctx.from?.id !== CONFIG.TELEGRAM.ADMIN_ID) return;

    const [usersCount, entriesCount, premiumCount] = await Promise.all([
        prisma.user.count(),
        prisma.entry.count(),
        prisma.user.count({ where: { isPremium: true } })
    ]);

    await ctx.reply(
        `👑 *Admin Stats*\n\n` +
        `Users: ${usersCount}\n` +
        `Premium: ${premiumCount}\n` +
        `Entries: ${entriesCount}\n` +
        `AI Load: ${budgetManager.currentLoad}/${CONFIG.AI.MAX_REQUESTS_PER_MINUTE}`,
        { parse_mode: "Markdown" }
    );
}

/**
 * BACKUP Command
 */
export async function handleBackup(ctx: Context) {
    if (ctx.from?.id !== CONFIG.TELEGRAM.ADMIN_ID) return;
    await ctx.replyWithDocument(new InputFile("./prisma/dev.db"), { caption: "📦 Database Backup" });
}

/**
 * TIMEZONE Command
 */
export async function handleTimezone(ctx: Context) {
    const tz = ctx.message?.text?.split(" ")[1];
    if (!tz) {
        return ctx.reply("🌍 Укажите часовой пояс: `/timezone Europe/Moscow`", { parse_mode: "Markdown" });
    }

    try {
        DateTime.now().setZone(tz);
        await prisma.user.update({
            where: { id: BigInt(ctx.from!.id) },
            data: { timezone: tz }
        });
        await ctx.reply(`✅ Часовой пояс изменен на *${tz}*`, { parse_mode: "Markdown" });
    } catch (e) {
        await ctx.reply("❌ Некорректный формат часового пояса.");
    }
}
