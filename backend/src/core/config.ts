import "dotenv/config";
import { z } from "zod";

/**
 * VOID Schema Validation
 * Hardening the system configuration with strict typing and fail-fast validation.
 */
const ConfigSchema = z.object({
    REDIS_URL: z.string().default("redis://localhost:6379"),
    TELEGRAM: z.object({
        TOKEN: z.string().min(1, "TELEGRAM_BOT_TOKEN is required"),
        PAYMENT_TOKEN: z.string().optional(),
        ADMIN_ID: z.coerce.number().default(0),
    }),
    AI: z.object({
        MAX_REQUESTS_PER_MINUTE: z.coerce.number().default(20),
        YANDEX_API_KEY: z.string().optional(),
        YANDEX_FOLDER_ID: z.string().optional(),
    }),
    APP: z.object({
        IS_DEV: z.boolean().default(process.env.NODE_ENV === "development"),
        RETRY_ATTEMPTS: z.coerce.number().default(3),
        BATCH_SIZE: z.coerce.number().default(100),
        WEBAPP_URL: z.string().default("https://pulse-bot-app.vercel.app"),
    }),
    USER: z.object({
        MAX_ENTRY_LENGTH: z.coerce.number().default(333),
        MAX_UPDATES_PER_DAY: z.coerce.number().default(10),
        COOLDOWN_MS: z.coerce.number().default(1500),
    }),
    SECURITY: z.object({
        ENCRYPTION_KEY: z.string().min(32, "ENCRYPTION_KEY must be at least 32 characters"),
    })
});

const rawConfig = {
    REDIS_URL: process.env.REDIS_URL,
    TELEGRAM: {
        TOKEN: process.env.TELEGRAM_BOT_TOKEN,
        PAYMENT_TOKEN: process.env.PAYMENT_TOKEN,
        ADMIN_ID: process.env.ADMIN_ID,
    },
    AI: {
        MAX_REQUESTS_PER_MINUTE: process.env.MAX_REQUESTS_PER_MINUTE,
        YANDEX_API_KEY: process.env.YANDEX_API_KEY,
        YANDEX_FOLDER_ID: process.env.YANDEX_FOLDER_ID,
    },
    APP: {
        IS_DEV: process.env.NODE_ENV === "development",
        RETRY_ATTEMPTS: process.env.RETRY_ATTEMPTS,
        BATCH_SIZE: process.env.BATCH_SIZE,
        WEBAPP_URL: process.env.WEBAPP_URL,
    },
    USER: {
        MAX_ENTRY_LENGTH: process.env.MAX_ENTRY_LENGTH,
        MAX_UPDATES_PER_DAY: process.env.MAX_UPDATES_PER_DAY,
        COOLDOWN_MS: process.env.COOLDOWN_MS,
    },
    SECURITY: {
        ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || "default-dev-key-do-not-use-in-prod-32-chars-long",
    }
};

const parsed = ConfigSchema.safeParse(rawConfig);

if (!parsed.success) {
    console.error("❌ [Config] Configuration validation failed:");
    console.error(parsed.error.format());
    process.exit(1);
}

export const CONFIG = parsed.data;
