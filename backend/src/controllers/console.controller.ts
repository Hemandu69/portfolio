import type { Request, Response } from "express";
import { z } from "zod";
import { geminiService } from "../services/gemini.service.js";
import { env } from "../config/env.js";
import { sendSuccess, sendError } from "../utils/response.js";

const chatHistoryItemSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1000),
});

const consoleChatSchema = z.object({
  message: z
    .string({ required_error: "Message is required." })
    .trim()
    .min(1, "Message cannot be empty.")
    .max(1000, "Message must be less than 1000 characters."),
  history: z.array(chatHistoryItemSchema).optional().default([]),
});

export const handleConsoleChat = async (req: Request, res: Response): Promise<Response> => {
  const parseResult = consoleChatSchema.safeParse(req.body);

  if (!parseResult.success) {
    const errorMessages = parseResult.error.issues.map((issue) => issue.message);
    return sendError(res, "Validation failed.", errorMessages, 400);
  }

  const { message, history } = parseResult.data;

  try {
    const reply = await geminiService.generateConsoleChatReply({
      message,
      history,
    });

    return sendSuccess(res, "Console chat reply generated.", { reply }, 200);
  } catch (error) {
    console.error("[ConsoleController] Uncaught error:", error instanceof Error ? error.message : error);
    return sendSuccess(
      res,
      "Console chat fallback reply generated.",
      {
        reply:
          "[HEMANDU_OS]\n\nMy advanced intelligence module is currently having a small existential crisis.\n\nFortunately, the terminal still works.\nTry again later.",
      },
      200
    );
  }
};

// Development-only diagnostic: proves whether the backend can actually reach
// Gemini right now, and why not if it can't. Never exposed in the UI, and
// gated off entirely outside development so it can't become a probe surface
// in production.
export const handleGeminiHealth = async (_req: Request, res: Response): Promise<Response> => {
  if (env.isProduction) {
    return sendError(res, "Not found.", undefined, 404);
  }

  const result = await geminiService.healthCheck();
  return sendSuccess(res, "Gemini health check complete.", result, 200);
};