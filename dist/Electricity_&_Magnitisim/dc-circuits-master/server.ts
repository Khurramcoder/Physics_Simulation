import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini Client
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  // AI Tutor explanation endpoint
  app.post("/api/gemini/tutor", async (req, res) => {
    try {
      const { topic, question, context } = req.body;
      if (!question) {
        return res.status(400).json({ error: "Question is required" });
      }

      if (!ai) {
        // High quality fallback explanation if API key is not configured yet
        return res.json({
          text: `### Physics Explanation: ${topic || "DC Circuits"}

**Core Physical Concept:**
In direct current (DC) circuits, electric charge carriers (electrons) undergo directed drift motion superimposed on random thermal velocity under an electrostatic potential gradient $\\vec{E} = -\\nabla V$.

**Key Formulae:**
- Current density: $J = n e v_d = \\sigma E$
- Ohm's Law: $V = I R$ where $R = \\rho \\frac{L}{A}$
- Internal Resistance & Terminal Voltage: $V_{\\text{term}} = \\mathcal{E} - I r$
- Kirchhoff's Current Law: $\\sum I_{\\text{in}} = \\sum I_{\\text{out}}$ (Conservation of Charge)
- Kirchhoff's Voltage Law: $\\sum \\Delta V = 0$ (Conservation of Energy)
- RC Transient Charging: $q(t) = C\\mathcal{E}(1 - e^{-t/RC})$, $\\tau = RC$

**Insight on your question:**
${question}

*Tip: You can configure your Gemini API Key in the Settings > Secrets menu for personalized live AI tutoring.*`,
        });
      }

      const prompt = `You are a world-class MIT / Caltech physics professor and interactive physics tutor specializing in electromagnetism and DC circuit analysis.
Explain the following concept or solve the student's question with crystal clear mathematical rigor, intuitive physical analogies, LaTeX formulas (use standard LaTeX like $V = IR$ or $$q(t) = CE(1 - e^{-t/RC})$$), and practical engineering context.

Context: ${context || "DC Circuits Learning Platform"}
Topic: ${topic || "General DC Circuits"}
Student Question: ${question}

Provide a structured, engaging, and clear response.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      res.json({ text: response.text || "No response generated" });
    } catch (error: any) {
      console.error("Gemini Tutor Error:", error);
      res.status(500).json({
        error: error.message || "Failed to generate AI explanation",
      });
    }
  });

  // Numerical Circuit Problem Solver
  app.post("/api/gemini/solve", async (req, res) => {
    try {
      const { problemText, circuitData } = req.body;
      if (!problemText) {
        return res.status(400).json({ error: "Problem text is required" });
      }

      if (!ai) {
        return res.json({
          solution: `### Worked Solution

**Given Parameters & Circuit Analysis:**
- Problem: ${problemText}

**Step 1: Identify Conservation Laws**
Apply Kirchhoff's Current Law (KCL) at each essential node and Kirchhoff's Voltage Law (KVL) around independent meshes.

**Step 2: Circuit Equations**
1. Mesh 1: $\\sum V_1 = \\mathcal{E}_1 - I_1 R_1 - (I_1 - I_2) R_3 = 0$
2. Mesh 2: $\\sum V_2 = -I_2 R_2 - \\mathcal{E}_2 - (I_2 - I_1) R_3 = 0$

**Step 3: Numerical Resolution**
Substitute the circuit component values into the simultaneous linear system to extract branch currents $I_k$ and nodal potentials $V_n$.

*Configure your GEMINI_API_KEY in Settings > Secrets for instant custom solving.*`,
        });
      }

      const prompt = `You are an expert electrical engineer and physics educator. Solve the following DC circuit problem step-by-step.
Include:
1. Physical Principles & Assumptions
2. Circuit Diagram Equation Formulation (KVL / KCL / Thevenin / Norton / Mesh Analysis)
3. Step-by-Step Algebraic Derivation with clean LaTeX
4. Final Numerical Values with precise SI Units and physical interpretation.

Problem: ${problemText}
Additional Circuit Data: ${JSON.stringify(circuitData || {})}

Format your response cleanly in Markdown with LaTeX for all equations.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      res.json({ solution: response.text || "No solution generated" });
    } catch (error: any) {
      console.error("Gemini Solve Error:", error);
      res.status(500).json({
        error: error.message || "Failed to solve circuit problem",
      });
    }
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`⚡ DC Circuits Master Server running at http://localhost:${PORT}`);
  });
}

startServer();
