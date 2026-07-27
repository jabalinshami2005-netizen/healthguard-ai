// Reusable Add Task modal popup styled after Google Material 3 design guidelines
import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { dbService } from "../services/dbService";
import { X, Calendar } from "lucide-react";

export default function AddTaskModal({ isOpen, onClose, defaultVillage }) {
  const { patients, refreshData } = useApp();
  const { user } = useAuth();
  
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  // Filter patients by default village (case-insensitive) if provided, otherwise show all
  const filteredPatients = defaultVillage 
    ? patients.filter(p => p.village && p.village.toLowerCase() === defaultVillage.toLowerCase())
    : patients;

  // Fallback to all patients if the filtered list is empty, preventing an empty dropdown
  const displayPatients = filteredPatients.length > 0 ? filteredPatients : patients;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatientId || !title.trim() || !description.trim()) {
      alert("Please fill in all fields.");
      return;
    }

    const patient = patients.find(p => p.id === selectedPatientId);
    if (!patient) return;

    setLoading(true);
    const newTask = {
      workerId: user?.id || "user-1",
      village: patient.village,
      patientName: patient.name,
      patientId: patient.id,
      title: title.trim(),
      description: description.trim(),
      priority,
      status: "Pending"
    };

    try {
      await dbService.addDoc("tasks", newTask);
      await refreshData();
      // Reset form
      setSelectedPatientId("");
      setTitle("");
      setDescription("");
      setPriority("Medium");
      onClose();
    } catch (err) {
      alert("Failed to add task: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl">
              <Calendar size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Schedule New Visit</h3>
              <p className="text-[10px] text-slate-400">Add a patient check-up task to Firestore</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Select Patient */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-550 dark:text-slate-350 pl-1">
              Select Patient
            </label>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="form-input text-slate-800 dark:text-slate-250"
              required
            >
              <option value="" className="text-slate-900 dark:text-slate-100">-- Choose a patient --</option>
              {displayPatients.map(p => (
                <option key={p.id} value={p.id} className="text-slate-900 dark:text-slate-100">
                  {p.name} ({p.condition} - {p.village})
                </option>
              ))}
            </select>
          </div>

          {/* Task Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-555 dark:text-slate-355 pl-1">
              Task Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Visit pregnant woman Meena"
              className="form-input text-slate-800 dark:text-slate-100"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-555 dark:text-slate-355 pl-1">
              Description / Instructions
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe visit objectives..."
              className="form-input text-slate-800 dark:text-slate-100 resize-none"
              required
            />
          </div>

          {/* Priority */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-555 dark:text-slate-355 pl-1">
              Task Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="form-input text-slate-800 dark:text-slate-250"
            >
              <option value="High" className="text-slate-900 dark:text-slate-100">High Priority</option>
              <option value="Medium" className="text-slate-900 dark:text-slate-100">Medium Priority</option>
              <option value="Low" className="text-slate-900 dark:text-slate-100">Low Priority</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-55 dark:hover:bg-slate-800 text-xs font-bold transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-xs transition-all shadow-md shadow-blue-500/10 disabled:opacity-50 flex items-center gap-1.5"
            >
              {loading ? (
                <>
                  <div className="loader w-3.5 h-3.5 border-2 border-t-blue-500 mr-1" />
                  <span>Adding...</span>
                </>
              ) : (
                <span>Schedule Task</span>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
