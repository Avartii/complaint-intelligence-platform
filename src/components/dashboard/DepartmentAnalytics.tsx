import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  BarChart3, 
  ShieldCheck, 
  Clock, 
  TrendingUp, 
  Award 
} from 'lucide-react';
import { Complaint, Department } from '../../types';

interface DepartmentAnalyticsProps {
  complaints: Complaint[];
  departments: Department[];
  theme?: 'dark' | 'light';
}

export const DepartmentAnalytics: React.FC<DepartmentAnalyticsProps> = ({
  complaints,
  departments,
  theme = 'dark'
}) => {
  const isDark = theme === 'dark';

  const timeSeriesData = [
    { day: 'Mon', Inflow: 24, Resolved: 22, Duplicates: 6 },
    { day: 'Tue', Inflow: 38, Resolved: 34, Duplicates: 11 },
    { day: 'Wed', Inflow: 45, Resolved: 40, Duplicates: 15 },
    { day: 'Thu', Inflow: 30, Resolved: 29, Duplicates: 8 },
    { day: 'Fri', Inflow: 52, Resolved: 46, Duplicates: 18 },
    { day: 'Sat', Inflow: 20, Resolved: 19, Duplicates: 5 },
    { day: 'Sun (Today)', Inflow: 18, Resolved: 16, Duplicates: 4 },
  ];

  const categoryCounts: Record<string, number> = {};
  complaints.forEach(c => {
    const cat = c.aiAnalysis.category || 'General';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const categoryChartData = Object.entries(categoryCounts).map(([name, value]) => ({
    name: name.replace(' & ', ' / '),
    value
  }));

  const PIE_COLORS = ['#0284c7', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#06b6d4', '#f97316'];

  const deptPerformance = departments.map(d => {
    const deptComplaints = complaints.filter(c => c.departmentId === d.id);
    const resolvedInDept = deptComplaints.filter(c => c.status === 'Resolved').length;
    const overdueInDept = deptComplaints.filter(c => c.isOverdue && c.status !== 'Resolved').length;
    
    return {
      ...d,
      currentActive: deptComplaints.filter(c => c.status !== 'Resolved' && c.status !== 'Merged').length,
      resolvedCount: resolvedInDept,
      overdueCount: overdueInDept,
    };
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm transition-colors">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-500/20">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">Department Resolution Velocity &amp; SLA Compliance</h3>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Real-time resolution metrics, MTTR benchmarks, and municipal service level performance.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Overall SLA Compliance: 94.2%</span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. Time-Series Resolution Velocity Area Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900/85 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">7-Day Incident Velocity</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Inflow vs. Resolved vs. Deduplicated Tickets</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1 text-sky-600 dark:text-sky-400">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span> Inflow
              </span>
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Resolved
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorInflow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#27272a' : '#e4e4e7'} />
                <XAxis dataKey="day" stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={11} tickLine={false} />
                <YAxis stroke={isDark ? '#71717a' : '#a1a1aa'} fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#18181b' : '#ffffff', 
                    borderColor: isDark ? '#3f3f46' : '#e4e4e7', 
                    borderRadius: '12px', 
                    fontSize: '12px',
                    color: isDark ? '#f4f4f5' : '#09090b',
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
                  }}
                />
                <Area type="monotone" dataKey="Inflow" stroke="#0284c7" strokeWidth={2.5} fillOpacity={1} fill="url(#colorInflow)" />
                <Area type="monotone" dataKey="Resolved" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorResolved)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Category Distribution Pie Chart */}
        <div className="lg:col-span-1 bg-white dark:bg-zinc-900/85 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 flex flex-col justify-between shadow-sm transition-colors">
          <div>
            <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Category Breakdown</h4>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Complaints by municipal sector</p>
          </div>

          <div className="h-52 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: isDark ? '#18181b' : '#ffffff', 
                    borderColor: isDark ? '#3f3f46' : '#e4e4e7', 
                    borderRadius: '12px', 
                    fontSize: '11px',
                    color: isDark ? '#f4f4f5' : '#09090b'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-1 text-[10px] text-zinc-600 dark:text-zinc-400 max-h-20 overflow-y-auto">
            {categoryChartData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}></span>
                <span className="truncate">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 3. Department Performance Leaderboard Table */}
      <div className="bg-white dark:bg-zinc-900/85 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm transition-colors">
        <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-4">
          Department Efficiency &amp; Workload Capacity
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-bold">
                <th className="pb-3 pl-2">Department</th>
                <th className="pb-3">Director / Lead</th>
                <th className="pb-3 text-center">Active Load</th>
                <th className="pb-3 text-center">Avg Resolution (MTTR)</th>
                <th className="pb-3 text-center">Overdue</th>
                <th className="pb-3 text-right pr-2">SLA Compliance Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
              {deptPerformance.map(dept => (
                <tr key={dept.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-850/50 transition-colors">
                  <td className="py-3.5 pl-2 font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: dept.color }}></span>
                    <span>{dept.name}</span>
                  </td>
                  <td className="py-3.5 text-zinc-500 dark:text-zinc-400">{dept.head}</td>
                  <td className="py-3.5 text-center font-mono font-bold text-zinc-800 dark:text-zinc-200">
                    {dept.currentActive} tickets
                  </td>
                  <td className="py-3.5 text-center font-mono text-zinc-600 dark:text-zinc-300">
                    {dept.avgResolutionHours} hrs
                  </td>
                  <td className="py-3.5 text-center font-mono">
                    <span className={`px-2.5 py-0.5 rounded-full ${
                      dept.overdueCount > 0 
                        ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold border border-amber-200 dark:border-amber-500/30' 
                        : 'text-zinc-400'
                    }`}>
                      {dept.overdueCount}
                    </span>
                  </td>
                  <td className="py-3.5 text-right pr-2">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-24 bg-zinc-100 dark:bg-zinc-800 rounded-full h-2 overflow-hidden border border-zinc-200 dark:border-zinc-700">
                        <div 
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${dept.slaComplianceRate}%` }}
                        ></div>
                      </div>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {dept.slaComplianceRate}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
