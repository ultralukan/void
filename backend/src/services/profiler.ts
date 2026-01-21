export type Archetype =
    | "Voyager" // Default / Balanced
    | "Analyst" // Mind dominant
    | "Kinetic" // Body dominant
    | "Controller" // Focus dominant
    | "Explorer" // Growth dominant
    | "Architect" // Mind + Focus
    | "Adventurer" // Body + Growth
    | "Homeostat" // High balance & High stability
    | "Anomaly"; // Inactive / Low stability

export interface SphereScores {
    mind: number;
    body: number;
    focus: number;
    growth: number;
}

export class ProfilerService {
    /**
     * Calculates the archetype based on cumulative behavioral data.
     */
    public calculateArchetype(scores: SphereScores, stability: number, syncStreak: number): Archetype {
        const values = Object.values(scores);
        const max = Math.max(...values);
        const min = Math.min(...values);
        const sum = values.reduce((a, b) => a + b, 0);

        if (stability < 20) return "Anomaly";
        if (sum === 0 && syncStreak === 0) return "Voyager";
        if (sum > 100 && (max - min) < 15) return "Homeostat";

        const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
        const [first, second] = sorted;

        if (first[1] > 30 && (first[1] - second[1]) < 10) {
            if ((first[0] === 'mind' && second[0] === 'focus') || (first[0] === 'focus' && second[0] === 'mind')) return "Architect";
            if ((first[0] === 'body' && second[0] === 'growth') || (first[0] === 'growth' && second[0] === 'body')) return "Adventurer";
        }

        if (first[1] > 40) {
            switch (first[0]) {
                case 'mind': return "Analyst";
                case 'body': return "Kinetic";
                case 'focus': return "Controller";
                case 'growth': return "Explorer";
            }
        }

        return "Voyager";
    }

    /**
     * Quantifies spheres from habit logs.
     */
    public async quantifySpheres(userId: bigint, prisma: any, tzOffset: number = 0): Promise<SphereScores> {
        // Calculate the start of 7 days ago in user's local time
        const now = new Date();
        const userNow = new Date(now.getTime() - tzOffset * 60 * 1000);
        const userTodayStart = new Date(Date.UTC(userNow.getUTCFullYear(), userNow.getUTCMonth(), userNow.getUTCDate()));

        // 7 days ago, local midnight, converted to UTC
        const sevenDaysAgoLocalStart = new Date(userTodayStart.getTime() - 7 * 24 * 60 * 60 * 1000);
        const sevenDaysAgoUTC = new Date(sevenDaysAgoLocalStart.getTime() + tzOffset * 60 * 1000);

        const logs = await prisma.habitLog.findMany({
            where: {
                userId,
                createdAt: { gte: sevenDaysAgoUTC }
            },
            include: { habit: true }
        });

        const scores: SphereScores = { mind: 0, body: 0, focus: 0, growth: 0 };
        logs.forEach((log: any) => {
            const cat = log.habit.category as keyof SphereScores;
            if (scores[cat] !== undefined) scores[cat] += 5;
        });

        return {
            mind: Math.min(100, scores.mind),
            body: Math.min(100, scores.body),
            focus: Math.min(100, scores.focus),
            growth: Math.min(100, scores.growth)
        };
    }

    /**
     * Calculates the "Stability" metric based purely on AI analysis of recent entries.
     * No penalty for missing days. Represents the internal state quality.
     */
    async calculateStability(userId: bigint, prisma: any): Promise<number> {
        const recentEntries = await prisma.entry.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
            take: 10, // Analyze last 10 entries for a windowed average
            select: { mood: true, stress: true, energy: true }
        });

        if (recentEntries.length === 0) return 100; // Default max stability if no data

        const avgMood = recentEntries.reduce((acc: number, e: any) => acc + e.mood, 0) / recentEntries.length;
        const avgStress = recentEntries.reduce((acc: number, e: any) => acc + e.stress, 0) / recentEntries.length;
        const avgEnergy = recentEntries.reduce((acc: number, e: any) => acc + e.energy, 0) / recentEntries.length;

        // Formula: Mood weighted heavily, stress subtracts, energy balances.
        // Normalized to 0-100.
        const mentalStability = (avgMood * 0.5) + (avgEnergy * 0.3) + (100 - avgStress) * 0.2;

        return Math.round(Math.max(0, Math.min(100, mentalStability)));
    }

    /**
     * Re-calculates and persists all user metrics.
     * Call this when habits or entries change.
     */
    async updateStats(userId: bigint, prisma: any, tzOffset: number = 0): Promise<any> {
        const stability = await this.calculateStability(userId, prisma);
        const sphereScores = await this.quantifySpheres(userId, prisma, tzOffset);

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return null;

        const archetype = this.calculateArchetype(sphereScores, stability, user.syncStreak);

        return await prisma.user.update({
            where: { id: userId },
            data: {
                stability,
                archetype,
                indexScore: Math.round((stability + Object.values(sphereScores).reduce((a, b) => a + b, 0) / 4) / 2)
            }
        });
    }
}

export const profilerService = new ProfilerService();
