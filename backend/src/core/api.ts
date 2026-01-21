import express from "express";
import cors from "cors";

// 📦 Import Routers
import userRoutes from "../api/routes/user.routes.js";
import habitRoutes from "../api/routes/habit.routes.js";
import entryRoutes from "../api/routes/entry.routes.js";
import leaderboardRoutes from "../api/routes/leaderboard.routes.js";

/**
 * 🌐 Pulse Unified API Engine
 * Refactored for 2026 Standards: Modular, Validated, and Clean.
 */
export const apiApp = express();

// 💎 Middleware Stack
apiApp.use(cors());
apiApp.use(express.json());

// 🧪 Serialization Patch
(BigInt.prototype as any).toJSON = function () {
    return this.toString();
};

// 🗺 Route Manifest
apiApp.use("/api/user", userRoutes);
apiApp.use("/api/habits", habitRoutes);
apiApp.use("/api/entries", entryRoutes);
apiApp.use("/api/leaderboard", leaderboardRoutes);

/**
 * 🚀 Initialization Logic
 */
export function startApiServer() {
    const PORT = process.env.PORT || 3000;
    apiApp.listen(PORT, () => {
        console.log(`\n🌐 [API] Pulse Unified Engine: ONLINE`);
        console.log(`🔗 [API] Endpoint: http://localhost:${PORT}/api\n`);
    });
}
