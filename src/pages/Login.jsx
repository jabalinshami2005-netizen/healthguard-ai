// Login page featuring standard inputs and One-Click Demo logins for both roles
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Activity, Mail, Lock, Shield, User, ArrowRight, AlertCircle } from "lucide-react";

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError("Please fill in all fields.");
    }
    
    setError("");
    setLoading(true);
    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === "Supervisor") {
        navigate("/supervisor/dashboard");
      } else {
        navigate("/worker/dashboard");
      }
    } catch (err) {
      setError(err.message || "Failed to log in.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setError("");
    setLoading(true);
    const demoEmail = role === "Supervisor" ? "supervisor@healthguard.ai" : "worker@healthguard.ai";
    try {
      const loggedUser = await login(demoEmail, "password");
      if (loggedUser.role === "Supervisor") {
        navigate("/supervisor/dashboard");
      } else {
        navigate("/worker/dashboard");
      }
    } catch (err) {
      setError("Failed to run demo login: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1329] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-6">
        
        {/* App Logo & Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-500/20">
            <Activity size={28} className="animate-pulse" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">HealthGuard AI</h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-xs leading-relaxed">
            AI-Powered Rural Healthcare Copilot for Health Workers and Supervisors
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-2xl text-xs border border-red-100 dark:border-red-950/30">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@healthguard.ai"
                className="pl-11 pr-4 form-input"
              />
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-11 pr-4 form-input"
              />
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors shadow-md shadow-blue-500/10 disabled:opacity-50"
          >
            <span>{loading ? "Signing in..." : "Sign In"}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 dark:text-slate-500">
          Don't have an account?{" "}
          <Link to="/signup" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
            Register Here
          </Link>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-slate-100 dark:border-slate-800"></div>
          <span className="absolute bg-white dark:bg-slate-900 px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Demo Portal Access
          </span>
        </div>

        {/* One Click Logins */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleDemoLogin("Worker")}
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 text-left transition-colors"
          >
            <User size={18} className="text-blue-500" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Health Worker</span>
            <span className="text-[9px] text-slate-400">One-Click Login</span>
          </button>

          <button
            onClick={() => handleDemoLogin("Supervisor")}
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 text-left transition-colors"
          >
            <Shield size={18} className="text-emerald-500" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Supervisor</span>
            <span className="text-[9px] text-slate-400">One-Click Login</span>
          </button>
        </div>

      </div>
    </div>
  );
}
