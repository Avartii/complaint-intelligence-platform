import React, { useState } from 'react';
import { 
  Search, 
  CheckCircle2, 
  MapPin, 
  ThumbsUp, 
  Clock, 
  ArrowRight, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { Complaint } from '../../types';

interface TicketTrackerProps {
  complaints: Complaint[];
  initialTicketId?: string;
  onUpvote: (ticketId: string) => void;
}

export const TicketTracker: React.FC<TicketTrackerProps> = ({
  complaints,
  initialTicketId = '',
  onUpvote
}) => {
  const [searchId, setSearchId] = useState(initialTicketId || (complaints[0]?.trackingNumber || 'CMP-1002'));
  const [searchedTicket, setSearchedTicket] = useState<Complaint | null>(() => {
    const found = complaints.find(c => c.trackingNumber.toLowerCase() === (initialTicketId || 'CMP-1002').toLowerCase());
    return found || complaints[0] || null;
  });
  const [upvoted, setUpvoted] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = searchId.trim().toUpperCase();
    const found = complaints.find(c => 
      c.trackingNumber.toUpperCase() === clean || 
      c.id.toUpperCase() === clean
    );
    setSearchedTicket(found || null);
    setUpvoted(false);
  };

  const handleQuickLookup = (id: string) => {
    setSearchId(id);
    const found = complaints.find(c => c.trackingNumber === id || c.id === id);
    setSearchedTicket(found || null);
    setUpvoted(false);
  };

  const getStepIndex = (ticket: Complaint) => {
    if (ticket.status === 'Resolved') return 3;
    if (ticket.status === 'In Progress') return 2;
    if (ticket.assignedOfficer || ticket.status === 'Triaged') return 1;
    return 0;
  };

  const steps = [
    { title: 'Received', desc: 'Logged in portal' },
    { title: 'Assigned to Crew', desc: 'Field crew notified' },
    { title: 'Work In Progress', desc: 'Technicians on site' },
    { title: 'Resolved', desc: 'Repairs complete' },
  ];

  return (
    <div className="max-w-2xl mx-auto py-4 px-4 space-y-6">
      
      {/* Header */}
      <div className="text-center space-y-2 py-2">
        <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
          Track Your Ticket Progress
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Enter your reference code to check live dispatch status and estimated repair time.
        </p>
      </div>

      {/* Clean Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            id="tracker-search-input"
            type="text"
            placeholder="Enter Ticket ID (e.g., CMP-1002, CMP-1008)..."
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 rounded-2xl pl-11 pr-4 py-3.5 text-xs text-zinc-900 dark:text-zinc-100 font-mono uppercase placeholder-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 shadow-md transition-all"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-emerald-600/25"
        >
          <span>Check Status</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* Quick Lookup Chips */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-500">
        <span>Try sample tickets:</span>
        {complaints.slice(0, 3).map(c => (
          <button
            key={c.id}
            onClick={() => handleQuickLookup(c.trackingNumber)}
            className="px-3 py-1 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400 font-mono text-[11px] hover:border-emerald-500 shadow-sm"
          >
            #{c.trackingNumber}
          </button>
        ))}
      </div>

      {/* Ticket Result Display */}
      {searchedTicket ? (
        <div className="bg-white dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl transition-colors">
          
          {/* Top Status Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-5 border-b border-zinc-100 dark:border-zinc-800/80">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-base text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800/80">
                  #{searchedTicket.trackingNumber}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  searchedTicket.status === 'Resolved'
                    ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                    : searchedTicket.status === 'In Progress'
                    ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                    : 'bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300'
                }`}>
                  {searchedTicket.status}
                </span>
              </div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mt-2">{searchedTicket.title}</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                <span>{searchedTicket.location.address}</span>
              </p>
            </div>

            {/* Upvote Button */}
            <button
              onClick={() => {
                if (!upvoted) {
                  onUpvote(searchedTicket.id);
                  setUpvoted(true);
                }
              }}
              className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                upvoted
                  ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
                  : 'bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
              }`}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${upvoted ? 'text-emerald-600 dark:text-emerald-400 fill-emerald-600 dark:fill-emerald-400' : ''}`} />
              <span>{searchedTicket.publicUpvotes + (upvoted ? 1 : 0)} Affected</span>
            </button>
          </div>

          {/* 4-Stage Progress Stepper */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Live Resolution Progress
            </h3>

            <div className="grid grid-cols-4 gap-2 relative">
              <div className="absolute top-4 left-6 right-6 h-0.5 bg-zinc-200 dark:bg-zinc-800 -z-0"></div>

              {steps.map((step, idx) => {
                const cur = getStepIndex(searchedTicket);
                const isDone = idx < cur || searchedTicket.status === 'Resolved';
                const isCurrent = idx === cur && searchedTicket.status !== 'Resolved';

                return (
                  <div key={idx} className="flex flex-col items-center text-center relative z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isDone
                        ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                        : isCurrent
                        ? 'bg-amber-500 text-white ring-4 ring-amber-500/20 animate-pulse'
                        : 'bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600'
                    }`}>
                      {isDone ? <CheckCircle2 className="w-4 h-4 stroke-[3]" /> : idx + 1}
                    </div>
                    <span className={`text-xs font-bold mt-2 ${
                      isDone ? 'text-emerald-600 dark:text-emerald-400' : isCurrent ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-400 dark:text-zinc-500'
                    }`}>
                      {step.title}
                    </span>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500 hidden sm:block">
                      {step.desc}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clean Summary Card */}
          <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 space-y-3 text-xs">
            <div className="flex justify-between items-center text-zinc-700 dark:text-zinc-300">
              <span className="text-zinc-500 dark:text-zinc-400">Assigned Team:</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {searchedTicket.departmentId.replace('dept-', '').toUpperCase()} Department
              </span>
            </div>
            <div className="flex justify-between items-center text-zinc-700 dark:text-zinc-300">
              <span className="text-zinc-500 dark:text-zinc-400">Field Crew Lead:</span>
              <span>{searchedTicket.assignedOfficer || 'Municipal Field Technicians'}</span>
            </div>
            <div className="flex justify-between items-center text-zinc-700 dark:text-zinc-300">
              <span className="text-zinc-500 dark:text-zinc-400">Target Resolution:</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-300">
                {searchedTicket.priority === 'Critical' ? 'Within 4 Hours (Emergency Dispatch)' : 'Within 24-48 Hours'}
              </span>
            </div>
          </div>

        </div>
      ) : (
        <div className="p-8 text-center bg-white dark:bg-zinc-900/60 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs">
          No complaint ticket found matching "{searchId}". Please verify the code and try again.
        </div>
      )}

    </div>
  );
};
