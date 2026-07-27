// Page listing all tasks and visits for the health worker
import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { dbService } from "../../services/dbService";
import AddTaskModal from "../../components/AddTaskModal";
import { 
  ClipboardList, 
  MapPin, 
  Phone, 
  Home, 
  User, 
  AlertTriangle, 
  CheckCircle2, 
  Circle,
  Filter
} from "lucide-react";

export default function WorkerTasks() {
  const { tasks, patients, villages, refreshData } = useApp();
  const [villageFilter, setVillageFilter] = useState("All");
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);

  const handleToggleTaskStatus = async (taskId, currentStatus) => {
    const nextStatus = currentStatus === "Pending" ? "Completed" : "Pending";
    try {
      await dbService.updateDoc("tasks", taskId, { status: nextStatus });
      refreshData();
    } catch (err) {
      console.error("Error updating task status:", err);
    }
  };

  const getPatientDetails = (patientId) => {
    return patients.find(p => p.id === patientId) || {};
  };

  const filteredTasks = villageFilter === "All" 
    ? tasks 
    : tasks.filter(t => t.village === villageFilter);

  const completedCount = filteredTasks.filter(t => t.status === "Completed").length;
  const pendingCount = filteredTasks.filter(t => t.status === "Pending").length;

  return (
    <div className="space-y-6">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Field Tasks & Visits</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Manage patient visits, check-ups, and immunization registries</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddTaskOpen(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold transition-all shadow-md shadow-blue-500/10 shrink-0"
          >
            + Add Task
          </button>

          {/* Filter */}
          <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 px-3 py-2 rounded-2xl">
            <Filter size={14} className="text-slate-400" />
            <span className="text-xs font-semibold text-slate-500">Village:</span>
            <select
              value={villageFilter}
              onChange={(e) => setVillageFilter(e.target.value)}
              className="text-xs font-bold text-slate-700 dark:text-slate-200 bg-transparent focus:outline-none"
            >
              <option value="All">All Villages</option>
              {villages.map(v => (
                <option key={v.id} value={v.name}>{v.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Visits</span>
          <span className="text-lg font-bold text-slate-800 dark:text-white">{filteredTasks.length}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Pending Checks</span>
          <span className="text-lg font-bold text-amber-500">{pendingCount}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Completed</span>
          <span className="text-lg font-bold text-emerald-500">{completedCount}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Task Adherence</span>
          <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
            {filteredTasks.length > 0 ? Math.round((completedCount / filteredTasks.length) * 100) : 0}%
          </span>
        </div>
      </div>

      {/* Task List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTasks.length === 0 ? (
          <div className="col-span-2 text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 text-sm text-slate-400">
            No scheduled visits found.
          </div>
        ) : (
          filteredTasks.map((tsk) => {
            const patient = getPatientDetails(tsk.patientId);
            const isPending = tsk.status === "Pending";
            
            return (
              <div 
                key={tsk.id}
                className={`bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4 flex flex-col justify-between transition-all hover-scale ${
                  !isPending && "opacity-75"
                }`}
              >
                {/* Header */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                      <MapPin size={12} />
                      {tsk.village}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      tsk.priority === "High" 
                        ? "bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400" 
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}>
                      {tsk.priority}
                    </span>
                  </div>

                  <h3 className={`font-bold text-sm leading-snug ${isPending ? "text-slate-800 dark:text-white" : "line-through text-slate-500"}`}>
                    {tsk.title}
                  </h3>
                  
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {tsk.description}
                  </p>
                </div>

                {/* Patient Profile Subcard */}
                <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100/50 dark:border-slate-800/20 p-3 rounded-2xl space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-300">
                    <User size={12} className="text-slate-400" />
                    <span>Patient: {patient.name || tsk.patientName}</span>
                    <span className="text-[10px] text-slate-400">({patient.age}y, {patient.gender})</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle size={10} className="text-amber-500 shrink-0" />
                      <span className="truncate">{patient.condition}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Phone size={10} className="text-slate-400 shrink-0" />
                      <span>{patient.contact}</span>
                    </span>
                  </div>

                  <div className="flex items-start gap-1.5 text-slate-400">
                    <Home size={10} className="shrink-0 mt-0.5" />
                    <span className="truncate">{patient.address}</span>
                  </div>
                </div>

                {/* Task Action Bar */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-50 dark:border-slate-800/50">
                  <span className="text-[10px] text-slate-400">
                    Status: <strong className={isPending ? "text-amber-500" : "text-emerald-500"}>{tsk.status}</strong>
                  </span>
                  
                  <button
                    onClick={() => handleToggleTaskStatus(tsk.id, tsk.status)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                      isPending
                        ? "bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400"
                    }`}
                  >
                    {isPending ? (
                      <>
                        <Circle size={12} />
                        <span>Mark Visited</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={12} />
                        <span>Visited</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <AddTaskModal 
        isOpen={isAddTaskOpen} 
        onClose={() => setIsAddTaskOpen(false)} 
        defaultVillage={villageFilter === "All" ? "" : villageFilter} 
      />

    </div>
  );
}
