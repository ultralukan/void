/**
 * 🌌 VOID TYPE SYSTEM
 * Definitions for the core entities of the VOID-Bot Mini App.
 */

export type HabitCategory = 'mind' | 'body' | 'focus' | 'growth';

export interface User {
    id: string; // BigInt handled as string in JSON
    username?: string;
    firstName: string;
    lastName?: string;
    languageCode?: string;
    isPremium: boolean;
    timezone: string;
    level: number;
    xp: number;
    indexScore: number;
    shards: number;
    stability: number;
    archetype: string;
    syncStreak: number;
    lastSyncAt?: string;
    dailyAiCount?: number;
    lastAiUpdateAt?: string;
    entries?: Entry[];
    dailyQuote?: {
        text: string;
        author: string;
        tag: string;
    };
}

export interface Habit {
    id: string;
    userId: string;
    title: string;
    category: HabitCategory;
    reward: number;
    isSystem: boolean;
    isActive: boolean;
    completed: boolean; // Derived from logs for current day
    skipped: boolean;   // Derived from logs for current day
    daysOfWeek: string; // CSV "1,2,3"
    createdAt: string;
    archivedAt?: string;
}

export interface LeaderboardUser {
    id: string;
    firstName: string;
    lastName?: string;
    username?: string;
    level: number;
    stability: number;
    shards: number;
    archetype: string;
    rank?: number;
}

export interface Entry {
    id: string;
    userId: string;
    text: string;
    mood: number;
    energy: number;
    stress: number;
    vibe?: string;
    aiReply?: string;
    createdAt: string;
}
