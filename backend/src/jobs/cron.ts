import cron from "node-cron";
import { DateTime } from "luxon";
import { prisma } from "../core/database.js";
import { budgetManager } from "../core/budget.js";
import { synthService } from "../services/synth.service.js";
import { bot } from "../bot/instance.js";
import { CONFIG } from "../core/config.js";
import { systemService } from "../services/system.js";

/**
 * Pulse Scheduled Jobs
 * Handles automated weekly reports and daily reminders via batch processing.
 */
export function initCronJobs() {


    cron.schedule("0 * * * *", async () => {
        console.log("🕒 Hourly Check: Automatic Reports & Reminders...");

        let skip = 0;
        const take = CONFIG.APP.BATCH_SIZE;

        while (true) {
            const users = await prisma.user.findMany({ skip, take });
            if (users.length === 0) break;

            for (const user of users) {
                try {
                    const userTime = DateTime.now().setZone(user.timezone);

                    // 1. Sunday Weekly Results (20:00)
                    if (userTime.weekday === 7 && userTime.hour === 20) {
                        if (budgetManager.checkAiBudget()) {
                            await synthService.checkAndGenerateSummaries(user.id);
                        }
                    }

                    // 2. Daily Reminders (21:00)
                    if (userTime.hour === 21) {
                        const startOfDay = userTime.startOf("day").toJSDate();
                        const endOfDay = userTime.endOf("day").toJSDate();

                        const entriesToday = await prisma.entry.findFirst({
                            where: {
                                userId: user.id,
                                createdAt: { gte: startOfDay, lte: endOfDay }
                            }
                        });

                        if (!entriesToday) {
                            const reminders = [
                                "Твой день заслуживает быть зафиксированным. Каким он был? ✨",
                                "Pulse ждет твои мысли. Один день — одна запись. 📊",
                                "Твой ментальный хирург готов к работе. Что вскроем сегодня? 🔪"
                            ];
                            const msg = reminders[Math.floor(Math.random() * reminders.length)];
                            await bot.api.sendMessage(Number(user.id), msg);
                        }
                    }

                    // Small delay to prevent API flooding inside a batch
                    await new Promise(r => setTimeout(r, 100));
                } catch (e) {
                    console.error(`Cron failure for user ${user.id}:`, e);
                }
            }

            skip += take;
            // Delay between batches
            await new Promise(r => setTimeout(r, 1000));
        }
    });
}
