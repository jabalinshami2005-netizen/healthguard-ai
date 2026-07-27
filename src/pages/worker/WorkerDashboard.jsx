// Health Worker Dashboard featuring task cards, followups list, and the Gemini-powered daily planner agent
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useApp } from "../../context/AppContext";
import { aiService } from "../../services/aiService";
import { dbService } from "../../services/dbService";
import AddTaskModal from "../../components/AddTaskModal";
import { 
  Home, 
  MapPin, 
  Users, 
  Calendar, 
  CheckCircle, 
  Circle, 
  ChevronRight, 
  Sparkles, 
  User, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  TrendingUp
} from "lucide-react";

export default function WorkerDashboard() {
  const { user } = useAuth();
  const { villages, patients, tasks, followups, refreshData } = useApp();
  const navigate = useNavigate();

  // Selected village (defaults to Kovilpatti as requested)
  const [selectedVillageName, setSelectedVillageName] = useState("Kovilpatti");

  // AI Plan states
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [aiPlan, setAiPlan] = useState(null);

  // Add Task modal state
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);

  // Filter datasets
  const activeVillage = villages.find(v => v.name === selectedVillageName) || {
    name: "Kovilpatti", population: 1200, lastVisited: "2026-07-07", status: "Active"
  };

  const villageTasks = tasks.filter(t => t.village === selectedVillageName);
  const villagePatients = patients.filter(p => p.village === selectedVillageName);
  const workerFollowups = followups.filter(f => f.village === selectedVillageName && f.status === "Pending");

  // Toggle local task status
  const handleToggleTask = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === "Pending" ? "Completed" : "Pending";
    try {
      await dbService.updateDoc("tasks", taskId, { status: nextStatus });
      refreshData();
    } catch (err) {
      console.error("Error updating task status:", err);
    }
  };

  // Run AI Daily Planner Agent
  const handleGeneratePlan = async () => {
    setLoadingPlan(true);
    setAiPlan(null);
    try {
      const plan = await aiService.generateDailyPlan(
        selectedVillageName,
        villageTasks,
        villagePatients
      );
      setAiPlan(plan);
    } catch (err) {
      alert("Failed to generate plan: " + err.message);
    } finally {
      setLoadingPlan(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="rounded-3xl premium-gradient p-6 lg:p-8 text-white relative overflow-hidden shadow-md">
        <div className="relative z-10 space-y-2 max-w-xl">
          <h2 className="text-xl lg:text-2xl font-bold">Good morning, {user?.name || "Health Worker"}!</h2>
          <p className="text-sm text-blue-100 leading-relaxed">
            Welcome back to your operations copilot. You have {villageTasks.filter(t => t.status === "Pending").length} pending visits scheduled for today in Kovilpatti.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate("/worker/report")}
              className="inline-flex items-center gap-2 bg-white text-blue-700 px-4 py-2.5 rounded-2xl font-semibold text-xs hover:bg-blue-50 transition-colors shadow-lg shadow-black/10"
            >
              <span>Submit Visit Report</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 flex items-center justify-center">
          <Sparkles size={160} />
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Village Details and Today's Tasks */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Village Info Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
                <MapPin size={24} />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Sector</span>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">{activeVillage.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Rural Division Block</p>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-6 border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-4 md:pt-0 md:pl-6">
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold uppercase">Population</span>
                <span className="font-bold text-sm text-slate-700 dark:text-slate-200">{activeVillage.population}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold uppercase">Coverage</span>
                <span className="font-bold text-sm text-slate-700 dark:text-slate-200">92%</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold uppercase">Last Visit</span>
                <span className="font-bold text-xs text-slate-700 dark:text-slate-200">{activeVillage.lastVisited}</span>
              </div>
            </div>
          </div>

          {/* Today's Tasks list */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Today's Scheduled Tasks</h3>
                <p className="text-xs text-slate-400">Visits requested by the community and clinic supervisor</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAddTaskOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-semibold text-xs hover:bg-blue-700 transition-colors"
                >
                  + Add Task
                </button>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                  {villageTasks.length} Scheduled
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {villageTasks.map((tsk) => {
                const isPending = tsk.status === "Pending";
                return (
                  <div 
                    key={tsk.id}
                    className={`flex items-start gap-4 p-4 rounded-2xl border transition-all duration-200 ${
                      isPending 
                        ? "bg-slate-50/50 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800" 
                        : "bg-emerald-50/10 dark:bg-emerald-950/5 border-emerald-100/40 dark:border-emerald-950/20 opacity-70"
                    }`}
                  >
                    <button 
                      onClick={() => handleToggleTask(tsk.id, tsk.status)}
                      className="p-1 hover:scale-110 text-slate-400 dark:text-slate-600 hover:text-blue-500 transition-all shrink-0 mt-0.5"
                    >
                      {isPending ? <Circle size={18} /> : <CheckCircle size={18} className="text-emerald-500" />}
                    </button>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-semibold ${isPending ? "text-slate-800 dark:text-slate-200" : "line-through text-slate-500"}`}>
                          {tsk.title}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          tsk.priority === "High" ? "bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        }`}>
                          {tsk.priority}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {tsk.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Task Planner Section */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Sparkles size={18} className="text-blue-500 animate-pulse" />
                  <span>AI Daily Task Agent</span>
                </h3>
                <p className="text-xs text-slate-400">Optimize today's field route and priority order using Gemini</p>
              </div>

              <button
                onClick={handleGeneratePlan}
                disabled={loadingPlan}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs transition-colors shadow-md shadow-blue-500/10 disabled:opacity-50 shrink-0"
              >
                {loadingPlan ? (
                  <>
                    <div className="loader mr-1" />
                    <span>Analyzing Tasks...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={14} />
                    <span>Generate Today's Plan</span>
                  </>
                )}
              </button>
            </div>

            {/* AI Output Result */}
            {aiPlan && (
              <div className="space-y-4 border-t border-slate-50 dark:border-slate-800 pt-6 animate-fadeIn">
                
                {/* 1. Priority Visits */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Critical Priority Visits</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {aiPlan.priorityVisits.map((item, idx) => (
                      <div key={idx} className="p-3.5 bg-red-50/30 dark:bg-red-950/10 border border-red-100/50 dark:border-red-950/30 rounded-2xl flex items-start gap-2.5">
                        <AlertTriangle size={16} className="text-red-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">{item.patientName}</span>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">{item.reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Suggested Route Order */}
                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Suggested Visit Order</h4>
                  <div className="flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100/50 dark:border-slate-800/30">
                    {aiPlan.suggestedOrder.map((name, idx) => (
                      <React.Fragment key={idx}>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
                          <span className="w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 font-bold text-[9px] flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{name}</span>
                        </div>
                        {idx < aiPlan.suggestedOrder.length - 1 && (
                          <ChevronRight size={14} className="text-slate-300 dark:text-slate-600 shrink-0" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* 3. AI Recommendations */}
                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Clinical Recommendations</h4>
                  <ul className="space-y-2">
                    {aiPlan.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            )}
          </div>
        </div>

        {/* Right Column: Pending Followups */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Clock size={18} className="text-amber-500" />
                <span>Pending Follow-ups</span>
              </h3>
              <p className="text-xs text-slate-400">Actions generated by historical visit reports</p>
            </div>

            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {workerFollowups.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No pending follow-ups in Kovilpatti.
                </div>
              ) : (
                workerFollowups.map((fol) => (
                  <div 
                    key={fol.id}
                    className="p-4 bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-2 hover-scale"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <User size={12} className="text-slate-400" />
                        {fol.patientName}
                      </span>
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                        fol.priority === "High" 
                          ? "bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400" 
                          : "bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400"
                      }`}>
                        {fol.priority}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                      {fol.action}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 border-t border-slate-100/50 dark:border-slate-800/50 pt-2">
                      <span className="flex items-center gap-1">
                        <Calendar size={10} />
                        Next visit: {fol.nextVisitDate}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      <AddTaskModal 
        isOpen={isAddTaskOpen} 
        onClose={() => setIsAddTaskOpen(false)} 
        defaultVillage={selectedVillageName} 
      />

    </div>
  );
}
