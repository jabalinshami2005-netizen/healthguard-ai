// Application state provider managing global database records, user settings, themes, and AI flows
import React, { createContext, useContext, useState, useEffect } from "react";
import { dbService } from "../services/dbService";
import { aiService } from "../services/aiService";
import { authService } from "../services/authService";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [villages, setVillages] = useState([]);
  const [patients, setPatients] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reports, setReports] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("light");
  
  // Settings keys state
  const [geminiKey, setGeminiKey] = useState(localStorage.getItem("healthguard_gemini_api_key") || "");
  const [firebaseConfig, setFirebaseConfig] = useState(
    localStorage.getItem("healthguard_firebase_config") 
      ? JSON.parse(localStorage.getItem("healthguard_firebase_config")) 
      : null
  );

  // Load database records
  const loadData = async () => {
    setLoading(true);
    try {
      const vils = await dbService.getCollection("villages");
      const pats = await dbService.getCollection("patients");
      const tsks = await dbService.getCollection("tasks");
      const reps = await dbService.getCollection("reports");
      const fols = await dbService.getCollection("followups");
      const alts = await dbService.getCollection("alerts");

      // Dynamically calculate inactivity alerts (Village not visited for 7+ days)
      const updatedAlerts = [...alts];
      const today = new Date("2026-07-08"); // Consistent simulation date
      let alertsModified = false;

      vils.forEach((vil) => {
        const lastVisit = new Date(vil.lastVisited);
        const diffTime = Math.abs(today - lastVisit);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays >= 7) {
          const alertExists = alts.some(a => a.type === "Inactivity" && a.target === vil.name && !a.resolved);
          if (!alertExists) {
            const newAlert = {
              id: `alt-inact-${Date.now()}-${vil.id}`,
              type: "Inactivity",
              message: `Village ${vil.name} has not been visited for ${diffDays} days.`,
              target: vil.name,
              priority: "High",
              date: "2026-07-08",
              resolved: false
            };
            updatedAlerts.push(newAlert);
            dbService.addDoc("alerts", newAlert);
            alertsModified = true;
          }
        }
      });

      setVillages(vils);
      setPatients(pats);
      setTasks(tsks);
      setReports(reps);
      setFollowups(fols);
      setAlerts(alertsModified ? updatedAlerts : alts);
    } catch (err) {
      console.error("Error loading application data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Initialize Theme
    const savedTheme = localStorage.getItem("healthguard_theme") || "light";
    setTheme(savedTheme);
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("healthguard_theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  // Submit visit report flow
  const submitVisitReport = async (workerId, workerName, villageName, rawText) => {
    // 1. Run AI Parser to extract metrics
    const reportMetrics = await aiService.parseVisitReport(rawText);
    
    // 2. Save Report to Firestore/LocalStorage
    const newReport = {
      workerId,
      workerName,
      village: villageName,
      date: "2026-07-08", // Simulation date
      rawText,
      ...reportMetrics,
      timestamp: Date.now()
    };
    
    const savedReport = await dbService.addDoc("reports", newReport);

    // 3. Run AI Follow-up Agent
    const followupResult = await aiService.generateFollowupActions(rawText, reportMetrics);
    
    // 4. Save Follow-up to Firestore/LocalStorage if relevant
    let savedFollowup = null;
    if (reportMetrics.pregnancy_cases > 0 || reportMetrics.missed_vaccinations > 0 || followupResult.priority === "High") {
      // Find matching patient in village to link
      const villagePatients = patients.filter(p => p.village === villageName);
      let patientId = "";
      let patientName = "General Followup";
      
      if (reportMetrics.pregnancy_cases > 0) {
        const pregPat = villagePatients.find(p => p.condition.toLowerCase().includes("pregnant"));
        if (pregPat) {
          patientId = pregPat.id;
          patientName = pregPat.name;
        }
      } else if (reportMetrics.missed_vaccinations > 0) {
        const vaccPat = villagePatients.find(p => p.condition.toLowerCase().includes("vaccin") || p.age <= 5);
        if (vaccPat) {
          patientId = vaccPat.id;
          patientName = vaccPat.name;
        }
      }

      const newFollowup = {
        workerId,
        patientName,
        patientId,
        village: villageName,
        action: followupResult.action,
        nextVisitDate: followupResult.nextVisitDate,
        priority: followupResult.priority,
        status: "Pending"
      };
      savedFollowup = await dbService.addDoc("followups", newFollowup);
    }

    // 5. Update Village Last Visited Date
    const targetVillage = villages.find(v => v.name === villageName);
    if (targetVillage) {
      await dbService.updateDoc("villages", targetVillage.id, {
        lastVisited: "2026-07-08",
        status: "Active"
      });
      // Resolve any outstanding inactivity alerts for this village
      const activeInactivityAlerts = alerts.filter(a => a.type === "Inactivity" && a.target === villageName && !a.resolved);
      for (const alert of activeInactivityAlerts) {
        await dbService.updateDoc("alerts", alert.id, { resolved: true });
      }
    }

    // 6. Generate Alert dynamically if needed
    if (reportMetrics.priority === "High" || reportMetrics.missed_vaccinations >= 2) {
      const newAlert = {
        type: reportMetrics.pregnancy_cases > 0 ? "Pregnancy" : (reportMetrics.missed_vaccinations > 0 ? "Vaccination" : "Incident"),
        message: `High priority issue in ${villageName}: ${rawText.substring(0, 60)}...`,
        target: `${villageName} Case`,
        priority: "High",
        date: "2026-07-08",
        resolved: false
      };
      await dbService.addDoc("alerts", newAlert);
    }

    // Reload all records
    await loadData();
    return { report: savedReport, followup: savedFollowup };
  };

  // Update configuration keys
  const saveKeys = (newGeminiKey, newFirebaseConfig) => {
    if (newGeminiKey) {
      localStorage.setItem("healthguard_gemini_api_key", newGeminiKey);
      setGeminiKey(newGeminiKey);
    } else {
      localStorage.removeItem("healthguard_gemini_api_key");
      setGeminiKey("");
    }

    if (newFirebaseConfig && newFirebaseConfig.apiKey) {
      localStorage.setItem("healthguard_firebase_config", JSON.stringify(newFirebaseConfig));
      setFirebaseConfig(newFirebaseConfig);
    } else {
      localStorage.removeItem("healthguard_firebase_config");
      setFirebaseConfig(null);
    }

    // Reinitialize core services with new credentials
    dbService.reinitialize();
    authService.reinitialize();
    aiService.reinitialize();
    
    // Reload state after keys change
    loadData();
  };

  // Clear keys and revert to Demo Mode
  const clearKeys = () => {
    localStorage.removeItem("healthguard_gemini_api_key");
    localStorage.removeItem("healthguard_firebase_config");
    setGeminiKey("");
    setFirebaseConfig(null);

    dbService.reinitialize();
    authService.reinitialize();
    aiService.reinitialize();
    
    loadData();
  };

  // Reset local database
  const resetDatabase = () => {
    dbService.resetDatabase();
    loadData();
  };

  return (
    <AppContext.Provider
      value={{
        villages,
        patients,
        tasks,
        reports,
        followups,
        alerts,
        loading,
        theme,
        toggleTheme,
        submitVisitReport,
        geminiKey,
        firebaseConfig,
        saveKeys,
        clearKeys,
        resetDatabase,
        refreshData: loadData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
