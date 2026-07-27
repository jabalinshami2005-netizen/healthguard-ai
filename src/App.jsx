// Main application router and shell layout configuration
import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AppProvider } from "./context/AppContext";

// Import Layouts & Core Components
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import SettingsPanel from "./components/SettingsPanel";

// Import Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// Worker pages
import WorkerDashboard from "./pages/worker/WorkerDashboard";
import WorkerTasks from "./pages/worker/WorkerTasks";
import SubmitReport from "./pages/worker/SubmitReport";

// Supervisor pages
import SupervisorDashboard from "./pages/supervisor/SupervisorDashboard";
import ReportsList from "./pages/supervisor/ReportsList";
import Insights from "./pages/supervisor/Insights";
import Alerts from "./pages/supervisor/Alerts";

// Layout wrapper for authenticated dashboard pages
function DashboardLayout({ title }) {
  const { user, isAuthenticated } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0b1329] transition-colors duration-300">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      {/* Main panel */}
      <div className="flex-1 flex flex-col min-h-screen lg:pl-72 pt-16 lg:pt-0">
        <Header pageTitle={title} />
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto animate-fadeIn">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Redirects home path `/` to the correct dashboard based on user role
function RoleRedirect() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role === "Supervisor") {
    return <Navigate to="/supervisor/dashboard" replace />;
  }

  return <Navigate to="/worker/dashboard" replace />;
}

// Route protector for supervisor-only pages
function SupervisorProtectedRoute() {
  const { isSupervisor } = useAuth();
  return isSupervisor ? <Outlet /> : <Navigate to="/" replace />;
}

// Route protector for worker-only pages
function WorkerProtectedRoute() {
  const { isWorker } = useAuth();
  return isWorker ? <Outlet /> : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Base Role Redirect */}
            <Route path="/" element={<RoleRedirect />} />

            {/* Health Worker Routes */}
            <Route element={<WorkerProtectedRoute />}>
              <Route element={<DashboardLayout title="Health Worker Portal" />}>
                <Route path="/worker/dashboard" element={<WorkerDashboard />} />
                <Route path="/worker/tasks" element={<WorkerTasks />} />
                <Route path="/worker/report" element={<SubmitReport />} />
              </Route>
            </Route>

            {/* Supervisor Routes */}
            <Route element={<SupervisorProtectedRoute />}>
              <Route element={<DashboardLayout title="Supervisor Operations" />}>
                <Route path="/supervisor/dashboard" element={<SupervisorDashboard />} />
                <Route path="/supervisor/reports" element={<ReportsList />} />
                <Route path="/supervisor/insights" element={<Insights />} />
                <Route path="/supervisor/alerts" element={<Alerts />} />
              </Route>
            </Route>

            {/* Shared Route */}
            <Route element={<DashboardLayout title="Operational Settings" />}>
              <Route path="/settings" element={<SettingsPanel />} />
            </Route>

            {/* Fallback Catch-All */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
