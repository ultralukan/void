import { CONFIG } from "./config.js";

/**
 * AI Budget Manager
 * Tracks and limits the number of AI requests to prevent unexpected costs.
 */
class BudgetManager {
    private currentRequestsThisMinute = 0;

    constructor() {
        this.resetCounterEveryMinute();
    }

    private resetCounterEveryMinute() {
        setInterval(() => {
            if (this.currentRequestsThisMinute > 0) {
                console.log(`📊 AI Stats: ${this.currentRequestsThisMinute} requests in the last minute.`);
            }
            this.currentRequestsThisMinute = 0;
        }, 60000);
    }

    /**
     * Checks if we have enough budget to make an AI request.
     * @returns boolean - true if allowed, false if limit exceeded.
     */
    public checkAiBudget(): boolean {
        if (this.currentRequestsThisMinute >= CONFIG.AI.MAX_REQUESTS_PER_MINUTE) {
            console.error("⚠️ CRITICAL LIMIT: Global AI budget exhausted for this minute.");
            return false;
        }
        this.currentRequestsThisMinute++;
        return true;
    }

    public get currentLoad(): number {
        return this.currentRequestsThisMinute;
    }
}

export const budgetManager = new BudgetManager();
