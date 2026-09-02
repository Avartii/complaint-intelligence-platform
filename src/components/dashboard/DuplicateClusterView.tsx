import React, { useState } from 'react';
import { 
  Layers, 
  Sparkles, 
  GitMerge, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  ExternalLink,
  ShieldCheck,
  TrendingDown
} from 'lucide-react';
import { Complaint, DuplicateCluster } from '../../types';

interface DuplicateClusterViewProps {
  complaints: Complaint[];
  onSelectComplaint: (complaint: Complaint) => void;
  onBatchResolveCluster: (masterTicketId: string, resolutionNote: string) => void;
}

export const DuplicateClusterView: React.FC<DuplicateClusterViewProps> = ({
  complaints,
  onSelectComplaint,
  onBatchResolveCluster
}) => {
  const [selectedClusterId, setSelectedClusterId] = useState<string | null>(null);
  const [resolutionText, setResolutionText] = useState<string>('Repairs completed on site by dispatched crew.');
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);

  const masterTickets = complaints.filter(c => c.isMasterTicket);

  const clusters: DuplicateCluster[] = masterTickets.map(master => {
    const children = complaints.filter(c => c.parentTicketId === master.id || master.childDuplicateIds?.includes(c.id));
    return {
      id: `cluster-${master.id}`,
      masterTicket: master,
      childTickets: children,
      totalReports: children.length + 1,
      firstReportedAt: master.createdAt,
      lastReportedAt: children.length > 0 ? children[children.length - 1].createdAt : master.createdAt,
      estimatedLaborHoursSaved: (children.length * 4.5),
      primaryLocation: master.location.address
    };
  });

  const totalSavedHours = clusters.reduce((acc, curr) => acc + curr.estimatedLaborHoursSaved, 0);
  const totalDuplicatesMerged = clusters.reduce((acc, curr) => acc + curr.childTickets.length, 0);

  const activeCluster = clusters.find(c => c.id === selectedClusterId) || clusters[0];

  const handleResolve = (cluster: DuplicateCluster) => {
    onBatchResolveCluster(cluster.masterTicket.id, resolutionText);
    setShowBatchModal(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Impact Summary */}
      <div className="bg-white dark:bg-zinc-900/90 border border-sky-200 dark:border-sky-900/40 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm transition-colors">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-500/20">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">AI Duplicate Detection &amp; Deduplication Hub</h3>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Semantic NLP embeddings automatically group incoming reports to eliminate duplicate crew dispatch.
          </p>
        </div>

        {/* Impact stats */}
        <div className="flex items-center gap-4 bg-zinc-50 dark:bg-zinc-950/80 px-5 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 block">Duplicates Linked</span>
            <span className="text-base font-bold font-mono text-sky-700 dark:text-sky-300">{totalDuplicatesMerged} Reports</span>
          </div>
          <div className="h-8 w-px bg-zinc-300 dark:bg-zinc-800"></div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 block">Staff Hours Saved</span>
            <span className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">~{totalSavedHours.toFixed(1)} Crew Hrs</span>
          </div>
        </div>
      </div>

      {/* Main Cluster Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cluster List */}
        <div className="lg:col-span-1 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
            <span>Active Master Clusters ({clusters.length})</span>
            <span className="text-[10px] text-sky-600 dark:text-sky-400 font-mono font-bold">Deduplication</span>
          </h4>

          <div className="space-y-3">
            {clusters.map(cluster => {
              const isSelected = activeCluster?.id === cluster.id;
              const isResolved = cluster.masterTicket.status === 'Resolved';

              return (
                <div
                  key={cluster.id}
                  onClick={() => setSelectedClusterId(cluster.id)}
                  className={`p-4.5 rounded-2xl border transition-all cursor-pointer shadow-sm ${
                    isSelected 
                      ? 'bg-sky-50/70 dark:bg-zinc-900 border-sky-400 dark:border-sky-500/60 ring-2 ring-sky-500/20' 
                      : 'bg-white dark:bg-zinc-950/80 border-zinc-200 dark:border-zinc-800/80 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-sky-700 dark:text-sky-400 bg-sky-100 dark:bg-sky-950/60 px-2 py-0.5 rounded-md border border-sky-200 dark:border-sky-800/40">
                      Cluster #{cluster.masterTicket.trackingNumber}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      isResolved 
                        ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30' 
                        : 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                    }`}>
                      {cluster.masterTicket.status}
                    </span>
                  </div>

                  <h5 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-2.5 line-clamp-2">
                    {cluster.masterTicket.title}
                  </h5>

                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    📍 {cluster.primaryLocation}
                  </p>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800/60 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="flex items-center gap-1.5 text-sky-700 dark:text-sky-300 font-semibold">
                      <Layers className="w-3.5 h-3.5" />
                      {cluster.totalReports} Citizen Reports
                    </span>
                    <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      +{cluster.estimatedLaborHoursSaved}h saved
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Cluster Drill-down & Child Tickets */}
        {activeCluster && (
          <div className="lg:col-span-2 space-y-4">
            
            {/* Master Ticket Card */}
            <div className="bg-white dark:bg-zinc-900/90 border border-sky-200 dark:border-sky-900/40 rounded-3xl p-6 relative overflow-hidden shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-sky-600 text-white shadow-sm">
                    MASTER INCIDENT TICKET
                  </span>
                  <span className="text-xs font-mono text-zinc-500 font-bold">
                    #{activeCluster.masterTicket.trackingNumber}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onSelectComplaint(activeCluster.masterTicket)}
                    className="px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-xl border border-zinc-200 dark:border-zinc-700 flex items-center gap-1.5 transition-all"
                  >
                    <span>Full Workbench</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>

                  {activeCluster.masterTicket.status !== 'Resolved' && (
                    <button
                      onClick={() => setShowBatchModal(true)}
                      className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Batch Resolve ({activeCluster.totalReports})</span>
                    </button>
                  )}
                </div>
              </div>

              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                {activeCluster.masterTicket.title}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-2 leading-relaxed">
                {activeCluster.masterTicket.description}
              </p>

              {/* AI Semantic Rationale */}
              <div className="mt-4 p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800/80 text-xs">
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Semantic Cluster Reasoning</span>
                </div>
                <p className="text-zinc-600 dark:text-zinc-400 text-[11px] leading-relaxed">
                  {activeCluster.masterTicket.aiAnalysis.summary} Incoming citizen reports within 250m describing identical symptoms match this master incident with &gt;90% semantic &amp; spatial confidence.
                </p>
              </div>
            </div>

            {/* Linked Child Tickets List */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
                <span>Linked Duplicate Reports ({activeCluster.childTickets.length})</span>
                <span className="text-[11px] text-zinc-400 font-normal">Auto-synchronized with master ticket status</span>
              </h4>

              {activeCluster.childTickets.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-zinc-950/50 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-xs text-zinc-400">
                  No duplicate child reports linked to this ticket yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeCluster.childTickets.map((child) => (
                    <div
                      key={child.id}
                      className="bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-sky-700 dark:text-sky-400">
                            #{child.trackingNumber}
                          </span>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20">
                            {Math.round((child.aiAnalysis.duplicateConfidence || 0.92) * 100)}% Similarity Match
                          </span>
                          <span className="text-[11px] text-zinc-500">
                            by {child.citizenName}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-zinc-900 dark:text-zinc-200">
                          {child.title}
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1">
                          "{child.description}"
                        </p>
                      </div>

                      <button
                        onClick={() => onSelectComplaint(child)}
                        className="px-3 py-1.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 whitespace-nowrap shadow-sm"
                      >
                        Inspect Report
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </div>

      {/* Batch Resolution Modal */}
      {showBatchModal && activeCluster && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">Batch Resolve Entire Incident Cluster</h3>
            </div>
            
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Resolving Master Ticket <strong className="text-zinc-900 dark:text-white font-mono">#{activeCluster.masterTicket.trackingNumber}</strong> will automatically mark all <strong className="text-emerald-600 dark:text-emerald-400">{activeCluster.childTickets.length} linked citizen duplicates</strong> as Resolved and dispatch AI-drafted notification emails to all {activeCluster.totalReports} affected residents.
            </p>

            <div>
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-400 block mb-1.5">
                Resolution Notice for Residents:
              </label>
              <textarea
                value={resolutionText}
                onChange={(e) => setResolutionText(e.target.value)}
                rows={3}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-2xl p-3 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowBatchModal(false)}
                className="px-4 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={() => handleResolve(activeCluster)}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-md"
              >
                Confirm &amp; Close {activeCluster.totalReports} Tickets
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
