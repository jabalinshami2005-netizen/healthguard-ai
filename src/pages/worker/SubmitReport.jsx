// Submit Report page supporting voice recognition and structured JSON extraction via Gemini
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useApp } from "../../context/AppContext";
import { 
  FileText, 
  Mic, 
  MicOff, 
  Send, 
  CheckCircle2, 
  Sparkles, 
  Layers, 
  Users, 
  AlertCircle, 
  Bookmark, 
  Calendar,
  Code
} from "lucide-react";

export default function SubmitReport() {
  const { user } = useAuth();
  const { submitVisitReport, villages } = useApp();
  
  const [selectedVillage, setSelectedVillage] = useState("Kovilpatti");
  const [rawText, setRawText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [recognition, setRecognition] = useState(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";
      
      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
      rec.onerror = (e) => {
        console.error("Speech recognition error:", e);
        setIsListening(false);
        alert("Voice recognition error or microphone blocked.");
      };
      
      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setRawText(prev => prev ? `${prev} ${transcript}` : transcript);
      };
      
      setRecognition(rec);
    }
  }, []);

  const handleVoiceToggle = () => {
    if (!recognition) {
      alert("Voice speech recognition is not supported in this browser. Please type your report.");
      return;
    }
    
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  const handleExampleLoad = () => {
    setRawText("Visited 12 houses today. One pregnant woman needs follow-up. Two children missed vaccination.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rawText.trim()) return;

    setProcessing(true);
    setResult(null);
    try {
      const response = await submitVisitReport(
        user.id,
        user.name,
        selectedVillage,
        rawText
      );
      setResult(response);
    } catch (err) {
      alert("Failed to submit and process report: " + err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Description header */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Submit Visit Report</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Upload details from your field visits. You can speak your report using the voice agent.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Form Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Field Visit Record</h3>
              <p className="text-[10px] text-slate-400">Select village sector and fill details</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Village Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 pl-1">
                Select Village
              </label>
              <select
                value={selectedVillage}
                onChange={(e) => setSelectedVillage(e.target.value)}
                className="form-input"
              >
                {villages.map(v => (
                  <option key={v.id} value={v.name}>{v.name}</option>
                ))}
              </select>
            </div>

            {/* Note Area */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between pl-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Field Notes / Transcript
                </label>
                <button
                  type="button"
                  onClick={handleExampleLoad}
                  className="text-[10px] text-blue-600 dark:text-blue-400 font-bold hover:underline"
                >
                  Load Demo Note
                </button>
              </div>

              <div className="relative">
                <textarea
                  rows={6}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Example: Visited 12 houses today. One pregnant woman needs follow-up. Two children missed vaccination."
                  className="form-input pr-12 resize-none"
                />

                {/* Voice button */}
                <button
                  type="button"
                  onClick={handleVoiceToggle}
                  className={`absolute right-3 bottom-3 p-3 rounded-2xl transition-all ${
                    isListening 
                      ? "bg-red-500 text-white animate-pulse" 
                      : "bg-slate-100 hover:bg-slate-200 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                  }`}
                  title={isListening ? "Listening... click to stop" : "Start speaking"}
                >
                  {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                </button>
              </div>
              
              {isListening && (
                <p className="text-[10px] text-red-500 font-semibold animate-pulse pl-1">
                  Microphone active. Speak now...
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={processing || !rawText.trim()}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors shadow-md shadow-blue-500/10 disabled:opacity-50"
            >
              {processing ? (
                <>
                  <div className="loader mr-1" />
                  <span>Processing with AI Agents...</span>
                </>
              ) : (
                <>
                  <Send size={14} />
                  <span>Submit & Process Report</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Column */}
        <div className="space-y-6">
          {processing && (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center py-16 space-y-4">
              <div className="loader w-10 h-10 border-4 border-t-blue-500" />
              <div className="text-center">
                <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center justify-center gap-1.5">
                  <Sparkles size={16} className="text-blue-500 animate-spin" />
                  Analyzing Field Report
                </h4>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Gemini API is extracting metrics into JSON schema and scheduling follow-up compliance tasks.
                </p>
              </div>
            </div>
          )}

          {!processing && !result && (
            <div className="bg-slate-50 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm flex flex-col items-center justify-center text-center py-20">
              <FileText size={40} className="text-slate-300 dark:text-slate-700 mb-4" />
              <h4 className="text-sm font-bold text-slate-600 dark:text-slate-400">Waiting for Submission</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Your report metrics, structured JSON outputs, and follow-up tasks will display here once processed.
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Structured JSON Output Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                    <Code size={14} className="text-blue-500" />
                    <span>AI Extracted structured JSON</span>
                  </h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    result.report.priority === "High" 
                      ? "bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400" 
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  }`}>
                    {result.report.priority} Priority
                  </span>
                </div>

                {/* Structured Metrics Grid */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100/50 dark:border-slate-800/20 text-center">
                    <span className="text-[10px] text-slate-400 block font-semibold">Visited</span>
                    <span className="text-lg font-bold text-slate-800 dark:text-white">{result.report.houses_visited}</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100/50 dark:border-slate-800/20 text-center">
                    <span className="text-[10px] text-slate-400 block font-semibold">Pregnancy</span>
                    <span className="text-lg font-bold text-slate-800 dark:text-white">{result.report.pregnancy_cases}</span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100/50 dark:border-slate-800/20 text-center">
                    <span className="text-[10px] text-slate-400 block font-semibold">Missed Vacc.</span>
                    <span className="text-lg font-bold text-slate-800 dark:text-white">{result.report.missed_vaccinations}</span>
                  </div>
                </div>

                {/* Preformatted JSON block */}
                <pre className="text-[10px] font-mono bg-slate-900 text-slate-200 p-4 rounded-2xl overflow-x-auto shadow-inner">
                  {JSON.stringify({
                    houses_visited: result.report.houses_visited,
                    pregnancy_cases: result.report.pregnancy_cases,
                    missed_vaccinations: result.report.missed_vaccinations,
                    priority: result.report.priority
                  }, null, 2)}
                </pre>
              </div>

              {/* Follow-up Action Card */}
              {result.followup && (
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-amber-50 dark:bg-amber-900/30 text-amber-500 rounded-xl">
                      <Bookmark size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">AI Follow-up Scheduled</h4>
                      <p className="text-[10px] text-slate-500">Automatically added to follow-up registry</p>
                    </div>
                  </div>

                  <div className="p-4 bg-amber-50/20 dark:bg-amber-950/10 border border-amber-100/40 dark:border-amber-950/20 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                      <span>{result.followup.patientName}</span>
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                        result.followup.priority === "High" ? "bg-red-100 text-red-600 dark:bg-red-950/20" : "bg-amber-100 text-amber-600"
                      }`}>
                        {result.followup.priority}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                      {result.followup.action}
                    </p>

                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 pt-1">
                      <Calendar size={10} />
                      <span>Next Visit: {result.followup.nextVisitDate}</span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

      </div>

    </div>
  );
}
