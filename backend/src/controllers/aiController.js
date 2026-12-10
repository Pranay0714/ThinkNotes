import { enhanceText } from "../services/wordglowService.js";

export async function enhanceNote(req, res) {
  try {
    const { text, mode = "improve" } = req.body || {};

    if (typeof text !== "string" || !text.trim() || text.length > 12000) {
      return res.status(400).json({
        message: "Text is required (maximum 12000 characters)",
      });
    }

    const allowedModes = [
      "improve",
      "grammar",
      "professional",
      "concise",
      "clarity",
    ];

    if (!allowedModes.includes(mode)) {
      return res.status(400).json({
        message: "Invalid AI improvement mode",
      });
    }

    if (!process.env.GEMINI_KEY?.trim()) return res.status(503).json({ message: "WordGlow AI is not configured" });
    const result = await enhanceText(text, mode);

    res.status(200).json(result);
  } catch (error) {
    console.error("Error enhancing note:", error);

    res.status(500).json({
      message: "Failed to enhance note",
    });
  }
}