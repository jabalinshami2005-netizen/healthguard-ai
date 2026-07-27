// Chat-style panel for supervisor to query the AI Insights Agent
import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { aiService } from "../../services/aiService";
import { 
  BrainCircuit, 
  Send, 
  Sparkles, 
  User, 
  HelpCircle, 
  MessageSquare, 
  AlertCircle 
} from "lucide-react";

export default function Insights() {
  const { reports, alerts } = useApp();
  
  const [messages, setMessages] = useState([
    {
      id: "msg-1",
      sender: "AI",
      text: "Hello! I am your HealthGuard AI operations analyst. I have compiled all recent field reports and active alerts. Ask me which sectors or cases require intervention today.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputQuery, setInputQuery] = useState("");
  const [loading, setLoading] = useState(false);
  
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (queryText) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim()) return;

    // Add user message
    const userMsg = {
      id: `msg-user-${Date.now()}`,
      sender: "User",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputQuery("");
    setLoading(true);

    try {
      // Query Gemini
      const response = await aiService.generateSupervisorInsights(reports, alerts, textToSend);
      
      const aiMsg = {
        id: `msg-ai-${Date.now()}`,
        sender: "AI",
        text: response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg = {
        id: `msg-err-${Date.now()}`,
        sender: "AI",
        text: "I encountered an error analyzing the report data: " + err.message,
        isError: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (q) => {
    handleSend(q);
  };

  // Custom renderer to format basic Markdown from Gemini
  const formatMarkdown = (text) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith("###")) {
        return <h3 key={idx} className="text-sm font-bold text-slate-800 dark:text-white mt-3 mb-1.5">{line.replace("###", "").trim()}</h3>;
      }
      if (line.startsWith("####")) {
        return <h4 key={idx} className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-2 mb-1">{line.replace("####", "").trim()}</h4>;
      }
      
      // Bullet points
      if (line.trim().startsWith("*") || line.trim().startsWith("-")) {
        const content = line.trim().replace(/^[\*\-]\s+/, "");
        return (
          <li key={idx} className="ml-4 list-disc text-xs leading-relaxed text-slate-600 dark:text-slate-400 my-1">
            {parseBold(content)}
          </li>
        );
      }

      // Default paragraph
      return line.trim() ? (
        <p key={idx} className="text-xs leading-relaxed text-slate-605 dark:text-slate-400 my-1.5">
          {parseBold(line)}
        </p>
      ) : null;
    });
  };

  // Helper to parse inline **bold**
  const parseBold = (text) => {
    const parts = text.split(/\*\*([^*]+)\*\*/g);
    return parts.map((part, i) => {
      // odd indices correspond to matches captured inside **...**
      return i % 2 === 1 ? <strong key={i} className="font-bold text-slate-800 dark:text-white">{part}</strong> : part;
    });
  };

  const quickQuestions = [
    "Which villages need attention?",
    "Show high priority pregnancy cases",
    "List missed vaccination reports"
  ];

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col justify-between max-w-4xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
      {/* Panel Header */}
      <div className="h-16 border-b border-slate-50 dark:border-slate-800 px-6 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-850 shrink-0">
        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
          <BrainCircuit size={18} className="animate-pulse" />
        </div>
        <div>
          <h3 className="text-xs font-bold text-slate-800 dark:text-white">AI Operations Analyst</h3>
          <p className="text-[10px] text-slate-400">Powered by Gemini AI • Analysis updated live</p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => {
          const isAI = msg.sender === "AI";
          return (
            <div 
              key={msg.id}
              className={`flex items-start gap-3.5 max-w-[85%] ${isAI ? "mr-auto text-left" : "ml-auto flex-row-reverse text-left"}`}
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                isAI 
                  ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" 
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-350"
              }`}>
                {isAI ? <BrainCircuit size={16} /> : <User size={16} />}
              </div>

              {/* Chat bubble */}
              <div className="space-y-1">
                <div className={`p-4 rounded-2xl ${
                  isAI 
                    ? (msg.isError ? "bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 border border-red-100/50" : "bg-slate-50 dark:bg-slate-800/40 border border-slate-100/50 dark:border-slate-800/25") 
                    : "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                }`}>
                  {isAI ? (
                    <div>{formatMarkdown(msg.text)}</div>
                  ) : (
                    <p className="text-xs leading-relaxed">{msg.text}</p>
                  )}
                </div>
                
                <span className={`text-[9px] text-slate-400 block px-1 ${!isAI && "text-right"}`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start gap-3.5 mr-auto max-w-[80%]">
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <BrainCircuit size={16} className="animate-spin" />
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100/50 dark:border-slate-850 flex items-center gap-2">
              <div className="loader w-4 h-4 mr-1" />
              <span className="text-xs text-slate-450 font-medium">AI Agent is auditing datasets...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input & Quick Suggestions Footer */}
      <div className="border-t border-slate-50 dark:border-slate-800 p-4 space-y-3 bg-white dark:bg-slate-900 shrink-0">
        
        {/* Quick questions */}
        {messages.length === 1 && !loading && (
          <div className="space-y-1.5">
            <span className="text-[9px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
              <HelpCircle size={10} />
              Quick Queries
            </span>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuickQuestion(q)}
                  className="px-3 py-1.5 text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100/40 dark:border-blue-950/30 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TextInput form */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-3"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            disabled={loading}
            placeholder="Type your question (e.g. Which villages need attention?)..."
            className="flex-1 form-input py-3.5 focus:ring-blue-500 text-xs"
          />
          
          <button
            type="submit"
            disabled={loading || !inputQuery.trim()}
            className="p-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors shadow-md shadow-blue-500/10 disabled:opacity-50"
          >
            <Send size={16} />
          </button>
        </form>
      </div>

    </div>
  );
}
