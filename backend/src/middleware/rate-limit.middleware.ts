import rateLimit from "express-rate-limit";
import { sendError } from "../utils/response.js";

export const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 contact submissions per 15-minute window
  standardHeaders: true, // Return standard RateLimit headers in response
  legacyHeaders: false, // Disable X-RateLimit-* headers
  handler: (_req, res) => {
    return sendError(
      res,
      "Too many contact submissions from this IP address. Please wait a few minutes before trying again.",
      undefined,
      429
    );
  },
});

export const consoleRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 10, // Limit each IP to 10 console AI queries per minute
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    return sendError(
      res,
      "You are chatting too fast. The terminal needs a moment to catch its breath.",
      undefined,
      429
    );
  },
});
