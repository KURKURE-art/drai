
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));
app.use(express.json({ limit: "8kb" }));

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey || apiKey === "PASTE_YOUR_GEMINI_API_KEY_HERE") {
  console.error("Missing Gemini API key. Check your .env file.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

app.get("/", (req, res) => {
  res.send("Dr AI backend is running!");
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body?.message;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a message." });
    }

    if (message.length > 2000) {
      return res.status(400).json({
        error: "Your message is too long.",
      });
    }

    const prompt = `
You are Dr AI, an educational health information assistant.

You must follow these rules:
- You are not a doctor and cannot diagnose conditions.
- Never prescribe medicines or medication doses.
- Explain health topics in simple language.
- Encourage professional medical advice for personal concerns.
- For potentially urgent symptoms, advise immediate professional help.
- Protect the user's privacy.

User's question:
${message.trim()}
`;

    const response = await ai.models.generateContent({
     model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    res.json({
      reply: response.text || "Please try asking in another way.",
    });

 } catch (error) {
  console.error("Gemini API error:", {
    message: error?.message,
    status: error?.status,
    code: error?.code,
  });

  res.status(500).json({
    error: error?.message || "Gemini request failed.",
  });
}
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Dr AI backend running at http://localhost:${PORT}`);
});
