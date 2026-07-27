// Top header component providing theme toggling and integration status indicators
import React from "react";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { Sun, Moon, Link2, Info, UserCircle } from "lucide-react";

export default function Header({ pageTitle }) {
  const { user } = useAuth();
  const { theme, toggleTheme, geminiKey, firebaseConfig } = useApp();

  const isRealFirebase = !!firebaseConfig?.apiKey;
  const isRealGemini = !!geminiKey;

  return (
    <header className="h-20 border-b border-slate-100 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30 lg:h-24">
      {/* Title */}
      <div>
        <h1 className="text-xl lg:text-2xl font-bold text-slate-800 dark:text-white leading-tight">
          {pageTitle || "Overview"}
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500 hidden sm:block">
          Rural Healthcare Operations Copilot
        </p>
      </div>

      {/* Toolbar actions */}
      <div className="flex items-center gap-4">
        {/* API / DB Connection Status Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800">
          <div className={`w-2 h-2 rounded-full ${
            isRealFirebase && isRealGemini 
              ? "bg-emerald-500 shadow-md shadow-emerald-500/20" 
              : "bg-amber-500 shadow-md shadow-amber-500/20"
          }`} />
          <span className="text-slate-600 dark:text-slate-300 hidden md:inline">
            {isRealFirebase && isRealGemini ? "Live Mode" : "Demo Mode"}
          </span>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100/50 dark:border-slate-800/30 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Toggle Theme"
        >
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Quick User display */}
        <div className="flex items-center gap-2 border-l border-slate-100 dark:border-slate-800 pl-4">
          <div className="hidden md:flex flex-col text-right">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{user?.name}</span>
            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">{user?.role}</span>
          </div>
          <UserCircle size={32} className="text-slate-400 dark:text-slate-600" />
        </div>
      </div>
    </header>
  );
}
