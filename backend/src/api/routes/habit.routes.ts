import { Router } from "express";
import { getHabits, toggleHabit, createHabit, deleteHabit, reorderHabits, getHabitLogs } from "../controllers/habit.controller.js";

const router = Router();

router.get("/logs/:userId", getHabitLogs);
router.get("/:userId", getHabits);
router.post("/", createHabit);
router.post("/toggle", toggleHabit);
router.post("/reorder", reorderHabits);
router.delete("/:id", deleteHabit);

export default router;
