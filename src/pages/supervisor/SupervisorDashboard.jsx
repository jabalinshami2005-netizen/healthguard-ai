// Supervisor Dashboard page featuring analytics panels, charts, and priority intervention cases
import React from "react";
import { useApp } from "../../context/AppContext";
import { 
  Users, 
  FileText, 
  Map, 
  Clock, 
  AlertOctagon, 
  TrendingUp,
  Activity,
  ArrowUpRight,
  ShieldAlert
} from "lucide-react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from "chart.js";

// Register ChartJS modules
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function SupervisorDashboard() {
  const { reports, villages, patients, followups, alerts } = useApp();

  // Compute analytics totals
  const totalWorkers = 2; // Fixed from spec: Priya Sundaram & Anjali Dev
  const totalReports = reports.length;
  const villagesCovered = villages.length;
  const pendingFollowups = followups.filter(f => f.status === "Pending").length;
  const highPriorityCases = patients.filter(p => p.risk === "High").length;
  const unresolvedAlerts = alerts.filter(a => !a.resolved).length;

  // Chart 1: Reports per village
  const villageReportsCount = villages.reduce((acc, vil) => {
    acc[vil.name] = reports.filter(r => r.village === vil.name).length;
    return acc;
  }, {});

  const barChartData = {
    labels: Object.keys(villageReportsCount),
    datasets: [
      {
        label: "Reports Submitted",
        data: Object.values(villageReportsCount),
        backgroundColor: ["rgba(26, 115, 232, 0.75)", "rgba(52, 168, 83, 0.75)", "rgba(251, 188, 5, 0.75)"],
        borderWidth: 0,
        borderRadius: 8,
      }
    ]
  };

  // Chart 2: Patients by Risk Priority (High, Medium, Low)
  const patientRisks = patients.reduce((acc, pat) => {
    acc[pat.risk] = (acc[pat.risk] || 0) + 1;
    return acc;
  }, { High: 0, Medium: 0, Low: 0 });

  const doughnutChartData = {
    labels: ["High Risk", "Medium Risk", "Low Risk"],
    datasets: [
      {
        data: [patientRisks.High, patientRisks.Medium, patientRisks.Low],
        backgroundColor: ["#ea4335", "#fbbc05", "#34a853"],
        borderWidth: 0,
        hoverOffset: 4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          boxWidth: 10,
          font: { family: "Outfit", size: 11 },
          padding: 15
        }
      }
    }
  };

  // High Priority pregnancy / disease cases
  const highRiskPatients = patients.filter(p => p.risk === "High");

  return (
    <div className="space-y-6">
      
      {/* Welcome & Overview Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Supervisor Command Center</h2>
        <p className="text-xs text-slate-400 dark:text-slate-500">Monitor health coverage, audit reports, and manage field workers</p>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Workers */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-3xl shadow-sm flex flex-col justify-between hover-scale lg:col-span-1">
          <div className="flex items-center justify-between text-slate-400">
            <Users size={18} />
            <span className="text-[9px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded-md">Live</span>
          </div>
          <div className="mt-4">
            <span className="text-xl font-bold text-slate-800 dark:text-white">{totalWorkers}</span>
            <span className="text-[10px] text-slate-400 block font-semibold uppercase mt-0.5">Health Workers</span>
          </div>
        </div>

        {/* Reports */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-3xl shadow-sm flex flex-col justify-between hover-scale lg:col-span-1">
          <div className="flex items-center justify-between text-slate-400">
            <FileText size={18} />
            <span className="text-[9px] font-bold text-blue-500 bg-blue-50 dark:bg-blue-950/20 px-1.5 py-0.5 rounded-md">+3 today</span>
          </div>
          <div className="mt-4">
            <span className="text-xl font-bold text-slate-800 dark:text-white">{totalReports}</span>
            <span className="text-[10px] text-slate-400 block font-semibold uppercase mt-0.5">Total Reports</span>
          </div>
        </div>

        {/* Villages */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-3xl shadow-sm flex flex-col justify-between hover-scale lg:col-span-1">
          <div className="flex items-center justify-between text-slate-400">
            <Map size={18} />
            <span className="text-[9px] font-bold text-slate-500 bg-slate-50 dark:bg-slate-850 px-1.5 py-0.5 rounded-md">Sectors</span>
          </div>
          <div className="mt-4">
            <span className="text-xl font-bold text-slate-800 dark:text-white">{villagesCovered}</span>
            <span className="text-[10px] text-slate-400 block font-semibold uppercase mt-0.5">Villages Covered</span>
          </div>
        </div>

        {/* Pending Follow-ups */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-3xl shadow-sm flex flex-col justify-between hover-scale lg:col-span-1">
          <div className="flex items-center justify-between text-slate-400">
            <Clock size={18} />
            <span className="text-[9px] font-bold text-amber-500 bg-amber-50 dark:bg-amber-950/20 px-1.5 py-0.5 rounded-md">Scheduled</span>
          </div>
          <div className="mt-4">
            <span className="text-xl font-bold text-slate-800 dark:text-white">{pendingFollowups}</span>
            <span className="text-[10px] text-slate-400 block font-semibold uppercase mt-0.5">Pending Follows</span>
          </div>
        </div>

        {/* High Risk Cases */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-3xl shadow-sm flex flex-col justify-between hover-scale lg:col-span-1">
          <div className="flex items-center justify-between text-red-500">
            <AlertOctagon size={18} />
            <span className="text-[9px] font-bold text-red-500 bg-red-50 dark:bg-red-950/20 px-1.5 py-0.5 rounded-md">Critical</span>
          </div>
          <div className="mt-4">
            <span className="text-xl font-bold text-red-500">{highPriorityCases}</span>
            <span className="text-[10px] text-slate-400 block font-semibold uppercase mt-0.5">High-Risk Cases</span>
          </div>
        </div>

        {/* Active Alerts */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-3xl shadow-sm flex flex-col justify-between hover-scale lg:col-span-1">
          <div className="flex items-center justify-between text-red-500">
            <ShieldAlert size={18} />
            <span className="text-[9px] font-bold text-red-500 bg-red-50 dark:bg-red-950/20 px-1.5 py-0.5 rounded-md">Active</span>
          </div>
          <div className="mt-4">
            <span className="text-xl font-bold text-red-600 dark:text-red-400">{unresolvedAlerts}</span>
            <span className="text-[10px] text-slate-400 block font-semibold uppercase mt-0.5">Active Alerts</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Reporting Activity by Village</h3>
            <p className="text-[10px] text-slate-400">Total historical visit reports recorded per village</p>
          </div>
          <div className="h-64 relative">
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>

        {/* Doughnut Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Patient Risk Stratification</h3>
            <p className="text-[10px] text-slate-400">Classification of village patients based on clinical complexity</p>
          </div>
          <div className="h-64 relative">
            <Doughnut data={doughnutChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Critical Cases List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">High Priority Intervention Cases</h3>
            <p className="text-[10px] text-slate-400">Patients requiring immediate care pathway adjustments</p>
          </div>
          <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 px-2.5 py-1 rounded-full flex items-center gap-1">
            <TrendingUp size={12} />
            Immediate Focus
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-850 text-slate-400 font-bold">
                <th className="py-3 px-4">Patient Name</th>
                <th className="py-3 px-4">Village</th>
                <th className="py-3 px-4">Clinical Profile</th>
                <th className="py-3 px-4">Risk Status</th>
                <th className="py-3 px-4">Contact Phone</th>
                <th className="py-3 px-4">Field Worker</th>
              </tr>
            </thead>
            <tbody>
              {highRiskPatients.map((pat) => {
                // Find worker assigned to village
                const villageData = villages.find(v => v.name === pat.village) || {};
                const worker = villageData.workerId === "user-1" ? "Priya Sundaram" : "Anjali Dev";

                return (
                  <tr key={pat.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-white">{pat.name}</td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{pat.village}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-600 dark:text-slate-300">{pat.condition}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 rounded-md font-bold text-[9px] uppercase">
                        {pat.risk}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 font-mono">{pat.contact}</td>
                    <td className="py-3.5 px-4 font-semibold text-blue-600 dark:text-blue-400">{worker}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
