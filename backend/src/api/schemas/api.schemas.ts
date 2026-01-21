import { z } from "zod";

// 🆔 PARAMS SCHEMAS
export const UserIdParamSchema = z.object({
    id: z.string().transform((val) => BigInt(val))
});

export const UserIdParamLegacySchema = z.object({
    userId: z.string().transform((val) => BigInt(val))
});

// 📝 ENTRY SCHEMAS
export const CreateEntrySchema = z.object({
    userId: z.string().or(z.number()).transform((val) => BigInt(val)),
    text: z.string().min(5).max(333)
});

// 💎 HABIT SCHEMAS
export const ToggleHabitSchema = z.object({
    userId: z.string().or(z.number()).transform((val) => BigInt(val)),
    habitId: z.string().uuid(),
    status: z.enum(["COMPLETED", "SKIPPED"]).default("COMPLETED")
});

export const CreateHabitSchema = z.object({
    userId: z.string().or(z.number()).transform((val) => BigInt(val)),
    title: z.string().min(2).max(50),
    category: z.enum(["mind", "body", "focus", "growth"]),
    daysOfWeek: z.string().optional() // CSV string "1,2,3"
});

export const ReorderHabitsSchema = z.object({
    userId: z.string().or(z.number()).transform((val) => BigInt(val)),
    habitIds: z.array(z.string().uuid())
});

// 🔄 SYNC SCHEMAS
export const SyncSchema = z.object({
    userId: z.string().or(z.number()).transform((val) => BigInt(val))
});
