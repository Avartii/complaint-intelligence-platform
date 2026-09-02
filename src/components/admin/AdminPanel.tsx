import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  UserPlus, 
  Trash2, 
  Building2, 
  Mail, 
  User, 
  Phone, 
  BadgeCheck,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Users
} from 'lucide-react';
import { DepartmentId } from '../../types';
import { adminAddAuthority, adminListAuthorities, adminRemoveAuthority } from '../../services/authApi';

interface AuthorityUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: string;
  departmentId?: string;
  badgeNumber?: string;
  createdAt?: string;
}

interface AdminPanelProps {
  onBack: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBack }) => {
  // Password gate
  const [adminPassword, setAdminPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Authority management
  const [authorities, setAuthorities] = useState<AuthorityUser[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);

  // Add form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newDepartmentId, setNewDepartmentId] = useState<DepartmentId>('dept-water');
  const [newBadgeNumber, setNewBadgeNumber] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState('');
  const [addSuccess, setAddSuccess] = useState('');

  // Delete
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setIsLoadingList(true);

    try {
      const list = await adminListAuthorities(adminPassword);
      setAuthorities(list);
      setIsAuthenticated(true);
    } catch (err: any) {
      setPasswordError(err.message || 'Invalid admin password.');
    } finally {
      setIsLoadingList(false);
    }
  };

  const loadAuthorities = async () => {
    setIsLoadingList(true);
    try {
      const list = await adminListAuthorities(adminPassword);
      setAuthorities(list);
    } catch (err: any) {
      console.error('Failed to load authorities:', err);
    } finally {
      setIsLoadingList(false);
    }
  };

  const handleAddAuthority = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    setAddSuccess('');

    if (!newName.trim() || !newEmail.trim() || !newPassword.trim()) {
      setAddError('Name, email, and password are required.');
      return;
    }

    if (newPassword.length < 6) {
      setAddError('Password must be at least 6 characters.');
      return;
    }

    setIsAdding(true);

    try {
      await adminAddAuthority(adminPassword, {
        name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        phone: newPhone.trim() || undefined,
        departmentId: newDepartmentId,
        badgeNumber: newBadgeNumber.trim() || undefined
      });

      setAddSuccess(`Authority account "${newEmail.trim()}" created successfully!`);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewPhone('');
      setNewBadgeNumber('');
      setShowAddForm(false);
      loadAuthorities();
    } catch (err: any) {
      setAddError(err.message || 'Failed to add authority.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to remove this authority account? This action cannot be undone.')) return;

    setDeletingId(id);
    try {
      await adminRemoveAuthority(adminPassword, id);
      setAuthorities(prev => prev.filter(a => a.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete authority.');
    } finally {
      setDeletingId(null);
    }
  };

  const getDeptName = (deptId?: string) => {
    const map: Record<string, string> = {
      'dept-water': 'Water & Sewage',
      'dept-power': 'Power Grid',
      'dept-infra': 'Roads & Infra',
      'dept-sanitation': 'Sanitation',
      'dept-transit': 'Traffic & Transit',
      'dept-safety': 'Public Safety',
      'dept-finance': 'Finance'
    };
    return deptId ? map[deptId] || deptId : 'Unassigned';
  };

  // ---- Password Gate ----
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto mt-16">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden">
          
          <div className="px-6 py-5 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center gap-3">
            <button onClick={onBack} className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-zinc-950 shadow-md">
              <KeyRound className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">Admin Panel Access</h3>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Enter the admin password to continue</p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
            {passwordError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px] font-medium flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                {passwordError}
              </div>
            )}

            <div>
              <label className="text-zinc-700 dark:text-zinc-300 font-bold text-xs block mb-1">Admin Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="Enter admin panel password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoadingList}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 transition-all disabled:opacity-50"
            >
              {isLoadingList ? 'Verifying...' : 'Access Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ---- Admin Panel (Authenticated) ----
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-amber-500/20">
            <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="font-extrabold text-lg text-zinc-900 dark:text-white">Authority Account Manager</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Add, view, and remove officer/authority accounts</p>
          </div>
        </div>

        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setAddError('');
            setAddSuccess('');
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Add Authority
        </button>
      </div>

      {/* Success Message */}
      {addSuccess && (
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {addSuccess}
        </div>
      )}

      {/* Add Authority Form */}
      {showAddForm && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-lg">
          <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-emerald-500" />
            New Authority Account
          </h3>

          {addError && (
            <div className="mb-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px] font-medium">
              {addError}
            </div>
          )}

          <form onSubmit={handleAddAuthority} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="text-zinc-600 dark:text-zinc-400 font-bold block mb-1">Full Name *</label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Officer name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl pl-8 pr-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-zinc-600 dark:text-zinc-400 font-bold block mb-1">Email *</label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="officer@municipal.gov"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl pl-8 pr-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-zinc-600 dark:text-zinc-400 font-bold block mb-1">Password *</label>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="Min 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl pl-8 pr-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-zinc-600 dark:text-zinc-400 font-bold block mb-1">Phone</label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl pl-8 pr-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-zinc-600 dark:text-zinc-400 font-bold block mb-1">Department</label>
              <div className="relative">
                <Building2 className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <select
                  value={newDepartmentId}
                  onChange={(e) => setNewDepartmentId(e.target.value as DepartmentId)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl pl-8 pr-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="dept-water">Water & Sewage</option>
                  <option value="dept-power">Power Grid</option>
                  <option value="dept-infra">Roads & Infra</option>
                  <option value="dept-sanitation">Sanitation</option>
                  <option value="dept-transit">Traffic & Transit</option>
                  <option value="dept-safety">Public Safety</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-zinc-600 dark:text-zinc-400 font-bold block mb-1">Badge ID</label>
              <div className="relative">
                <BadgeCheck className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. WTR-801"
                  value={newBadgeNumber}
                  onChange={(e) => setNewBadgeNumber(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl pl-8 pr-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="sm:col-span-2 flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={isAdding}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50"
              >
                {isAdding ? 'Creating...' : 'Create Authority Account'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold rounded-xl text-xs hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Authority Accounts Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              Authority Accounts ({authorities.length})
            </span>
          </div>
          <button
            onClick={loadAuthorities}
            disabled={isLoadingList}
            className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            {isLoadingList ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {authorities.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="w-10 h-10 text-zinc-300 dark:text-zinc-700 mx-auto mb-3" />
            <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">No authority accounts yet</p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Click "Add Authority" to create one</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {authorities.map((auth) => (
              <div key={auth.id} className="px-5 py-3 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-all group">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                    {auth.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">{auth.name}</span>
                      {auth.badgeNumber && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                          {auth.badgeNumber}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span className="truncate">{auth.email}</span>
                      <span>•</span>
                      <span className="text-sky-600 dark:text-sky-400 font-semibold">{getDeptName(auth.departmentId)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(auth.id)}
                  disabled={deletingId === auth.id}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-all disabled:opacity-50"
                  title="Remove authority account"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
