// Realistic sample data for HealthGuard AI
// Prepopulated as required for demo and fallback mode

export const initialVillages = [
  { id: "vil-1", name: "Kovilpatti", population: 1200, lastVisited: "2026-07-07", workerId: "user-1", status: "Active" },
  { id: "vil-2", name: "Alangulam", population: 950, lastVisited: "2026-07-05", workerId: "user-1", status: "Active" },
  { id: "vil-3", name: "Thiruvarur", population: 1400, lastVisited: "2026-06-28", workerId: "user-3", status: "Attention Required" } // > 7 days ago
];

export const initialWorkers = [
  { id: "user-1", name: "Priya Sundaram", email: "worker@healthguard.ai", role: "Health Worker", assignedVillages: ["Kovilpatti", "Alangulam"] },
  { id: "user-3", name: "Anjali Dev", email: "worker2@healthguard.ai", role: "Health Worker", assignedVillages: ["Thiruvarur"] },
  { id: "user-2", name: "Rajesh Kumar", email: "supervisor@healthguard.ai", role: "Supervisor", assignedVillages: [] }
];

export const initialPatients = [
  { id: "pat-1", name: "Meena", age: 24, gender: "Female", village: "Kovilpatti", condition: "Pregnant (8th Month)", risk: "High", contact: "9876543210", address: "Ward 3, Near Amman Temple" },
  { id: "pat-2", name: "Ravi", age: 1, gender: "Male", village: "Kovilpatti", condition: "Infant (Needs Vaccination)", risk: "Medium", contact: "9876543211", address: "Plot 12, South Street" },
  { id: "pat-3", name: "Kumar", age: 68, gender: "Male", village: "Kovilpatti", condition: "Elderly (Diabetic)", risk: "Medium", contact: "9876543212", address: "Ward 1, Post Office Backside" },
  { id: "pat-4", name: "Lakshmi", age: 72, gender: "Female", village: "Alangulam", condition: "Elderly (Hypertension)", risk: "Medium", contact: "9876543213", address: "East Car Street" },
  { id: "pat-5", name: "Selvam", age: 45, gender: "Male", village: "Alangulam", condition: "TB Patient", risk: "High", contact: "9876543214", address: "Ward 2, Near Panchayat Office" },
  { id: "pat-6", name: "Arul", age: 4, gender: "Male", village: "Thiruvarur", condition: "Child (Missed MMR)", risk: "High", contact: "9876543215", address: "Middle Street, Ward 4" },
  { id: "pat-7", name: "Devi", age: 22, gender: "Female", village: "Thiruvarur", condition: "Pregnant (3rd Month)", risk: "Medium", contact: "9876543216", address: "Near Railway Gate" },
  { id: "pat-8", name: "Muthu", age: 65, gender: "Male", village: "Kovilpatti", condition: "Elderly (Hypertension)", risk: "Low", contact: "9876543217", address: "Ward 2, Main Road" },
  { id: "pat-9", name: "Banu", age: 2, gender: "Female", village: "Alangulam", condition: "Child (Up to Date)", risk: "Low", contact: "9876543218", address: "Pillayar Kovil Street" },
  { id: "pat-10", name: "Ganesan", age: 70, gender: "Male", village: "Thiruvarur", condition: "Elderly (Asthma)", risk: "Medium", contact: "9876543219", address: "Ward 1, Bus Stand Backside" }
];

export const initialTasks = [
  { id: "tsk-1", workerId: "user-1", village: "Kovilpatti", patientName: "Meena", patientId: "pat-1", title: "Visit pregnant woman Meena", description: "Monitor blood pressure, check fetal movement, and deliver nutritional supplements.", status: "Pending", priority: "High" },
  { id: "tsk-2", workerId: "user-1", village: "Kovilpatti", patientName: "Ravi", patientId: "pat-2", title: "Check vaccination status of Ravi", description: "Verify if MMR booster has been administered. Educate mother.", status: "Pending", priority: "Medium" },
  { id: "tsk-3", workerId: "user-1", village: "Kovilpatti", patientName: "Kumar", patientId: "pat-3", title: "Visit elderly patient Kumar", description: "Measure blood glucose level and check insulin supply adherence.", status: "Pending", priority: "Medium" }
];

export const initialReports = [
  {
    id: "rep-1",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Kovilpatti",
    date: "2026-07-07",
    rawText: "Visited 10 houses today. Checked on Meena, she is stable but BP was slightly high. Vaccination for baby Ravi was verified. Kumar's sugar levels are normal.",
    houses_visited: 10,
    pregnancy_cases: 1,
    missed_vaccinations: 0,
    priority: "Medium",
    timestamp: 1783382400000
  },
  {
    id: "rep-2",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Kovilpatti",
    date: "2026-07-06",
    rawText: "Visited 8 houses. Identified one newborn who missed BCG vaccine. Two elderly checkups completed.",
    houses_visited: 8,
    pregnancy_cases: 0,
    missed_vaccinations: 1,
    priority: "Medium",
    timestamp: 1783296000000
  },
  {
    id: "rep-3",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Alangulam",
    date: "2026-07-05",
    rawText: "Visited 12 houses today. One pregnant woman Devi reported mild fever, advised clinic visit. Two children missed measles shot.",
    houses_visited: 12,
    pregnancy_cases: 1,
    missed_vaccinations: 2,
    priority: "High",
    timestamp: 1783209600000
  },
  {
    id: "rep-4",
    workerId: "user-3",
    workerName: "Anjali Dev",
    village: "Thiruvarur",
    date: "2026-06-28",
    rawText: "Visited 15 houses. Routine checkups completed. No major issues.",
    houses_visited: 15,
    pregnancy_cases: 0,
    missed_vaccinations: 0,
    priority: "Low",
    timestamp: 1782604800000
  },
  {
    id: "rep-5",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Kovilpatti",
    date: "2026-07-04",
    rawText: "Visited 9 houses. Checked elderly patients. Muthu needs new prescription for BP.",
    houses_visited: 9,
    pregnancy_cases: 0,
    missed_vaccinations: 0,
    priority: "Low",
    timestamp: 1783123200000
  },
  {
    id: "rep-6",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Alangulam",
    date: "2026-07-03",
    rawText: "Visited 11 houses. Selvam is taking TB meds regularly. Encouraged family to get screened.",
    houses_visited: 11,
    pregnancy_cases: 0,
    missed_vaccinations: 0,
    priority: "Medium",
    timestamp: 1783036800000
  },
  {
    id: "rep-7",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Kovilpatti",
    date: "2026-07-02",
    rawText: "Visited 14 houses. Two pregnant women checked. One needs iron supplements.",
    houses_visited: 14,
    pregnancy_cases: 2,
    missed_vaccinations: 0,
    priority: "Medium",
    timestamp: 1782950400000
  },
  {
    id: "rep-8",
    workerId: "user-3",
    workerName: "Anjali Dev",
    village: "Thiruvarur",
    date: "2026-06-27",
    rawText: "Visited 10 houses. Checked Arul, who missed MMR vaccination. Advised parents to attend clinic.",
    houses_visited: 10,
    pregnancy_cases: 0,
    missed_vaccinations: 1,
    priority: "High",
    timestamp: 1782518400000
  },
  {
    id: "rep-9",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Alangulam",
    date: "2026-07-01",
    rawText: "Visited 8 houses. Mostly elderly checkups. Lakshmi's BP is controlled.",
    houses_visited: 8,
    pregnancy_cases: 0,
    missed_vaccinations: 0,
    priority: "Low",
    timestamp: 1782864000000
  },
  {
    id: "rep-10",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Kovilpatti",
    date: "2026-06-30",
    rawText: "Visited 12 houses. Noticed severe waterlogging in Ward 3. Risk of dengue, advised villagers.",
    houses_visited: 12,
    pregnancy_cases: 0,
    missed_vaccinations: 0,
    priority: "High",
    timestamp: 1782777600000
  },
  {
    id: "rep-11",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Alangulam",
    date: "2026-06-29",
    rawText: "Visited 10 houses. Checked on child immunization. One infant missed Hepatitis B vaccine.",
    houses_visited: 10,
    pregnancy_cases: 0,
    missed_vaccinations: 1,
    priority: "Medium",
    timestamp: 1782691200000
  },
  {
    id: "rep-12",
    workerId: "user-3",
    workerName: "Anjali Dev",
    village: "Thiruvarur",
    date: "2026-06-26",
    rawText: "Visited 13 houses. Ganesan was experiencing mild breathing problems. Prescribed inhaler usage review.",
    houses_visited: 13,
    pregnancy_cases: 0,
    missed_vaccinations: 0,
    priority: "Medium",
    timestamp: 1782432000000
  },
  {
    id: "rep-13",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Kovilpatti",
    date: "2026-06-28",
    rawText: "Visited 7 houses. Checked on Meena. Follow-up for prenatal vitamins conducted.",
    houses_visited: 7,
    pregnancy_cases: 1,
    missed_vaccinations: 0,
    priority: "Low",
    timestamp: 1782604800000
  },
  {
    id: "rep-14",
    workerId: "user-1",
    workerName: "Priya Sundaram",
    village: "Alangulam",
    date: "2026-06-27",
    rawText: "Visited 14 houses. Assisted in local health awareness camp. Discussed maternal health.",
    houses_visited: 14,
    pregnancy_cases: 0,
    missed_vaccinations: 0,
    priority: "Low",
    timestamp: 1782518400000
  },
  {
    id: "rep-15",
    workerId: "user-3",
    workerName: "Anjali Dev",
    village: "Thiruvarur",
    date: "2026-06-25",
    rawText: "Visited 11 houses. Devi, pregnant in 3rd month, was experiencing morning sickness. Provided counseling.",
    houses_visited: 11,
    pregnancy_cases: 1,
    missed_vaccinations: 0,
    priority: "Low",
    timestamp: 1782345600000
  }
];

export const initialFollowups = [
  { id: "fol-1", patientName: "Meena", patientId: "pat-1", village: "Kovilpatti", action: "Monitor blood pressure & prenatal vitamins", nextVisitDate: "2026-07-12", priority: "High", status: "Pending", workerId: "user-1" },
  { id: "fol-2", patientName: "Ravi", patientId: "pat-2", village: "Kovilpatti", action: "Verify MMR booster vaccination", nextVisitDate: "2026-07-15", priority: "Medium", status: "Pending", workerId: "user-1" },
  { id: "fol-3", patientName: "Arul", patientId: "pat-6", village: "Thiruvarur", action: "Missed MMR shot follow-up with parents", nextVisitDate: "2026-07-10", priority: "High", status: "Pending", workerId: "user-3" },
  { id: "fol-4", patientName: "Selvam", patientId: "pat-5", village: "Alangulam", action: "TB medication adherence check", nextVisitDate: "2026-07-11", priority: "High", status: "Pending", workerId: "user-1" },
  { id: "fol-5", patientName: "Kumar", patientId: "pat-3", village: "Kovilpatti", action: "Check fasting blood sugar levels", nextVisitDate: "2026-07-14", priority: "Medium", status: "Pending", workerId: "user-1" }
];

export const initialAlerts = [
  { id: "alt-1", type: "Inactivity", message: "Village Thiruvarur has not been visited for 10 days.", target: "Thiruvarur", priority: "High", date: "2026-07-08", resolved: false },
  { id: "alt-2", type: "Pregnancy", message: "High-risk pregnancy case: Meena (8th month) reported elevated BP.", target: "Meena (Kovilpatti)", priority: "High", date: "2026-07-07", resolved: false },
  { id: "alt-3", type: "Vaccination", message: "Ravi (Kovilpatti) has missed the scheduled vaccination check window.", target: "Ravi (Kovilpatti)", priority: "Medium", date: "2026-07-06", resolved: false },
  { id: "alt-4", type: "Treatment", message: "Selvam (Alangulam) TB medication adherence review pending.", target: "Selvam (Alangulam)", priority: "Medium", date: "2026-07-05", resolved: false },
  { id: "alt-5", type: "Vaccination", message: "MMR vaccination missed alert for Arul (Thiruvarur).", target: "Arul (Thiruvarur)", priority: "High", date: "2026-06-27", resolved: false }
];
