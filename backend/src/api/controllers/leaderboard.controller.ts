import { Request, Response } from "express";
import { prisma } from "../../core/database.js";

export const getLeaderboard = async (req: Request, res: Response) => {
    try {
        const topUsers = await prisma.user.findMany({
            orderBy: [
                { level: "desc" },
                { xp: "desc" }
            ],
            take: 20,
            select: {
                firstName: true,
                level: true,
                archetype: true,
                stability: true
            }
        });
        res.json(topUsers);
    } catch (error) {
        res.status(500).json({ error: "Сбой синхронизации иерархии" });
    }
};
