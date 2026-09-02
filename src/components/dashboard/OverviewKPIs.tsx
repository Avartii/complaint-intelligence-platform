import React from 'react';
import { 
  Inbox, 
  Layers, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingDown, 
  ArrowUpRight,
  Flame
} from 'lucide-react';
import { Complaint, HotspotArea } from '../../types';

interface OverviewKPIsProps {
  complaints: Complaint[];
  hotspots: HotspotArea[];
  onNavigateTab: (tab: 'dashboard' | 'hotspots' | 'duplicates') => void;
  onFilterStatus?: (status: string) => void;
}

export const OverviewKPIs: React.FC<OverviewKPIsProps> = ({
  complaints,
  hotspots,
  onNavigateTab
}) => {
  const total = complaints.length;
  const openCount = complaints.filter(c => c.status === 'Open' || c.status === 'Triaged').length;
  const inProgressCount = complaints.filter(c => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;
  const mergedDuplicates = complaints.filter(c => c.status === 'Merged' || c.aiAnalysis.isPotentialDuplicate).length;
  const criticalCount = complaints.filter(c => c.priority === 'Critical' && c.status !== 'Resolved' && c.status !== 'Merged').length;
  const overdueCount = complaints.filter(c => c.isOverdue && c.status !== 'Resolved' && c.status !== 'Merged').length;

  const dedupRate = total > 0 ? Math.round((mergedDuplicates / total) * 100) : 0;
  const hoursSaved = (mergedDuplicates * 4.5).toFixed(1);
  const dollarsSaved = (mergedDuplicates * 380).toLocaleString();

  const topHotspot = hotspots.reduce((prev, curr) => curr.riskScore > prev.riskScore ? curr : prev, hotspots[0]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      
      {/* 1. Total Active Queue */}
      <div className="bg-white dark:bg-zinc-900/85 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4.5 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-zinc-700 shadow-sm transition-all">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Active Workload</span>
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
            <Inbox className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">{openCount + inProgressCount}</span>
            <span className="text-xs text-zinc-500">/ {total} total</span>
          </div>
          <div className="flex items-center gap-2 mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>{resolvedCount} resolved ({total > 0 ? Math.round((resolvedCount / total) * 100) : 0}%)</span>
          </div>
        </div>
      </div>

      {/* 2. Deduplication Savings */}
      <div 
        onClick={() => onNavigateTab('duplicates')}
        className="bg-white dark:bg-zinc-900/85 border border-sky-200 dark:border-sky-900/40 rounded-2xl p-4.5 flex flex-col justify-between hover:border-sky-400 dark:hover:border-sky-500/60 cursor-pointer group shadow-sm transition-all"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-sky-700 dark:text-sky-400">Duplicate Work Saved</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-sky-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-500/20">
            <Layers className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-sky-700 dark:text-sky-300">{mergedDuplicates}</span>
            <span className="text-xs font-mono font-bold text-sky-700 dark:text-sky-400 bg-sky-100 dark:bg-sky-950/60 px-2 py-0.5 rounded-md border border-sky-200 dark:border-sky-800/40">
              {dedupRate}% Dedup
            </span>
          </div>
          <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
            ~{hoursSaved} hrs &amp; ${dollarsSaved} saved
          </p>
        </div>
      </div>

      {/* 3. Critical Priority Incident Alert */}
      <div className={`rounded-2xl p-4.5 flex flex-col justify-between border shadow-sm transition-all ${
        criticalCount > 0 
          ? 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50 hover:border-rose-400' 
          : 'bg-white dark:bg-zinc-900/85 border-zinc-200 dark:border-zinc-800'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-rose-700 dark:text-rose-400">Critical Incidents</span>
          <div className="p-2 rounded-xl bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-rose-800 dark:text-rose-200">{criticalCount}</span>
            <span className="text-xs text-rose-700 dark:text-rose-400 font-mono font-semibold">Immediate 4h SLA</span>
          </div>
          <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
            {criticalCount > 0 ? 'Emergency crews deployed' : 'No critical emergencies active'}
          </p>
        </div>
      </div>

      {/* 4. SLA Overdue Risk */}
      <div className={`rounded-2xl p-4.5 flex flex-col justify-between border shadow-sm transition-all ${
        overdueCount > 0 
          ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50 hover:border-amber-400' 
          : 'bg-white dark:bg-zinc-900/85 border-zinc-200 dark:border-zinc-800'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">Overdue / SLA Breach</span>
          <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-amber-800 dark:text-amber-300">{overdueCount}</span>
            <span className="text-xs text-zinc-500">tickets</span>
          </div>
          <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
            {overdueCount > 0 ? 'Escalation notices sent' : '100% On-Track Compliance'}
          </p>
        </div>
      </div>

      {/* 5. Top Hotspot Area */}
      <div 
        onClick={() => onNavigateTab('hotspots')}
        className="bg-white dark:bg-zinc-900/85 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4.5 flex flex-col justify-between hover:border-amber-400 dark:hover:border-amber-500/50 cursor-pointer group shadow-sm transition-all"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Top Problem Zone</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20">
            <Flame className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3">
          <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">{topHotspot ? topHotspot.name : 'None'}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/10 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-500/20">
              Risk {topHotspot ? topHotspot.riskScore : 0}/100
            </span>
            <span className="text-[11px] text-zinc-500 truncate">{topHotspot?.topCategory}</span>
          </div>
        </div>
      </div>

    </div>
  );
};
