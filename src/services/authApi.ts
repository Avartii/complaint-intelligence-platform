const API_BASE = 'http://localhost:3001/api';

interface UserData {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'citizen' | 'authority';
  departmentId?: string;
  badgeNumber?: string;
  avatarUrl?: string;
}

interface AuthResponse {
  user: UserData;
}

interface AuthError {
  error: string;
}

/**
 * Sign up a new citizen account
 */
export async function signUp(data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<UserData> {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data)
  });

  const json = await res.json();
  if (!res.ok) throw new Error((json as AuthError).error || 'Sign up failed.');
  return (json as AuthResponse).user;
}

/**
 * Sign in with email and password (both citizen and authority)
 */
export async function signIn(data: {
  email: string;
  password: string;
}): Promise<UserData> {
  const res = await fetch(`${API_BASE}/auth/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data)
  });

  const json = await res.json();
  if (!res.ok) throw new Error((json as AuthError).error || 'Sign in failed.');
  return (json as AuthResponse).user;
}

/**
 * Get current user from session cookie
 */
export async function getMe(): Promise<UserData | null> {
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      credentials: 'include'
    });

    if (!res.ok) return null;
    const json = await res.json() as AuthResponse;
    return json.user;
  } catch {
    return null;
  }
}

/**
 * Sign out — destroy session
 */
export async function signOut(): Promise<void> {
  await fetch(`${API_BASE}/auth/signout`, {
    method: 'POST',
    credentials: 'include'
  });
}

// ============== Admin Panel API ==============

/**
 * Add a new authority account (requires admin password)
 */
export async function adminAddAuthority(
  adminPassword: string,
  data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    departmentId?: string;
    badgeNumber?: string;
  }
): Promise<UserData> {
  const res = await fetch(`${API_BASE}/admin/add-authority`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-password': adminPassword
    },
    credentials: 'include',
    body: JSON.stringify(data)
  });

  const json = await res.json();
  if (!res.ok) throw new Error((json as AuthError).error || 'Failed to add authority.');
  return (json as AuthResponse).user;
}

/**
 * List all authority accounts (requires admin password)
 */
export async function adminListAuthorities(
  adminPassword: string
): Promise<UserData[]> {
  const res = await fetch(`${API_BASE}/admin/authorities`, {
    headers: { 'x-admin-password': adminPassword },
    credentials: 'include'
  });

  const json = await res.json();
  if (!res.ok) throw new Error((json as AuthError).error || 'Failed to list authorities.');
  return (json as { authorities: UserData[] }).authorities;
}

/**
 * Remove an authority account (requires admin password)
 */
export async function adminRemoveAuthority(
  adminPassword: string,
  id: number
): Promise<void> {
  const res = await fetch(`${API_BASE}/admin/authorities/${id}`, {
    method: 'DELETE',
    headers: { 'x-admin-password': adminPassword },
    credentials: 'include'
  });

  const json = await res.json();
  if (!res.ok) throw new Error((json as AuthError).error || 'Failed to remove authority.');
}
