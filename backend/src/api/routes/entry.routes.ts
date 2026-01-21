import { Router } from "express";
import { getEntries, createEntry, deleteEntry, getHeatmap } from "../controllers/entry.controller.js";

const router = Router();

router.get("/:userId", getEntries);
router.get("/heatmap/:userId", getHeatmap);
router.post("/", createEntry);
router.delete("/:id", deleteEntry);

export default router;
