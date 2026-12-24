import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import sql from '../db.js';
import { hashPassword, comparePassword } from '../utils/hash.js';

const router = Router();

// Session duration: 7 days
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * POST /api/auth/signup
 * Citizens only — authority accounts are created via admin panel
 */
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    // Check if email already exists
    const existing = await sql`SELECT id FROM users WHERE email = ${email.toLowerCase().trim()}`;
    if (existing.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await hashPassword(password);

    const result = await sql`
      INSERT INTO users (email, password_hash, name, phone, role)
      VALUES (${email.toLowerCase().trim()}, ${passwordHash}, ${name.trim()}, ${phone || null}, 'citizen')
      RETURNING id, email, name, phone, role, avatar_url, department_id, badge_number, created_at
    `;

    const user = result[0];

    // Create session
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await sql`INSERT INTO sessions (user_id, token, expires_at) VALUES (${user.id}, ${token}, ${expiresAt.toISOString()})`;

    // Set cookie
    res.cookie('resolvex_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_DURATION_MS,
      path: '/'
    });

    return res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        departmentId: user.department_id,
        badgeNumber: user.badge_number,
        avatarUrl: user.avatar_url
      }
    });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * POST /api/auth/signin
 * Both citizens and authorities
 */
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const result = await sql`SELECT * FROM users WHERE email = ${email.toLowerCase().trim()}`;
    if (result.length === 0) {
      return res.status(401).json({ error: 'No account found with this email.' });
    }

    const user = result[0];
    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    // Create session
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await sql`INSERT INTO sessions (user_id, token, expires_at) VALUES (${user.id}, ${token}, ${expiresAt.toISOString()})`;

    // Set cookie
    res.cookie('resolvex_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_DURATION_MS,
      path: '/'
    });

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        departmentId: user.department_id,
        badgeNumber: user.badge_number,
        avatarUrl: user.avatar_url
      }
    });
  } catch (err) {
    console.error('Signin error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * GET /api/auth/me
 * Validate session and return current user
 */
router.get('/me', async (req, res) => {
  try {
    const token = req.cookies?.resolvex_session;
    if (!token) {
      return res.status(401).json({ error: 'Not authenticated.' });
    }

    const sessions = await sql`
      SELECT s.*, u.id as user_id, u.email, u.name, u.phone, u.role, u.department_id, u.badge_number, u.avatar_url
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE s.token = ${token} AND s.expires_at > NOW()
    `;

    if (sessions.length === 0) {
      res.clearCookie('resolvex_session');
      return res.status(401).json({ error: 'Session expired or invalid.' });
    }

    const s = sessions[0];
    return res.json({
      user: {
        id: s.user_id,
        name: s.name,
        email: s.email,
        phone: s.phone,
        role: s.role,
        departmentId: s.department_id,
        badgeNumber: s.badge_number,
        avatarUrl: s.avatar_url
      }
    });
  } catch (err) {
    console.error('Me error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * POST /api/auth/signout
 * Destroy session
 */
router.post('/signout', async (req, res) => {
  try {
    const token = req.cookies?.resolvex_session;
    if (token) {
      await sql`DELETE FROM sessions WHERE token = ${token}`;
    }
    res.clearCookie('resolvex_session');
    return res.json({ success: true });
  } catch (err) {
    console.error('Signout error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
