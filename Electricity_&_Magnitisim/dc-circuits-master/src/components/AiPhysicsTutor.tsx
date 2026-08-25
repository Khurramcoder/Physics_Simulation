import React, { useState } from "react";
import { MathFormula } from "./MathFormula";
import { Sparkles, Send, Bot, User, HelpCircle, ArrowRight, Loader2 } from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

export const AiPhysicsTutor: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      sender: "ai",
      text: "Hello! I am your AI DC Circuits Physics Tutor powered by Gemini. Ask me any conceptual question, request step-by-step formula derivations, or paste any numerical circuit problem to solve!",
      timestamp: "Just now",
    },
  ]);

  const [inputQuery, setInputQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const samplePrompts = [
    "Why does terminal voltage decrease as load current increases?",
    "Derive the relationship between Drift Velocity and Electric Current: I = nAv_de",
    "A 12V battery with internal resistance 0.8Ω is connected to a 5.2Ω load. Find current and terminal voltage.",
    "Explain the balancing condition of a Wheatstone Bridge using Kirchhoff's Laws.",
  ];

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/gemini/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: "DC Circuits",
          userQuestion: textToSend,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to connect to AI server");
      }

      const data = await response.json();
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: data.reply || "I have analyzed your request. Let's explore the physical principles of DC circuits.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: "I encountered an error reaching the physics server. Please verify your connection or Gemini API configuration.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="module-ai-tutor" className="w-full rounded-2xl bg-slate-900/90 border border-violet-500/30 p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-400">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">AI DC Physics Tutor & Problem Solver</h2>
            <p className="text-xs text-violet-400">Powered by Gemini 2.5 • Concept Derivations, Numericals & Step-by-Step Analysis</p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-mono bg-violet-950 border border-violet-500/40 text-violet-300 w-fit">
          AI ACTIVE
        </span>
      </div>

      {/* Suggested Prompt Chips */}
      <div className="mt-4 mb-4">
        <div className="text-[11px] font-mono text-slate-400 mb-2 flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-violet-400" />
          Quick Physics Prompts:
        </div>
        <div className="flex flex-wrap gap-2">
          {samplePrompts.map((prompt, idx) => (
            <button
              key={idx}
              id={`btn-sample-prompt-${idx}`}
              onClick={() => handleSendMessage(prompt)}
              className="text-left text-xs bg-slate-950/70 hover:bg-violet-950/40 text-slate-300 hover:text-violet-200 border border-slate-800 hover:border-violet-500/40 rounded-xl px-3 py-2 transition flex items-center gap-2"
            >
              <span className="truncate max-w-[280px] sm:max-w-md">{prompt}</span>
              <ArrowRight className="w-3 h-3 text-violet-400 shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="h-[380px] overflow-y-auto space-y-4 p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            <div
              className={`p-2 rounded-xl border shrink-0 ${
                msg.sender === "user"
                  ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
                  : "bg-violet-500/20 text-violet-300 border-violet-500/40"
              }`}
            >
              {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed ${
                msg.sender === "user"
                  ? "bg-cyan-950/40 text-cyan-100 border border-cyan-500/30 rounded-tr-none"
                  : "bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none"
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>
              <div className="mt-2 text-[10px] font-mono text-slate-500 text-right">{msg.timestamp}</div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-violet-500/20 text-violet-300 border border-violet-500/40 shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl rounded-tl-none bg-slate-900 border border-slate-800 text-xs text-violet-300 flex items-center gap-2 font-mono">
              <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
              Gemini Physics Engine analyzing circuit equations...
            </div>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="mt-4 flex gap-2">
        <input
          id="input-ai-tutor"
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSendMessage();
          }}
          placeholder="Ask a DC circuits question, request derivation, or solve numericals..."
          className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition"
        />
        <button
          id="btn-send-ai-tutor"
          onClick={() => handleSendMessage()}
          disabled={isLoading || !inputQuery.trim()}
          className={`px-5 py-3 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
            isLoading || !inputQuery.trim()
              ? "opacity-50 cursor-not-allowed bg-slate-800 text-slate-500"
              : "bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-600/20"
          }`}
        >
          <Send className="w-4 h-4" /> Send
        </button>
      </div>
    </div>
  );
};
