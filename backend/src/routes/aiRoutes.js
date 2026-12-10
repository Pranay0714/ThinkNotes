import express from "express";
import { enhanceNote } from "../controllers/aiController.js";
import protect from "../middleware/authMiddleware.js";

import { rateLimit } from "../middleware/rateLimiter.js";
const router = express.Router();

router.post("/enhance", protect, rateLimit("ai", 10, 60), enhanceNote);

export default router;