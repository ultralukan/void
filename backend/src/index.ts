import "dotenv/config";
import { setupBot } from "./bot/setup.js";
import { initCronJobs } from "./jobs/cron.js";

/**
 * Pulse Bot Entry Point
 * 
 * DESIGN PRINCIPLE:
 * Optimized for high-performance Telegram interaction using Grammy,
 * Persistent storage via Prisma, and AI-driven insights via YandexGPT.
 * 
 * @author VOID AI Team
 * @version 1.1.0
 */
async function bootstrap() {
    try {
        console.log("🚀 Инициализация VOID Engine...");

        // 1. Инициализация расписаний
        initCronJobs();
        console.log("🛡 Система VOID активирована.");

        // 2. Запуск API сервера
        const { startApiServer } = await import("./core/api.js");
        startApiServer();

        // 3. Запуск фоновых воркеров (BullMQ)
        await import("./core/workers.js");

        // 3. Настройка и запуск бота
        const bot = await setupBot();

        console.log("🤖 Телеграм-бот: ПОДКЛЮЧЕНИЕ...");

        bot.start({
            onStart: (info) => {
                console.log(`✅ Бот VOID в сети: @${info.username}`);
            },
            drop_pending_updates: true
        });

    } catch (error) {
        console.error("❌ КРИТИЧЕСКАЯ ОШИБКА ЗАГРУЗКИ:", error);
        process.exit(1);
    }
}

// Start the application
bootstrap();
