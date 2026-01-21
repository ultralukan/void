import { Router } from "express";
import { getUser, syncUser, getSummaries } from "../controllers/user.controller.js";

const router = Router();

router.get("/:id", getUser);
router.post("/sync", syncUser);
router.get("/summaries/:id", getSummaries);

export default router;
