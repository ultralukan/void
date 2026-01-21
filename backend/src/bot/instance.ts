import { Bot } from "grammy";
import { CONFIG } from "../core/config.js";

/**
 * Optimized Bot Instance
 * Centralized initialization for the Telegram Bot.
 */
export const bot = new Bot(CONFIG.TELEGRAM.TOKEN);
