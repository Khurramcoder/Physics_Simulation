import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Gemini Client Initialization
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Route for AI Physics Tutor & Problem Solver
  app.post("/api/gemini/solve", async (req, res) => {
    try {
      const { prompt, contextTopic } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured in the workspace settings.",
        });
      }

      const systemInstruction = `You are a world-class theoretical and experimental physics professor specializing in Electromagnetism, Electromagnetic Induction (EMI), Maxwell's Equations, and Inductance.
Your explanations are mathematically rigorous, intuitive, engaging, and formatted beautifully using standard LaTeX enclosed in $...$ for inline formulas and $$...$$ for block formulas.
Break down explanations into:
1. Core Physical Principle
2. Step-by-Step Mathematical Derivation or Calculation with clear variables and SI units
3. Physical Intuition & Lenz's Law direction analysis (Right-Hand Rules)
4. Practical Engineering applications (e.g. induction heaters, maglev, transformers, generators, power grids)

When given numerical questions, provide exact numbers, units (Henrys, Webers, Volts, Teslas), and sanity checks.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: `Topic Context: ${contextTopic || "Electromagnetic Induction and Inductance"}\n\nUser Question:\n${prompt}`,
        config: {
          systemInstruction,
        },
      });

      return res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      return res.status(500).json({
        error: error.message || "Failed to generate AI physics response",
      });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`⚡ EMI Master Server running on http://localhost:${PORT}`);
  });
}

startServer();
