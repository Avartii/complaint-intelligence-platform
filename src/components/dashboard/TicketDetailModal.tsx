import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  MapPin, 
  User, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Send, 
  GitMerge, 
  Layers, 
  Copy, 
  Check,
  ShieldCheck,
  Phone,
  Mail,
  Building2
} from 'lucide-react';
import { Complaint, TicketStatus, DepartmentId } from '../../types';
import { generateAIDraftResponse } from '../../services/aiEngine';

interface TicketDetailModalProps {
  complaint: Complaint | null;
  allComplaints: Complaint[];
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: TicketStatus, notes?: string) => void;
  onReassignDepartment: (id: string, newDept: DepartmentId) => void;
  onMergeTicket: (childId: string, masterId: string) => void;
}

export const TicketDetailModal: React.FC<TicketDetailModalProps> = ({
  complaint,
  allComplaints,
  onClose,
  onUpdateStatus,
  onReassignDepartment,
  onMergeTicket
}) => {
  if (!complaint) return null;

  const [officerNotes, setOfficerNotes] = useState('');
  const [selectedTone, setSelectedTone] = useState<'Formal' | 'Empathetic' | 'Field Technical'>('Formal');
  const [draftMessage, setDraftMessage] = useState(() => generateAIDraftResponse(complaint, 'Formal'));
  const [copied, setCopied] = useState(false);
  const [targetMasterId, setTargetMasterId] = useState('');

  const isCritical = complaint.priority === 'Critical';
  const isResolved = complaint.status === 'Resolved';
  const masterCandidates = allComplaints.filter(c => c.isMasterTicket && c.id !== complaint.id);

  const handleToneChange = (tone: 'Formal' | 'Empathetic' | 'Field Technical') => {
    setSelectedTone(tone);
    setDraftMessage(generateAIDraftResponse(complaint, tone));
  };

  const handleCopyDraft = () => {
    navigator.clipboard.writeText(draftMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStatusChange = (status: TicketStatus) => {
    onUpdateStatus(complaint.id, status, officerNotes);
    setOfficerNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col transition-colors">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-sm font-mono font-bold text-sky-700 dark:text-sky-400 bg-sky-100 dark:bg-sky-950 px-3 py-1 rounded-xl border border-sky-200 dark:border-sky-800">
              #{complaint.trackingNumber}
            </span>
            <span className={`text-xs font-bold px-3 py-0.5 rounded-full border ${
              isCritical
                ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
            }`}>
              {complaint.priority} Priority
            </span>
            {complaint.isMasterTicket && (
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-500/30">
                ⚡ Master Cluster ({complaint.duplicateCount} duplicates)
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          
          {/* Main Title & Description */}
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{complaint.title}</h2>
            <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed text-sm bg-zinc-50 dark:bg-zinc-950/60 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80">
              {complaint.description}
            </p>
          </div>

          {/* AI Intelligence Analysis Engine Card */}
          <div className="bg-emerald-50/40 dark:bg-gradient-to-br dark:from-zinc-950 dark:to-zinc-900 border border-emerald-300 dark:border-emerald-500/30 rounded-2xl p-5 space-y-3 relative overflow-hidden shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>AI NLP Intelligence &amp; Triage Assessment</span>
              </div>
              <span className="font-mono font-bold text-[11px] text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/10 px-2.5 py-0.5 rounded-lg border border-emerald-300 dark:border-emerald-500/20">
                Confidence: {Math.round(complaint.aiAnalysis.confidence * 100)}%
              </span>
            </div>

            {/* Analysis Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-white dark:bg-zinc-900/80 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <span className="text-[10px] text-zinc-500 block uppercase font-bold">Auto Category</span>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{complaint.aiAnalysis.category}</span>
              </div>

              <div className="bg-white dark:bg-zinc-900/80 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <span className="text-[10px] text-zinc-500 block uppercase font-bold">Urgency Score</span>
                <span className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
                  {complaint.aiAnalysis.urgencyScore} / 5 ({complaint.aiAnalysis.urgencyLevel})
                </span>
              </div>

              <div className="bg-white dark:bg-zinc-900/80 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <span className="text-[10px] text-zinc-500 block uppercase font-bold">Citizen Sentiment</span>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{complaint.aiAnalysis.sentiment}</span>
              </div>

              <div className="bg-white dark:bg-zinc-900/80 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <span className="text-[10px] text-zinc-500 block uppercase font-bold">Assigned Dept</span>
                <span className="text-xs font-bold text-sky-700 dark:text-sky-400">
                  {complaint.departmentId.replace('dept-', '').toUpperCase()}
                </span>
              </div>
            </div>

            {/* Extracted Entities */}
            <div>
              <span className="text-[11px] text-zinc-600 dark:text-zinc-400 font-semibold block mb-1">Identified Entities:</span>
              <div className="flex flex-wrap gap-1.5">
                {complaint.aiAnalysis.keyEntities.map((ent, idx) => (
                  <span key={idx} className="bg-white dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 px-2.5 py-0.5 rounded-lg text-[11px] border border-zinc-200 dark:border-zinc-700 font-medium">
                    🏷️ {ent}
                  </span>
                ))}
              </div>
            </div>

            {/* AI Action recommendation */}
            <div className="p-3 bg-emerald-100/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/20 rounded-xl text-[11px] text-emerald-900 dark:text-emerald-300">
              <strong>💡 Recommended Action:</strong> {complaint.aiAnalysis.actionRecommendation}
            </div>
          </div>

          {/* Location, Citizen & Media Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Citizen Details & Location */}
            <div className="bg-zinc-50 dark:bg-zinc-950/60 p-4.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3">
              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-zinc-500" />
                <span>Citizen &amp; Location Record</span>
              </h4>

              <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                <p><strong className="text-zinc-800 dark:text-zinc-200">Citizen:</strong> {complaint.citizenName}</p>
                <p className="flex items-center gap-1.5"><Phone className="w-3 h-3 text-zinc-400" /> {complaint.citizenContact}</p>
                <p className="flex items-center gap-1.5"><Mail className="w-3 h-3 text-zinc-400" /> {complaint.citizenEmail}</p>
                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/60">
                  <p className="flex items-center gap-1 text-zinc-800 dark:text-zinc-200 font-bold">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    {complaint.location.address}
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    District: {complaint.location.district}
                  </p>
                </div>
              </div>
            </div>

            {/* Media Attachment */}
            <div className="bg-zinc-50 dark:bg-zinc-950/60 p-4.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-2 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mb-2">Attached Photo / Field Evidence</h4>
                {complaint.imageUrl ? (
                  <div className="rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 h-36 relative group shadow-sm">
                    <img 
                      src={complaint.imageUrl} 
                      alt="Complaint proof" 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute bottom-2 left-2 bg-black/75 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] text-white">
                      Field Camera Verification Passed
                    </div>
                  </div>
                ) : (
                  <div className="h-36 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800 flex items-center justify-center text-zinc-400 text-xs">
                    No image submitted with this ticket
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* AI Response Drafter */}
          <div className="bg-zinc-50 dark:bg-zinc-950/90 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="font-bold text-xs text-zinc-800 dark:text-zinc-200">AI Official Response Generator</span>
              </div>

              {/* Tone Selection */}
              <div className="flex items-center gap-1 bg-zinc-200 dark:bg-zinc-900 p-1 rounded-xl border border-zinc-300 dark:border-zinc-800">
                {(['Formal', 'Empathetic', 'Field Technical'] as const).map(tone => (
                  <button
                    key={tone}
                    onClick={() => handleToneChange(tone)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                      selectedTone === tone
                        ? 'bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                    }`}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={draftMessage}
              onChange={(e) => setDraftMessage(e.target.value)}
              rows={4}
              className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 rounded-2xl p-3.5 text-xs text-zinc-900 dark:text-zinc-100 font-sans focus:outline-none focus:border-emerald-500 leading-relaxed shadow-inner"
            />

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-zinc-500">Ready to copy and dispatch via resident notification</span>
              <button
                onClick={handleCopyDraft}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 transition-all shadow-sm"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy AI Draft'}</span>
              </button>
            </div>
          </div>

          {/* Activity Log Timeline */}
          <div className="space-y-2">
            <h4 className="font-bold text-zinc-700 dark:text-zinc-300 text-xs uppercase tracking-wider">Activity Log &amp; Audit Trail</h4>
            <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
              {complaint.activityLogs.map(log => (
                <div key={log.id} className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-850 flex items-start justify-between text-xs">
                  <div>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{log.action}</span>
                    <span className="text-zinc-500 text-[11px] block">by {log.author}</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/90 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          
          {/* Department Reassign */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 font-medium">Department:</span>
            <select
              value={complaint.departmentId}
              onChange={(e) => onReassignDepartment(complaint.id, e.target.value as DepartmentId)}
              className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 font-semibold"
            >
              <option value="dept-water">Water &amp; Sewage</option>
              <option value="dept-power">Power &amp; Grid</option>
              <option value="dept-infra">Roads &amp; Infra</option>
              <option value="dept-sanitation">Sanitation</option>
              <option value="dept-transit">Traffic &amp; Transit</option>
              <option value="dept-safety">Public Safety</option>
              <option value="dept-finance">Billing &amp; Finance</option>
            </select>
          </div>

          {/* Status Buttons */}
          <div className="flex items-center gap-2">
            {complaint.status !== 'In Progress' && complaint.status !== 'Resolved' && (
              <button
                onClick={() => handleStatusChange('In Progress')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 hover:bg-amber-200 transition-all"
              >
                Mark In Progress
              </button>
            )}

            {complaint.status !== 'Resolved' ? (
              <button
                onClick={() => handleStatusChange('Resolved')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500 shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all"
              >
                <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                <span>Mark Resolved</span>
              </button>
            ) : (
              <button
                onClick={() => handleStatusChange('In Progress')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 transition-all"
              >
                Reopen Ticket
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
