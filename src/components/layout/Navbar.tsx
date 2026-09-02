import React from 'react';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  MapPin, 
  Layers, 
  BarChart3, 
  Sun, 
  Moon, 
  HelpCircle,
  LogIn,
  FileText,
  Search
} from 'lucide-react';
import { UserProfile } from '../../types';

export type AppMode = 'citizen' | 'admin';
export type NavTab = 'submit' | 'track' | 'dashboard' | 'hotspots' | 'duplicates' | 'analytics';

interface NavbarProps {
  mode: AppMode;
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  openTicketsCount: number;
  criticalCount: number;
  duplicateCount: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
  onOpenAbout: () => void;
  onOpenUserHistory: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  mode,
  currentTab,
  onSelectTab,
  openTicketsCount,
  criticalCount,
  duplicateCount,
  theme,
  onToggleTheme,
  currentUser,
  onOpenAuth,
  onOpenAbout,
  onOpenUserHistory
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-950/85 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white group-hover:scale-105 transition-all">
              <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-lg text-zinc-900 dark:text-white font-sans">
                  RESOLV<span className="text-emerald-600 dark:text-emerald-400">EX</span>
                </span>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                  AI v2.4
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden sm:block">Intelligent Civic Incident Management</p>
            </div>
          </div>

          {/* Citizen Tabs (inline in header for citizen mode) */}
          {mode === 'citizen' && currentUser && (
            <div className="flex items-center bg-zinc-100 dark:bg-zinc-900/90 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-inner">
              <button
                onClick={() => onSelectTab('submit')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  currentTab === 'submit'
                    ? 'bg-white dark:bg-emerald-500 text-emerald-700 dark:text-zinc-950 shadow-sm border border-zinc-200/60 dark:border-transparent font-bold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Report Issue</span>
              </button>

              <button
                onClick={() => onSelectTab('track')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  currentTab === 'track'
                    ? 'bg-white dark:bg-emerald-500 text-emerald-700 dark:text-zinc-950 shadow-sm border border-zinc-200/60 dark:border-transparent font-bold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Track Ticket</span>
              </button>
            </div>
          )}

          {/* Right Action / Auth / Theme Toggle */}
          <div className="flex items-center gap-2">
            
            {/* How It Works / About Button */}
            <button
              id="about-platform-btn"
              onClick={onOpenAbout}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-zinc-200 dark:border-zinc-800 transition-all"
            >
              <HelpCircle className="w-3.5 h-3.5 text-emerald-500" />
              <span>How It Works</span>
            </button>

            {/* Dark / Light Theme Toggle */}
            <button
              id="theme-toggle-btn"
              onClick={onToggleTheme}
              aria-label="Toggle Dark/Light Mode"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all shadow-sm"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" />
              )}
            </button>

            {/* Auth / Profile Avatar Button */}
            {currentUser ? (
              <button
                id="user-profile-btn"
                onClick={onOpenUserHistory}
                className="flex items-center gap-2 p-1.5 pr-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition-all shadow-sm group"
              >
                {currentUser.avatarUrl ? (
                  <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-7 h-7 rounded-xl object-cover" />
                ) : (
                  <div className="w-7 h-7 rounded-xl bg-emerald-500 text-zinc-950 flex items-center justify-center font-bold text-xs">
                    {currentUser.name.charAt(0)}
                  </div>
                )}
                <div className="text-left">
                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 max-w-[90px] truncate block">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <span className="text-[9px] font-mono text-zinc-400 uppercase">
                    {currentUser.role}
                  </span>
                </div>
              </button>
            ) : (
              <button
                id="sign-in-btn"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

          </div>

        </div>

        {/* Admin Secondary Nav Bar */}
        {mode === 'admin' && currentUser && (
          <div className="flex items-center gap-1.5 py-2.5 border-t border-zinc-200 dark:border-zinc-900 overflow-x-auto text-xs">
            <button
              onClick={() => onSelectTab('dashboard')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                currentTab === 'dashboard'
                  ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-sm font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              <span>Operations Queue ({openTicketsCount})</span>
            </button>

            <button
              onClick={() => onSelectTab('hotspots')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                currentTab === 'hotspots'
                  ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-sm font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Geospatial Hotspots Map</span>
              {criticalCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-rose-500/20 text-rose-600 dark:text-rose-300 font-bold">
                  {criticalCount} Critical
                </span>
              )}
            </button>

            <button
              onClick={() => onSelectTab('duplicates')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                currentTab === 'duplicates'
                  ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-sm font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
              <span>Duplicate Clusters</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-sky-500/20 text-sky-600 dark:text-sky-300 font-bold">
                {duplicateCount}
              </span>
            </button>

            <button
              onClick={() => onSelectTab('analytics')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all ${
                currentTab === 'analytics'
                  ? 'bg-zinc-900 dark:bg-zinc-800 text-white shadow-sm font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-violet-500 dark:text-violet-400" />
              <span>SLA &amp; Analytics Hub</span>
            </button>
          </div>
        )}

      </div>
    </header>
  );
};
