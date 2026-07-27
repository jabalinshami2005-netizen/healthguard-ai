// Settings component allowing local database resetting and API keys configuration
import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Key, Database, RefreshCw, Eye, EyeOff, Save, Trash2, CheckCircle2 } from "lucide-react";

export default function SettingsPanel() {
  const { geminiKey, firebaseConfig, saveKeys, clearKeys, resetDatabase } = useApp();
  
  const [localGeminiKey, setLocalGeminiKey] = useState(geminiKey);
  const [showKey, setShowKey] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  
  // Format Firebase Config back to string for the textarea
  const [configString, setConfigString] = useState(
    firebaseConfig ? JSON.stringify(firebaseConfig, null, 2) : ""
  );

  const [savedMsg, setSavedMsg] = useState(false);
  const [resetMsg, setResetMsg] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    let parsedConfig = null;
    if (configString.trim()) {
      try {
        parsedConfig = JSON.parse(configString);
      } catch (err) {
        alert("Invalid Firebase Configuration JSON. Please check your syntax.");
        return;
      }
    }
    
    saveKeys(localGeminiKey, parsedConfig);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  };

  const handleClear = () => {
    if (window.confirm("Are you sure you want to delete configured keys and revert to Demo Mode?")) {
      clearKeys();
      setLocalGeminiKey("");
      setConfigString("");
      alert("Credentials cleared. Reverted to Demo Mode.");
    }
  };

  const handleResetDb = () => {
    if (window.confirm("This will reset the local database to the default sample records. All your new reports and alerts will be overwritten. Proceed?")) {
      resetDatabase();
      setResetMsg(true);
      setTimeout(() => setResetMsg(false), 3000);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Configuration Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
            <Key size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">API Keys & Integrations</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">Configure real Firebase and Gemini API connections</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Gemini Key */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Gemini API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                value={localGeminiKey}
                onChange={(e) => setLocalGeminiKey(e.target.value)}
                placeholder="Enter Gemini API Key (e.g. AIzaSy...)"
                className="w-full pr-12 form-input"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Used by AI Agents to plan visits, parse field notes, suggest follow-ups, and generate insights.
            </p>
          </div>

          {/* Firebase Config JSON */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Firebase Config JSON
            </label>
            <textarea
              rows={6}
              value={configString}
              onChange={(e) => setConfigString(e.target.value)}
              placeholder={`{\n  "apiKey": "...",\n  "authDomain": "...",\n  "projectId": "...",\n  "storageBucket": "...",\n  "messagingSenderId": "...",\n  "appId": "..."\n}`}
              className="w-full font-mono text-xs form-input focus:ring-blue-500"
            />
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Paste the Firebase Config object from your Firebase console to enable cloud storage and real user accounts.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-50 dark:border-slate-800">
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors shadow-md shadow-blue-500/10"
            >
              <Save size={16} />
              <span>Save Configuration</span>
            </button>

            {(geminiKey || firebaseConfig) && (
              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl border border-red-200 hover:bg-red-50 text-red-500 font-medium text-sm transition-colors dark:border-red-950/30 dark:hover:bg-red-950/20"
              >
                <Trash2 size={16} />
                <span>Disconnect Keys</span>
              </button>
            )}

            {savedMsg && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-500 animate-pulse">
                <CheckCircle2 size={14} />
                Saved & Reconnected.
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Database Management Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl">
            <Database size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Database Operations</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">Manage the local mock database storage</p>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            In Demo Mode, HealthGuard AI stores reports, alerts, follow-ups, and custom users directly in your browser's local storage. You can reset it to clear any changes you made and restore the default demo records (3 villages, 10 patients, etc.).
          </p>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleResetDb}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-medium text-sm transition-colors shadow-md shadow-amber-500/10"
            >
              <RefreshCw size={16} />
              <span>Reset to Demo Data</span>
            </button>

            {resetMsg && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-500 animate-pulse">
                <CheckCircle2 size={14} />
                Demo database reset complete.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
