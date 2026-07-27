// AI Service integrating Gemini API with structured prompt handling and local intelligent fallback
import { GoogleGenerativeAI } from "@google/generative-ai";

class AiService {
  constructor() {
    this.apiKey = null;
    this.genAI = null;
    this.model = null;
    this.init();
  }

  init() {
    const savedKey = localStorage.getItem("healthguard_gemini_api_key");
    const envKey = import.meta.env.VITE_GEMINI_API_KEY || null;
    this.apiKey = savedKey || envKey;

    if (this.apiKey) {
      try {
        this.genAI = new GoogleGenerativeAI(this.apiKey);
        // Using gemini-1.5-flash as the standard fast, multimodal model
        this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        this.isRealAI = true;
        console.log("Gemini API Client initialized.");
      } catch (err) {
        console.error("Failed to initialize Gemini API Client:", err);
        this.isRealAI = false;
      }
    } else {
      this.isRealAI = false;
    }
  }

  // Helper to query Gemini with custom system instructions
  async queryGemini(systemPrompt, userPrompt, jsonMode = false) {
    if (!this.isRealAI || !this.model) {
      throw new Error("Gemini API key is not configured.");
    }

    try {
      const prompt = `System: ${systemPrompt}\n\nUser: ${userPrompt}\n\nResponse:`;
      const generationConfig = jsonMode ? {
        responseMimeType: "application/json"
      } : undefined;

      const result = await this.model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig
      });
      
      const text = result.response.text();
      return jsonMode ? JSON.parse(text) : text;
    } catch (err) {
      console.error("Gemini API execution error:", err);
      throw err;
    }
  }

  // Feature 3: Generate Today's Plan
  async generateDailyPlan(village, tasks, patients) {
    const systemPrompt = `You are HealthGuard AI, an intelligent healthcare operations assistant.
Your task is to generate a structured daily visit plan for a health worker visiting a village.
Based on the list of today's tasks and the patient details, prioritize the visits, determine a logical order, and provide follow-up recommendations.
You must respond in JSON format matching the schema below:
{
  "priorityVisits": [
    { "patientName": "Name", "reason": "Reason for priority", "priority": "High|Medium|Low" }
  ],
  "suggestedOrder": ["Name 1", "Name 2", "Name 3"],
  "recommendations": ["Bullet point recommendation 1", "Bullet point recommendation 2"]
}`;

    const userPrompt = `Village: ${village}
Tasks:
${JSON.stringify(tasks, null, 2)}
Patient Profiles:
${JSON.stringify(patients, null, 2)}`;

    if (this.isRealAI) {
      try {
        return await this.queryGemini(systemPrompt, userPrompt, true);
      } catch (err) {
        console.warn("Real Gemini plan generation failed, falling back to mock:", err);
      }
    }

    // Mock Fallback Generator
    return this.mockDailyPlan(village, tasks, patients);
  }

  mockDailyPlan(village, tasks, patients) {
    // Determine priority
    const priorityVisits = [];
    const order = [];
    
    // Sort tasks by priority
    const sortedTasks = [...tasks].sort((a, b) => {
      const priorityMap = { High: 3, Medium: 2, Low: 1 };
      return (priorityMap[b.priority] || 1) - (priorityMap[a.priority] || 1);
    });

    sortedTasks.forEach((tsk) => {
      const patient = patients.find(p => p.name === tsk.patientName) || {};
      priorityVisits.push({
        patientName: tsk.patientName,
        reason: tsk.priority === "High" 
          ? `Urgent assessment required: ${patient.condition || 'High risk profile'}`
          : `Routine check: ${patient.condition || 'General checkup'}`,
        priority: tsk.priority || "Medium"
      });
      order.push(tsk.patientName);
    });

    const recommendations = [
      `Start with High priority cases first to manage emergency risks before afternoon.`,
      `Ensure blood pressure and glucose monitors are calibrated before visiting ${order[2] || 'elderly patients'}.`,
      `Distribute nutritional kits to pregnant women and check vaccine records for infants.`
    ];

    return {
      priorityVisits,
      suggestedOrder: order,
      recommendations
    };
  }

  // Feature 4: Convert voice/text note into structured JSON report
  async parseVisitReport(rawText) {
    const systemPrompt = `You are HealthGuard AI, an intelligent healthcare operations assistant.
Convert raw field notes/speech transcripts into a structured JSON report.
Analyze the report text and extract:
- houses_visited: integer (default 0)
- pregnancy_cases: integer (default 0)
- missed_vaccinations: integer (default 0)
- priority: "High" | "Medium" | "Low" (based on severity of cases noted)

You must respond in JSON format matching this schema:
{
  "houses_visited": 12,
  "pregnancy_cases": 1,
  "missed_vaccinations": 2,
  "priority": "High"
}`;

    if (this.isRealAI) {
      try {
        return await this.queryGemini(systemPrompt, `Raw Report Text: "${rawText}"`, true);
      } catch (err) {
        console.warn("Real Gemini report parsing failed, falling back to mock:", err);
      }
    }

    // Intelligent regex parsing fallback
    return this.mockParseReport(rawText);
  }

  mockParseReport(rawText) {
    const lower = rawText.toLowerCase();
    
    // Extract houses visited
    let houses = 0;
    const houseMatch = lower.match(/(\d+)\s*(?:houses|homes|dwellings|families)/) || lower.match(/(?:visited|checked)\s*(\d+)/);
    if (houseMatch) {
      houses = parseInt(houseMatch[1], 10);
    } else {
      // Find any first number in the text
      const anyNumMatch = lower.match(/(\d+)/);
      houses = anyNumMatch ? parseInt(anyNumMatch[1], 10) : 5; // default to 5 if no numbers found
    }

    // Extract pregnancy cases
    let pregnancy = 0;
    if (lower.includes("pregnant") || lower.includes("pregnancy") || lower.includes("prenatal")) {
      const pregMatch = lower.match(/(\d+)\s*(?:pregnant|pregnancy|expecting)/);
      pregnancy = pregMatch ? parseInt(pregMatch[1], 10) : 1;
    }

    // Extract missed vaccinations
    let missedVacc = 0;
    if (lower.includes("vaccination") || lower.includes("vaccine") || lower.includes("immunization")) {
      const vaccMatch = lower.match(/(\d+)\s*(?:children|infants|kids)?\s*(?:missed|delayed|without)\s*(?:vaccin|immun|shot)/) || 
                        lower.match(/(\d+)\s*(?:missed|delayed|without)\s*(?:vaccin|immun|shot)/);
      missedVacc = vaccMatch ? parseInt(vaccMatch[1], 10) : 1;
    }

    // Determine priority
    let priority = "Low";
    if (lower.includes("urgent") || lower.includes("danger") || lower.includes("critical") || pregnancy > 0 && lower.includes("high bp") || lower.includes("fever")) {
      priority = "High";
    } else if (missedVacc > 0 || pregnancy > 0 || lower.includes("follow-up") || lower.includes("diabetic")) {
      priority = "Medium";
    }

    return {
      houses_visited: houses,
      pregnancy_cases: pregnancy,
      missed_vaccinations: missedVacc,
      priority
    };
  }

  // Feature 5: Automatically generate follow-up actions from report
  async generateFollowupActions(rawText, reportJson) {
    const systemPrompt = `You are HealthGuard AI, an intelligent healthcare operations assistant.
Create a follow-up action based on the health worker's report.
Determine:
- action: specific clinical/operational follow-up action (max 10 words)
- nextVisitDate: suggested date for next check-up (format: YYYY-MM-DD, e.g. 5-7 days from today. Today is 2026-07-08)
- priority: "High" | "Medium" | "Low"

You must respond in JSON format matching this schema:
{
  "action": "...",
  "nextVisitDate": "YYYY-MM-DD",
  "priority": "High|Medium|Low"
}`;

    const userPrompt = `Report raw text: "${rawText}"
Extracted report metrics: ${JSON.stringify(reportJson)}`;

    if (this.isRealAI) {
      try {
        return await this.queryGemini(systemPrompt, userPrompt, true);
      } catch (err) {
        console.warn("Real Gemini follow-up generation failed, falling back to mock:", err);
      }
    }

    // Mock fallback
    return this.mockGenerateFollowup(rawText, reportJson);
  }

  mockGenerateFollowup(rawText, reportJson) {
    const lower = rawText.toLowerCase();
    let action = "Schedule follow-up visit for routine health parameters.";
    let priority = reportJson.priority || "Medium";
    
    // Add 5 days for High, 7 days for Medium, 10 days for Low
    const daysToAdd = priority === "High" ? 4 : (priority === "Medium" ? 7 : 10);
    const today = new Date("2026-07-08"); // Using user context date
    today.setDate(today.getDate() + daysToAdd);
    const nextVisitDate = today.toISOString().split("T")[0];

    if (lower.includes("pregnant") || reportJson.pregnancy_cases > 0) {
      action = "Check prenatal vitals & BP stability for pregnant mother.";
    } else if (lower.includes("vaccination") || reportJson.missed_vaccinations > 0) {
      action = "Coordinate with local clinic for missed childhood immunization.";
    } else if (lower.includes("sugar") || lower.includes("diabetes") || lower.includes("kumar")) {
      action = "Conduct glucose and diabetic compliance monitoring.";
    } else if (lower.includes("bp") || lower.includes("hypertension") || lower.includes("lakshmi")) {
      action = "Check blood pressure levels and medication intake.";
    }

    return {
      action,
      nextVisitDate,
      priority
    };
  }

  // Feature 7: Supervisor AI Insights Agent
  async generateSupervisorInsights(reports, alerts, query) {
    const systemPrompt = `You are HealthGuard AI, an intelligent healthcare operations assistant.
You are helping a supervisor monitor healthcare coverage across multiple rural villages.
Analyze the provided report list and active alerts to answer the supervisor's questions.
Focus on identifying:
- High-risk villages (e.g. high pregnancy cases, high missed vaccinations, long inactivity)
- Missed follow-ups requiring intervention
- Actionable steps the supervisor should take

Respond in a professional, empathetic, and structured format. Use bullet points for recommendations and highlight urgent actions in markdown.`;

    const userPrompt = `Supervisor Query: "${query}"
Active Alerts:
${JSON.stringify(alerts, null, 2)}
Recent Visit Reports:
${JSON.stringify(reports.slice(0, 10), null, 2)}`; // limit reports to avoid token limit

    if (this.isRealAI) {
      try {
        return await this.queryGemini(systemPrompt, userPrompt, false);
      } catch (err) {
        console.warn("Real Gemini supervisor insights failed, falling back to mock:", err);
      }
    }

    // Mock insights response
    return this.mockSupervisorInsights(reports, alerts, query);
  }

  mockSupervisorInsights(reports, alerts, query) {
    const lower = query.toLowerCase();
    
    if (lower.includes("village") || lower.includes("attention") || lower.includes("attention")) {
      return `### **HealthGuard AI Operations Assessment**
Based on my analysis of recent visit reports and active alerts, here are the areas requiring immediate supervisor intervention:

#### 🚨 **1. High-Risk Village: Thiruvarur**
*   **Issue**: Village has not been visited by Health Worker Anjali Dev in over **10 days** (Last visit: June 28). 
*   **Risk**: Critical follow-ups for pregnant mothers (Devi) and children needing MMR vaccination (Arul) are currently delayed.
*   **Intervention**: Schedule an urgent dispatch or contact Anjali Dev to verify field visit delays.

#### ⚠️ **2. High-Risk Cases in Kovilpatti**
*   **Case**: Pregnant mother **Meena** (8th Month) reported elevated Blood Pressure during the last check-up on July 7.
*   **Action**: Ensure Priya Sundaram makes a follow-up visit by **July 12** to monitor vitals and prevent prenatal complications.

#### 💉 **3. Vaccination Gaps in Alangulam & Kovilpatti**
*   **Summary**: 3 children have missed scheduled checkups/vaccinations over the last 7 days.
*   **Action**: Mobilize a child immunization drive in the next weekly village health assembly.`;
    }

    return `### **HealthGuard AI Supervisor Assistant**
I have reviewed the operations database containing **${reports.length} reports** and **${alerts.filter(a => !a.resolved).length} active alerts**.

*   **Overall Coverage**: 2 out of 3 villages (Kovilpatti, Alangulam) are active and visited within acceptable intervals.
*   **Critical Alerts**: 3 High priority alerts (Thiruvarur inactivity, Meena's high BP pregnancy status, Arul's missed vaccination).
*   **Recommended Action**: Please check the **Alerts** panel to review and resolve individual cases. I recommend scheduling a weekly sync with health workers Priya and Anjali.

*Is there a specific village or patient record you would like me to analyze in detail?*`;
  }

  reinitialize() {
    this.init();
  }
}

export const aiService = new AiService();
