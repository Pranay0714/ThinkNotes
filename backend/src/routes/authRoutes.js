import express from "express";
import {
  registerUser,
  loginUser,
} from "../controllers/authController.js";

import { rateLimit } from "../middleware/rateLimiter.js";
const router = express.Router();

router.post("/register", rateLimit("register", 15, 60), registerUser);
router.post("/login", rateLimit("login", 30, 60), loginUser);

export default router;