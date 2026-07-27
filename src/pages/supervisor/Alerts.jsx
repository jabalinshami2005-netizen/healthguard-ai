// Alert queue panel for supervisors to monitor critical incidents and village inactivity alerts
import React from "react";
import { useApp } from "../../context/AppContext";
import { dbService } from "../../services/dbService";
import { 
  Bell, 
  MapPin, 
  User, 
  CheckCircle, 
  AlertOctagon, 
  ShieldAlert, 
  AlertTriangle,
  Calendar,
  Layers
} from "lucide-react";

export default function Alerts() {
  const { alerts, refreshData } = useApp();

  const handleResolveAlert = async (alertId) => {
    if (window.confirm("Mark this alert as resolved?")) {
      try {
        await dbService.updateDoc("alerts", alertId, { resolved: true });
        refreshData();
      } catch (err) {
        console.error("Error resolving alert:", err);
      }
    }
  };

  const activeAlerts = alerts.filter(a => !a.resolved);
  const resolvedAlerts = alerts.filter(a => a.resolved);

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Operations Alerts</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Real-time alerts for missed vaccinations, pregnancy bp checks, and village inactivity</p>
        </div>

        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100/40 dark:border-red-950/20">
          {activeAlerts.length} Unresolved Incidents
        </span>
      </div>

      {/* Main Grid */}
      <div className="space-y-6">
        
        {/* Active Alerts */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Active Alerts Queue</h3>

          {activeAlerts.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl text-sm text-slate-400">
              All alerts resolved. Good work!
            </div>
          ) : (
            <div className="space-y-3">
              {activeAlerts.map((alt) => {
                const isHigh = alt.priority === "High";
                const isPregnancy = alt.type === "Pregnancy";
                const isVacc = alt.type === "Vaccination";
                
                return (
                  <div 
                    key={alt.id}
                    className={`bg-white dark:bg-slate-900 border rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover-scale ${
                      isHigh 
                        ? "border-red-150 dark:border-red-950/30" 
                        : "border-amber-150 dark:border-amber-950/30"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`p-3 rounded-2xl shrink-0 ${
                        isHigh
                          ? "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400"
                          : "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400"
                      }`}>
                        {isHigh ? <AlertOctagon size={20} /> : <AlertTriangle size={20} />}
                      </div>

                      {/* Content */}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            isPregnancy ? "bg-pink-100 text-pink-700 dark:bg-pink-950/20 dark:text-pink-400" : (isVacc ? "bg-blue-100 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400" : "bg-slate-150 text-slate-700 dark:bg-slate-800 dark:text-slate-400")
                          }`}>
                            {alt.type}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                            <Calendar size={10} />
                            {alt.date}
                          </span>
                        </div>
                        
                        <p className="text-sm font-semibold text-slate-800 dark:text-white leading-tight">
                          {alt.message}
                        </p>
                        
                        <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                          Target Focus: <strong>{alt.target}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Resolve button */}
                    <button
                      onClick={() => handleResolveAlert(alt.id)}
                      className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-semibold transition-colors shrink-0 ${
                        isHigh
                          ? "bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400"
                          : "bg-amber-50 hover:bg-amber-100 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400"
                      }`}
                    >
                      <CheckCircle size={14} />
                      <span>Resolve Alert</span>
                    </button>

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Resolved Alerts */}
        {resolvedAlerts.length > 0 && (
          <div className="space-y-3 pt-4">
            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Resolved Archives</h3>
            
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 opacity-60">
              {resolvedAlerts.map((alt) => (
                <div 
                  key={alt.id}
                  className="bg-slate-50/50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800/40 rounded-2xl p-4 flex items-center justify-between text-xs gap-4"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle size={16} className="text-emerald-500 shrink-0" />
                    <div>
                      <span className="font-semibold text-slate-700 dark:text-slate-350">{alt.message}</span>
                      <span className="text-[10px] text-slate-450 block mt-0.5">Resolved Archive • Target: {alt.target}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0">{alt.date}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
