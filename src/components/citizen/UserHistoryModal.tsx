import React from 'react';
import { 
  X, 
  User, 
  FileText, 
  Bell, 
  LogOut, 
  ShieldCheck, 
  ExternalLink, 
  Clock, 
  CheckCircle2, 
  MapPin,
  Building2
} from 'lucide-react';
import { UserProfile, Complaint } from '../../types';

interface UserHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
  complaints: Complaint[];
  onTrackTicket: (ticketId: string) => void;
  onSignOut: () => void;
}

export const UserHistoryModal: React.FC<UserHistoryModalProps> = ({
  isOpen,
  onClose,
  user,
  complaints,
  onTrackTicket,
  onSignOut
}) => {
  if (!isOpen || !user) return null;

  // Filter complaints associated with this user
  const userComplaints = complaints.filter(c => 
    (user.filedTicketIds && user.filedTicketIds.includes(c.id)) ||
    c.citizenEmail.toLowerCase() === user.email.toLowerCase() ||
    c.citizenName.toLowerCase() === user.name.toLowerCase()
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col transition-all">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-950/80 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-2xl object-cover border border-zinc-200 dark:border-zinc-700 shadow-sm" />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-zinc-950 flex items-center justify-center font-bold">
                {user.name.charAt(0)}
              </div>
            )}
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">{user.name}</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {user.role === 'citizen' ? 'Verified City Resident' : `${user.departmentId?.replace('dept-', '').toUpperCase() || ''} Authority Officer`}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          
          {/* User Meta Card */}
          <div className="bg-zinc-50 dark:bg-zinc-950/80 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800/80 space-y-2 text-zinc-600 dark:text-zinc-400">
            <div className="flex justify-between">
              <span className="font-medium">Email:</span>
              <span className="text-zinc-900 dark:text-zinc-100 font-semibold">{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex justify-between">
                <span className="font-medium">Phone:</span>
                <span className="text-zinc-900 dark:text-zinc-100 font-semibold">{user.phone}</span>
              </div>
            )}
            {user.badgeNumber && (
              <div className="flex justify-between">
                <span className="font-medium">Official Badge ID:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">{user.badgeNumber}</span>
              </div>
            )}
          </div>

          {/* Filed Complaints History */}
          <div className="space-y-3">
            <h4 className="font-bold text-zinc-900 dark:text-zinc-100 text-xs uppercase tracking-wider flex items-center justify-between">
              <span>My Filed Reports ({userComplaints.length})</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">Live Sync</span>
            </h4>

            {userComplaints.length === 0 ? (
              <div className="p-6 text-center bg-zinc-50 dark:bg-zinc-950/40 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-zinc-400">
                You haven't filed any complaints yet in this session.
              </div>
            ) : (
              <div className="space-y-2.5">
                {userComplaints.map(c => (
                  <div
                    key={c.id}
                    className="p-3.5 bg-white dark:bg-zinc-950/60 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 hover:border-emerald-400 transition-all shadow-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-sky-600 dark:text-sky-400">#{c.trackingNumber}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          c.status === 'Resolved' 
                            ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' 
                            : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                        }`}>
                          {c.status}
                        </span>
                      </div>
                      <h5 className="font-bold text-zinc-800 dark:text-zinc-200 text-xs line-clamp-1">{c.title}</h5>
                      <p className="text-[10px] text-zinc-400">📍 {c.location.address}</p>
                    </div>

                    <button
                      onClick={() => {
                        onTrackTicket(c.trackingNumber);
                        onClose();
                      }}
                      className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-500 hover:text-white rounded-xl text-[11px] font-bold transition-colors whitespace-nowrap"
                    >
                      Track
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Footer with Sign Out */}
        <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 flex items-center justify-between flex-shrink-0">
          <button
            onClick={() => {
              onSignOut();
              onClose();
            }}
            className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-xl"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
