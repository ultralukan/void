import { Queue } from "bullmq";
import { CONFIG } from "./config.js";

/**
 * Distributed Queue System
 */

// Connection Config
export const bullMqConnection = {
    url: CONFIG.REDIS_URL,
    maxRetriesPerRequest: null,
};

// Queue Definitions

// notification-queue: Handles all Telegram outgoing messages (Rate-limited)
export const notificationQueue = new Queue("notification-queue", {
    connection: bullMqConnection,
    defaultJobOptions: {
        attempts: CONFIG.APP.RETRY_ATTEMPTS,
        backoff: {
            type: "exponential",
            delay: 1000,
        },
        removeOnComplete: true,
    }
});

// synthesis-queue: Handles AI-heavy analytical tasks (Weekly/Monthly)
export const synthesisQueue = new Queue("synthesis-queue", {
    connection: bullMqConnection,
    defaultJobOptions: {
        attempts: 1,
        removeOnComplete: true,
    }
});

// analysis-queue: Handles daily journal AI analysis
export const analysisQueue = new Queue("analysis-queue", {
    connection: bullMqConnection,
    defaultJobOptions: {
        attempts: 2,
        backoff: { type: "exponential", delay: 1000 },
        removeOnComplete: true,
    }
});

/**
 * Queue Interface for easy enqueuing
 */
export const VOID_QUEUES = {
    notifications: notificationQueue,
    synthesis: synthesisQueue,
    analysis: analysisQueue,
};
