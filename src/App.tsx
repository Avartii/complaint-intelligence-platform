import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Navbar, NavTab, AppMode } from './components/layout/Navbar';
import { OverviewKPIs } from './components/dashboard/OverviewKPIs';
import { DuplicateClusterView } from './components/dashboard/DuplicateClusterView';
import { ComplaintTable } from './components/dashboard/ComplaintTable';
import { TicketDetailModal } from './components/dashboard/TicketDetailModal';
import { ComplaintForm } from './components/citizen/ComplaintForm';
import { TicketTracker } from './components/citizen/TicketTracker';
import { AuthModal } from './components/auth/AuthModal';
import { AboutPlatformModal } from './components/common/AboutPlatformModal';
import { UserHistoryModal } from './components/citizen/UserHistoryModal';
import { AdminPanel } from './components/admin/AdminPanel';
import { 
  INITIAL_COMPLAINTS, 
  INITIAL_DEPARTMENTS, 
  INITIAL_HOTSPOTS 
} from './data/mockComplaints';
import { Complaint, TicketStatus, DepartmentId, UserProfile } from './types';
import { analyzeComplaintNLP, calculateSLADeadline } from './services/aiEngine';
import { getMe, signOut as apiSignOut } from './services/authApi';
import { Sparkles, HelpCircle, ShieldCheck, LogIn, UserPlus, KeyRound } from 'lucide-react';

// Leaflet and Recharts are large, so load them only when an officer opens these tabs
const HotspotMap = lazy(() =>
  import('./components/dashboard/HotspotMap').then((m) => ({ default: m.HotspotMap }))
);
const DepartmentAnalytics = lazy(() =>
  import('./components/dashboard/DepartmentAnalytics').then((m) => ({ default: m.DepartmentAnalytics }))
);
const tabFallback = <p className="p-6 text-sm text-zinc-500">Loading…</p>;

export function App() {
  // Mode is auto-derived from user role — no manual toggle
  const [currentTab, setCurrentTab] = useState<NavTab>('submit');
  
  // Theme state: dark or light
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('resolvex_theme_v1');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });

  // Current logged in user — null means anonymous
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  // Show admin panel
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Modal open states
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const [complaints, setComplaints] = useState<Complaint[]>(() => {
    const saved = localStorage.getItem('resolvex_complaints_v1');
    return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
  });

  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [hotspots, setHotspots] = useState(INITIAL_HOTSPOTS);

  const [selectedTicket, setSelectedTicket] = useState<Complaint | null>(null);
  const [trackingTicketId, setTrackingTicketId] = useState<string>('CMP-1002');
  const [isSimulatingStream, setIsSimulatingStream] = useState<boolean>(false);
  const [streamNotification, setStreamNotification] = useState<string | null>(null);

  // Derive mode from user role
  const mode: AppMode = currentUser?.role === 'authority' ? 'admin' : 'citizen';

  // Check session on app load
  useEffect(() => {
    const checkSession = async () => {
      try {
        const userData = await getMe();
        if (userData) {
          const user: UserProfile = {
            id: String(userData.id),
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
            role: userData.role,
            departmentId: userData.departmentId as any,
            badgeNumber: userData.badgeNumber,
            avatarUrl: userData.avatarUrl
          };
          setCurrentUser(user);
          // Set initial tab based on role
          if (userData.role === 'authority') {
            setCurrentTab('dashboard');
          } else {
            setCurrentTab('submit');
          }
        }
      } catch (err) {
        // No valid session
        console.log('No active session');
      } finally {
        setIsCheckingSession(false);
      }
    };
    checkSession();
  }, []);

  // Check URL hash for admin panel
  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === '#admin-panel') {
        setShowAdminPanel(true);
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Sync theme to document element class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    localStorage.setItem('resolvex_theme_v1', theme);
  }, [theme]);

  // Sync complaints to local storage
  useEffect(() => {
    localStorage.setItem('resolvex_complaints_v1', JSON.stringify(complaints));
  }, [complaints]);

  const handleToggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setShowAdminPanel(false);
    if (user.role === 'authority') {
      setCurrentTab('dashboard');
    } else {
      setCurrentTab('submit');
    }
  };

  const handleSignOut = async () => {
    try {
      await apiSignOut();
    } catch (err) {
      console.error('Sign out error:', err);
    }
    setCurrentUser(null);
    setCurrentTab('submit');
    setShowAdminPanel(false);
  };

  // Live Stream Simulation
  useEffect(() => {
    if (!isSimulatingStream) return;

    const samplePool = [
      {
        title: 'Burst water pipe flooding alley behind 510 Pine St',
        desc: 'Clean water gushing from underground pipe near Pine St, basement garages flooding.',
        address: '510 Pine Street',
        district: 'Riverfront North',
        lat: 37.7839,
        lng: -122.4169,
        citizen: 'Dennis Ritchie'
      },
      {
        title: 'Fallen tree branch on power wire creating sparks',
        desc: 'Heavy branch snapped on overhead electric line, active sparking and localized blackout.',
        address: '890 Sutter St',
        district: 'Downtown Central',
        lat: 37.7880,
        lng: -122.4180,
        citizen: 'Grace Hopper'
      },
      {
        title: 'Overflowing public dumpster with organic waste smell',
        desc: 'Dumpster has not been emptied for 4 days, birds tearing bags open.',
        address: '1400 Market St',
        district: 'Old Harbor',
        lat: 37.7760,
        lng: -122.4170,
        citizen: 'Linus Torvalds'
      }
    ];

    const timer = setInterval(() => {
      const sample = samplePool[Math.floor(Math.random() * samplePool.length)];
      const newId = `CMP-${Math.floor(1100 + Math.random() * 8800)}`;
      
      const loc = {
        lat: sample.lat + (Math.random() - 0.5) * 0.005,
        lng: sample.lng + (Math.random() - 0.5) * 0.005,
        address: sample.address,
        district: sample.district
      };

      const ai = analyzeComplaintNLP(sample.title, sample.desc, loc, complaints);
      const sla = calculateSLADeadline(ai.urgencyLevel);

      const newTicket: Complaint = {
        id: newId,
        trackingNumber: newId,
        title: sample.title,
        description: sample.desc,
        citizenName: sample.citizen,
        citizenContact: '+1 (555) 321-9988',
        citizenEmail: `${sample.citizen.toLowerCase().replace(' ', '.')}@domain.org`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'Open',
        priority: ai.urgencyLevel,
        departmentId: ai.predictedDepartment,
        location: loc,
        imageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb180c5f7?auto=format&fit=crop&w=600&q=80',
        aiAnalysis: ai,
        slaDeadline: sla,
        isOverdue: false,
        isMasterTicket: false,
        duplicateCount: 0,
        activityLogs: [
          {
            id: `act-${Date.now()}`,
            timestamp: new Date().toISOString(),
            author: 'AI Ingestion Stream',
            action: `Auto-triaged as ${ai.urgencyLevel} priority`
          }
        ],
        publicUpvotes: 1
      };

      setComplaints(prev => [newTicket, ...prev]);
      setStreamNotification(`⚡ New Report: #${newId} "${sample.title.substring(0, 32)}..." (${ai.urgencyLevel})`);

      setTimeout(() => setStreamNotification(null), 4000);
    }, 10000);

    return () => clearInterval(timer);
  }, [isSimulatingStream, complaints]);

  // Handlers
  const handleSelectComplaint = (complaint: Complaint) => {
    setSelectedTicket(complaint);
  };

  const handleUpdateStatus = (id: string, newStatus: TicketStatus, notes?: string) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          status: newStatus,
          updatedAt: new Date().toISOString(),
          activityLogs: [
            ...c.activityLogs,
            {
              id: `act-${Date.now()}`,
              timestamp: new Date().toISOString(),
              author: currentUser ? `${currentUser.name} (${currentUser.role})` : 'Operations Desk',
              action: `Status changed to ${newStatus}`,
              notes
            }
          ]
        };
      }
      return c;
    }));

    if (selectedTicket?.id === id) {
      setSelectedTicket(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const handleReassignDepartment = (id: string, newDept: DepartmentId) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          departmentId: newDept,
          updatedAt: new Date().toISOString(),
          activityLogs: [
            ...c.activityLogs,
            {
              id: `act-${Date.now()}`,
              timestamp: new Date().toISOString(),
              author: currentUser ? currentUser.name : 'Operations Supervisor',
              action: `Reassigned to ${newDept.replace('dept-', '').toUpperCase()} Department`
            }
          ]
        };
      }
      return c;
    }));

    if (selectedTicket?.id === id) {
      setSelectedTicket(prev => prev ? { ...prev, departmentId: newDept } : null);
    }
  };

  const handleMergeTicket = (childId: string, masterId: string) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === childId) {
        return {
          ...c,
          status: 'Merged',
          parentTicketId: masterId,
          updatedAt: new Date().toISOString(),
          activityLogs: [
            ...c.activityLogs,
            {
              id: `act-${Date.now()}`,
              timestamp: new Date().toISOString(),
              author: 'AI Duplicate Cluster Engine',
              action: `Merged as duplicate into Master Ticket #${masterId}`
            }
          ]
        };
      }
      if (c.id === masterId) {
        return {
          ...c,
          isMasterTicket: true,
          duplicateCount: (c.duplicateCount || 0) + 1,
          childDuplicateIds: [...(c.childDuplicateIds || []), childId]
        };
      }
      return c;
    }));

    if (selectedTicket?.id === childId) {
      setSelectedTicket(null);
    }
  };

  const handleBatchResolveCluster = (masterId: string, resolutionNote: string) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === masterId || c.parentTicketId === masterId) {
        return {
          ...c,
          status: 'Resolved',
          updatedAt: new Date().toISOString(),
          activityLogs: [
            ...c.activityLogs,
            {
              id: `act-${Date.now()}`,
              timestamp: new Date().toISOString(),
              author: currentUser ? currentUser.name : 'Cluster Commander',
              action: `Batch resolved cluster: ${resolutionNote}`
            }
          ]
        };
      }
      return c;
    }));
  };

  const handleUpvote = (ticketId: string) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === ticketId) {
        return { ...c, publicUpvotes: (c.publicUpvotes || 0) + 1 };
      }
      return c;
    }));
  };

  const openTickets = complaints.filter(c => c.status === 'Open' || c.status === 'Triaged').length;
  const criticalCount = complaints.filter(c => c.priority === 'Critical' && c.status !== 'Resolved').length;
  const duplicateCount = complaints.filter(c => c.status === 'Merged' || c.aiAnalysis.isPotentialDuplicate).length;

  // ---- Loading State ----
  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-500/30 text-white mx-auto animate-pulse">
            <ShieldCheck className="w-7 h-7 stroke-[2.5]" />
          </div>
          <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Loading RESOLVEX...</p>
        </div>
      </div>
    );
  }

  // ---- Admin Panel (hash route #admin-panel) ----
  if (showAdminPanel) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors duration-200">
        <div className="max-w-4xl mx-auto p-4 sm:p-6">
          <AdminPanel onBack={() => {
            setShowAdminPanel(false);
            window.location.hash = '';
          }} />
        </div>
      </div>
    );
  }

  // ---- Anonymous: Show Auth Landing Page ----
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200">
        
        {/* Minimal Header */}
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-950/85 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white">
                <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <span className="font-extrabold tracking-tight text-lg text-zinc-900 dark:text-white">
                  RESOLV<span className="text-emerald-600 dark:text-emerald-400">EX</span>
                </span>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden sm:block">Intelligent Civic Incident Management</p>
              </div>
            </div>
            <button
              onClick={handleToggleTheme}
              className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all shadow-sm"
            >
              {theme === 'dark' ? (
                <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
              ) : (
                <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
              )}
            </button>
          </div>
        </header>

        {/* Landing Page */}
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-lg w-full space-y-8">
            
            {/* Hero */}
            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-500/30 text-white mx-auto">
                <ShieldCheck className="w-8 h-8 stroke-[2.5]" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Welcome to RESOLV<span className="text-emerald-600 dark:text-emerald-400">EX</span>
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                AI-powered civic complaint management. Report infrastructure issues, track resolutions, and help build a better city.
              </p>
            </div>

            {/* Action Cards */}
            <div className="grid gap-3">
              <button
                onClick={() => setIsAuthOpen(true)}
                className="w-full p-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-600/25 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <LogIn className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <span className="font-bold text-sm block">Sign In</span>
                    <span className="text-emerald-100 text-xs">Access your citizen or authority dashboard</span>
                  </div>
                </div>
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>

              <button
                onClick={() => {
                  setIsAuthOpen(true);
                }}
                className="w-full p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99] hover:border-emerald-400 dark:hover:border-emerald-600 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                    <UserPlus className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="text-left">
                    <span className="font-bold text-sm block">Create Citizen Account</span>
                    <span className="text-zinc-500 dark:text-zinc-400 text-xs">Sign up to report issues in your area</span>
                  </div>
                </div>
                <svg className="w-5 h-5 text-zinc-400 group-hover:translate-x-1 group-hover:text-emerald-500 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
            </div>

            {/* Admin Panel Link */}
            <div className="text-center">
              <button
                onClick={() => {
                  window.location.hash = 'admin-panel';
                  setShowAdminPanel(true);
                }}
                className="text-[11px] text-zinc-400 dark:text-zinc-600 hover:text-amber-500 dark:hover:text-amber-400 font-medium transition-colors flex items-center gap-1 mx-auto"
              >
                <KeyRound className="w-3 h-3" />
                Admin Panel
              </button>
            </div>
          </div>
        </main>

        {/* Auth Modal */}
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onLoginSuccess={handleLoginSuccess}
          theme={theme}
        />
      </div>
    );
  }

  // ---- Authenticated: Full App ----
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200 selection:bg-emerald-500/20 selection:text-emerald-700 dark:selection:text-emerald-300">
      
      {/* Top Navbar */}
      <Navbar
        mode={mode}
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        openTicketsCount={openTickets}
        criticalCount={criticalCount}
        duplicateCount={duplicateCount}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenUserHistory={() => setIsHistoryOpen(true)}
      />

      {/* Stream Notification Toast */}
      {streamNotification && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-900/90 text-emerald-100 border border-emerald-500/50 px-4 py-2.5 rounded-2xl shadow-2xl backdrop-blur-md text-xs font-mono flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{streamNotification}</span>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
        
        {/* Citizen Mode: Submit */}
        {mode === 'citizen' && currentTab === 'submit' && (
          <ComplaintForm
            existingComplaints={complaints}
            currentUser={currentUser}
            onSubmitSuccess={(newC) => {
              setComplaints(prev => [newC, ...prev]);
            }}
            onTrackSubmittedTicket={(ticketId) => {
              setTrackingTicketId(ticketId);
              setCurrentTab('track');
            }}
          />
        )}

        {/* Citizen Mode: Track */}
        {mode === 'citizen' && currentTab === 'track' && (
          <TicketTracker
            complaints={complaints}
            initialTicketId={trackingTicketId}
            onUpvote={handleUpvote}
          />
        )}

        {/* Admin Mode: Dashboard / Queue */}
        {mode === 'admin' && currentTab === 'dashboard' && (
          <div className="space-y-6">
            <OverviewKPIs
              complaints={complaints}
              hotspots={hotspots}
              onNavigateTab={(tab) => setCurrentTab(tab as NavTab)}
            />

            <ComplaintTable
              complaints={complaints}
              onSelectComplaint={handleSelectComplaint}
              onQuickUpdateStatus={handleUpdateStatus}
            />
          </div>
        )}

        {/* Admin Mode: Hotspots */}
        {mode === 'admin' && currentTab === 'hotspots' && (
          <Suspense fallback={tabFallback}>
          <HotspotMap
            complaints={complaints}
            hotspots={hotspots}
            onSelectComplaint={handleSelectComplaint}
            theme={theme}
          />
          </Suspense>
        )}

        {/* Admin Mode: Duplicates */}
        {mode === 'admin' && currentTab === 'duplicates' && (
          <DuplicateClusterView
            complaints={complaints}
            onSelectComplaint={handleSelectComplaint}
            onBatchResolveCluster={handleBatchResolveCluster}
          />
        )}

        {/* Admin Mode: Analytics */}
        {mode === 'admin' && currentTab === 'analytics' && (
          <Suspense fallback={tabFallback}>
          <DepartmentAnalytics
            complaints={complaints}
            departments={departments}
            theme={theme}
          />
          </Suspense>
        )}

      </main>

      {/* Ticket Details Workbench Modal */}
      <TicketDetailModal
        complaint={selectedTicket}
        allComplaints={complaints}
        onClose={() => setSelectedTicket(null)}
        onUpdateStatus={handleUpdateStatus}
        onReassignDepartment={handleReassignDepartment}
        onMergeTicket={handleMergeTicket}
      />

      {/* Sign In / Sign Up Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        theme={theme}
      />

      {/* About & How It Works Modal */}
      <AboutPlatformModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        theme={theme}
      />

      {/* Logged in User Profile & Complaint History Modal */}
      <UserHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        user={currentUser}
        complaints={complaints}
        onTrackTicket={(id) => {
          setTrackingTicketId(id);
          setCurrentTab('track');
        }}
        onSignOut={handleSignOut}
      />

      {/* Minimal Clean Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-900/80 py-5 px-6 text-center text-xs text-zinc-500 dark:text-zinc-600 transition-colors flex flex-col sm:flex-row items-center justify-between max-w-6xl mx-auto w-full gap-2">
        <span>RESOLVEX • Fast, Intelligent Civic Incident Resolution &amp; Analytics</span>
        <div className="flex items-center gap-4 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
          <button onClick={() => setIsAboutOpen(true)} className="hover:underline">
            How It Works
          </button>
          <span>•</span>
          <button onClick={() => {
            window.location.hash = 'admin-panel';
            setShowAdminPanel(true);
          }} className="hover:underline text-zinc-400 dark:text-zinc-600 hover:text-amber-500 dark:hover:text-amber-400 flex items-center gap-1">
            <KeyRound className="w-3 h-3" />
            Admin
          </button>
        </div>
      </footer>

    </div>
  );
}
