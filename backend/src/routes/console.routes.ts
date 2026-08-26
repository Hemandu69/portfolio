import { Router } from "express";
import { handleConsoleChat, handleGeminiHealth } from "../controllers/console.controller.js";
import { consoleRateLimiter } from "../middleware/rate-limit.middleware.js";

const router = Router();

// POST /api/developer-console/chat - rate limited & validated
router.post("/chat", consoleRateLimiter, handleConsoleChat);

// GET /api/developer-console/gemini-health - dev-only diagnostic, 404s in production
router.get("/gemini-health", handleGeminiHealth);

export default router;