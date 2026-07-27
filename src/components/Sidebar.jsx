// Sidebar component for responsive navigation, custom-styled after Google Material 3
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { 
  LayoutDashboard, 
  ClipboardList, 
  FileText, 
  Bell, 
  BrainCircuit, 
  Settings, 
  LogOut, 
  Menu, 
  ChevronLeft,
  Activity
} from "lucide-react";

export default function Sidebar({ isOpen, setIsOpen }) {
  const { user, logout, isSupervisor, isWorker } = useAuth();
  const { alerts } = useApp();
  const location = useLocation();

  const activeAlertsCount = alerts.filter(a => !a.resolved).length;

  const workerNav = [
    { name: "Dashboard", path: "/worker/dashboard", icon: LayoutDashboard },
    { name: "Visits & Tasks", path: "/worker/tasks", icon: ClipboardList },
    { name: "Submit Report", path: "/worker/report", icon: FileText },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const supervisorNav = [
    { name: "Dashboard", path: "/supervisor/dashboard", icon: LayoutDashboard },
    { name: "Reports & Audits", path: "/supervisor/reports", icon: ClipboardList },
    { name: "AI Insights", path: "/supervisor/insights", icon: BrainCircuit },
    { name: "Alerts Center", path: "/supervisor/alerts", icon: Bell, count: activeAlertsCount },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const navItems = isSupervisor ? supervisorNav : workerNav;

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Top Bar (only visible when sidebar is closed on mobile) */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center px-4 justify-between z-40">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-600 rounded-xl text-white">
            <Activity size={20} />
          </div>
          <span className="font-bold text-lg text-slate-800 dark:text-white">HealthGuard AI</span>
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Backdrop for Mobile */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-slate-900/40 z-40 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Main Sidebar Panel */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 w-72 z-50 flex flex-col justify-between transition-all duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header section */}
        <div>
          <div className="h-20 flex items-center justify-between px-6 border-b border-slate-50 dark:border-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-600 text-white rounded-2xl shadow-md shadow-blue-500/20">
                <Activity size={22} className="animate-pulse" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg leading-tight text-slate-800 dark:text-white">HealthGuard AI</span>
                <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold tracking-wider uppercase">Rural Health Copilot</span>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              <ChevronLeft size={20} />
            </button>
          </div>

          {/* User Profile Card */}
          <div className="mx-4 my-6 p-4 rounded-3xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100/50 dark:border-slate-800/20">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-sm">
                {user?.name?.split(" ").map(n => n[0]).join("") || "HW"}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="font-semibold text-sm text-slate-800 dark:text-white truncate">{user?.name || "Loading..."}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.role || "Health Worker"}</span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between px-4 py-3.5 rounded-2xl text-sm font-medium transition-all duration-200 group ${
                    active 
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/10" 
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <Icon size={18} className={`transition-transform duration-200 ${!active && "group-hover:scale-110 text-slate-400 dark:text-slate-500"}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.count > 0 && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      active ? "bg-white text-blue-600" : "bg-red-500 text-white"
                    }`}>
                      {item.count}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Logout Button */}
        <div className="p-4 border-t border-slate-50 dark:border-slate-800/50">
          <button
            onClick={() => {
              logout();
              setIsOpen(false);
            }}
            className="w-full flex items-center gap-3 px-4 py-3.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-2xl text-sm font-medium transition-all duration-200"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
