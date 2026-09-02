import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Layers, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight, 
  Sparkles,
  ThumbsUp,
  MapPin
} from 'lucide-react';
import { Complaint, TicketStatus, UrgencyLevel, DepartmentId } from '../../types';

interface ComplaintTableProps {
  complaints: Complaint[];
  onSelectComplaint: (complaint: Complaint) => void;
  onQuickUpdateStatus: (id: string, newStatus: TicketStatus) => void;
}

export const ComplaintTable: React.FC<ComplaintTableProps> = ({
  complaints,
  onSelectComplaint,
  onQuickUpdateStatus
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');

  const filteredComplaints = complaints.filter(c => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      c.title.toLowerCase().includes(searchLower) ||
      c.description.toLowerCase().includes(searchLower) ||
      c.trackingNumber.toLowerCase().includes(searchLower) ||
      c.citizenName.toLowerCase().includes(searchLower) ||
      c.location.address.toLowerCase().includes(searchLower);

    if (!matchesSearch) return false;

    if (selectedStatus === 'overdue') {
      if (!c.isOverdue || c.status === 'Resolved' || c.status === 'Merged') return false;
    } else if (selectedStatus !== 'all' && c.status !== selectedStatus) {
      return false;
    }

    if (selectedPriority !== 'all' && c.priority !== selectedPriority) return false;
    if (selectedDept !== 'all' && c.departmentId !== selectedDept) return false;

    return true;
  });

  return (
    <div className="bg-white dark:bg-zinc-900/85 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden space-y-4 p-6 shadow-md transition-colors">
      
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="ticket-search-input"
            type="text"
            placeholder="Search by ID, keyword, resident, or street address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status */}
          <select
            id="status-filter-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-800 dark:text-zinc-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Statuses ({complaints.length})</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="overdue">⚠️ Overdue SLA</option>
            <option value="Merged">Merged Duplicates</option>
            <option value="Resolved">Resolved</option>
          </select>

          {/* Priority */}
          <select
            id="priority-filter-select"
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-800 dark:text-zinc-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Priorities</option>
            <option value="Critical">Critical (4h SLA)</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          {/* Department */}
          <select
            id="dept-filter-select"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-800 dark:text-zinc-300 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Departments</option>
            <option value="dept-water">Water &amp; Sewage</option>
            <option value="dept-power">Power Grid</option>
            <option value="dept-infra">Roads &amp; Infra</option>
            <option value="dept-sanitation">Sanitation</option>
            <option value="dept-transit">Traffic &amp; Transit</option>
            <option value="dept-finance">Billing &amp; Finance</option>
          </select>
        </div>

      </div>

      {/* Complaints Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
              <th className="pb-3 pl-2">Ticket / Priority</th>
              <th className="pb-3">Complaint Details</th>
              <th className="pb-3">Department &amp; AI Triage</th>
              <th className="pb-3">SLA Status</th>
              <th className="pb-3">Status</th>
              <th className="pb-3 text-right pr-2">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
            {filteredComplaints.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-zinc-400">
                  No complaints match your current filter parameters.
                </td>
              </tr>
            ) : (
              filteredComplaints.map(c => {
                const isCritical = c.priority === 'Critical';
                const isOverdue = c.isOverdue && c.status !== 'Resolved' && c.status !== 'Merged';
                const isResolved = c.status === 'Resolved';
                const isMerged = c.status === 'Merged';

                return (
                  <tr 
                    key={c.id} 
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-850/50 transition-colors group cursor-pointer"
                    onClick={() => onSelectComplaint(c)}
                  >
                    {/* ID & Priority */}
                    <td className="py-4 pl-2">
                      <div className="space-y-1">
                        <span className="font-mono font-bold text-xs text-sky-600 dark:text-sky-400">
                          #{c.trackingNumber}
                        </span>
                        <div>
                          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isCritical 
                              ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30' 
                              : c.priority === 'High'
                              ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-500/30'
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                          }`}>
                            {c.priority}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Complaint Details */}
                    <td className="py-4 max-w-sm pr-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                            {c.title}
                          </h4>
                          {c.isMasterTicket && (
                            <span className="flex items-center gap-1 text-[10px] font-mono font-bold bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 px-2 py-0.5 rounded-md border border-sky-200 dark:border-sky-500/30 whitespace-nowrap">
                              <Layers className="w-3 h-3" /> Master ({c.duplicateCount})
                            </span>
                          )}
                          {isMerged && (
                            <span className="text-[10px] font-mono text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded">
                              Merged into #{c.parentTicketId}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1">
                          {c.description}
                        </p>

                        <div className="flex items-center gap-3 text-[10px] text-zinc-400 dark:text-zinc-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {c.location.address}
                          </span>
                          <span>•</span>
                          <span>By {c.citizenName}</span>
                          {c.publicUpvotes > 0 && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                                <ThumbsUp className="w-3 h-3" /> {c.publicUpvotes}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Department & AI Category */}
                    <td className="py-4">
                      <div className="space-y-1">
                        <span className="font-bold text-zinc-800 dark:text-zinc-200 block text-xs">
                          {c.departmentId.replace('dept-', '').toUpperCase()}
                        </span>
                        <span className="text-[10px] text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-950 px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-800 inline-flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5 text-emerald-500 dark:text-emerald-400" />
                          {c.aiAnalysis.category}
                        </span>
                      </div>
                    </td>

                    {/* SLA Status */}
                    <td className="py-4 font-mono text-xs">
                      {isResolved ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Met SLA
                        </span>
                      ) : isOverdue ? (
                        <span className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-800/40">
                          <AlertTriangle className="w-3.5 h-3.5" /> BREACHED
                        </span>
                      ) : (
                        <span className="text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-zinc-400" /> Active
                        </span>
                      )}
                    </td>

                    {/* Status Pill */}
                    <td className="py-4">
                      <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${
                        isResolved
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                          : c.status === 'In Progress'
                          ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                          : isMerged
                          ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
                          : 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30'
                      }`}>
                        {c.status}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-4 pr-2 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectComplaint(c);
                        }}
                        className="p-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors inline-flex items-center"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
