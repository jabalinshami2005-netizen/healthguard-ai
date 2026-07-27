# HealthGuard AI 🛡️

> **An AI-Powered Rural Healthcare Copilot for Health Workers and Supervisors.**

HealthGuard AI helps rural health workers manage field visits, parse spoken notes into structured JSON reports via Gemini, dynamically generate follow-up care plans, and alerts supervisors when sectors require clinical or administrative intervention.

---

## 🚀 Quick Start (Demo Mode)

The application features a **hybrid real-mock architecture**. If no API keys are provided, it operates out-of-the-box in **Demo Mode**, pre-populated with realistic simulation records:
- **3 Villages**: Kovilpatti, Alangulam, Thiruvarur.
- **10 Patients**: Prenatal, pediatric, and elderly profiles.
- **2 Health Workers**: Pre-configured accounts for instant login.
- **15 Reports & 5 Active Alerts**: Realistic historical logs.

### Installation & Launch

To install packages and start the Vite local server:

1. Open a PowerShell terminal in this directory.
2. Run the following command (which bypasses local SSL CA certificate errors by binding the Node process to the Windows system certificate store):
   ```powershell
   $env:NODE_OPTIONS="--use-system-ca"; npm install
   ```
3. Run the development server:
   ```powershell
   npm run dev
   ```
4. Click the local server link (usually `http://localhost:3000`) in your browser.

---

## 🔑 Connection to Real APIs

To transition from Demo Mode to live cloud storage and real AI generation:

### Option A: Configure in UI (Recommended)
1. Log in using any credentials (e.g. click "Health Worker" or "Supervisor" Demo Sign-In).
2. Go to **Settings** in the sidebar.
3. Paste your **Gemini API Key** and your **Firebase Configuration JSON** directly into the input fields and click **Save Configuration**. The app will immediately re-initialize and connect to live services.

### Option B: Configure via Environment Variables
1. Copy the `.env.local.example` template to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```
2. Open `.env.local` and paste your credentials.
3. Restart the Vite dev server (`npm run dev`).

---

## 🛠️ User Roles & Demo Accounts

For ease of testing, the login screen provides **One-Click Demo Login** buttons:

### 1. Health Worker
- **Email**: `worker@healthguard.ai` (Password: `password`)
- **Assigned Village**: Kovilpatti
- **Capabilities**:
  - View daily scheduled tasks and toggle visit completion.
  - **AI Daily Task Agent**: Click "Generate Today's Plan" to have Gemini analyze today's visits, establish priorities, map route schedules, and provide clinical guidelines.
  - **AI Voice Report Agent**: Type or record a field note. Gemini parses it into structured JSON metrics (`houses_visited`, `pregnancy_cases`, `missed_vaccinations`, `priority`) and automatically inserts follow-up actions into the database.

### 2. Supervisor
- **Email**: `supervisor@healthguard.ai` (Password: `password`)
- **Capabilities**:
  - Inspect aggregate coverage charts and operational statistics.
  - **AI Insights Agent**: Chat panel to converse with Gemini. Ask *"Which villages need attention?"* or check details.
  - **Alerts Center**: View active alerts (e.g., village inactivity >7 days, pregnant BP cases, missed childhood vaccinations) and resolve them.
  - **Field Audits**: Read historical visit reports, inspect their raw narrative text, and review Gemini's parsed JSON logs.

---

## 📂 Project Architecture

```
healthguard-ai/
├── src/
│   ├── components/
│   │   ├── Header.jsx           # Theme toggle and mode indicator
│   │   ├── Sidebar.jsx          # Collapsible navigation
│   │   └── SettingsPanel.jsx    # Keys inputs and database reset
│   ├── context/
│   │   ├── AppContext.jsx       # Global state and submission handlers
│   │   └── AuthContext.jsx      # Session management
│   ├── pages/
│   │   ├── Login.jsx            # One-click logins
│   │   ├── Signup.jsx           # Account creation with role selection
│   │   ├── worker/
│   │   │   ├── WorkerDashboard.jsx # AI Task Planner
│   │   │   ├── WorkerTasks.jsx  # Detailed patient profiles
│   │   │   └── SubmitReport.jsx # Voice dictation and AI parser
│   │   └── supervisor/
│   │       ├── SupervisorDashboard.jsx # Analytics and ChartJS graphs
│   │       ├── ReportsList.jsx     # Narrative audits and JSON modal viewer
│   │       ├── Insights.jsx        # AI Insights Chat bot
│   │       └── Alerts.jsx          # System alert alerts queue
│   ├── services/
│   │   ├── sampleData.js        # Seed datasets
│   │   ├── authService.js       # Firebase Auth / LocalStorage wrapper
│   │   ├── dbService.js         # Firestore / LocalStorage CRUD
│   │   └── aiService.js         # Gemini API / Regex mockup engine
│   ├── App.jsx                  # React Router routes and protection
│   ├── index.css                # Global Tailwind config and Material 3 styles
│   └── main.jsx                 # DOM entry binder
├── tailwind.config.js           # Tailwind content mapping
├── postcss.config.js            # PostCSS configuration
├── vite.config.js               # Vite configurations
└── package.json                 # Project dependencies
```
