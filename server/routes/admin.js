import { timingSafeEqual, createHash } from 'node:crypto';
import { Router } from 'express';
import sql from '../db.js';
import { hashPassword } from '../utils/hash.js';
import dotenv from 'dotenv';

dotenv.config();

const router = Router();

// There is no default on purpose: without this variable the admin API stays locked.
const ADMIN_PASSWORD = process.env.ADMIN_PANEL_PASSWORD;

const digest = (value) => createHash('sha256').update(String(value)).digest();

/**
 * Middleware: verify admin panel password from header
 */
function requireAdminPassword(req, res, next) {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Admin panel is not configured. Set ADMIN_PANEL_PASSWORD.' });
  }
  const provided = req.headers['x-admin-password'];
  if (!provided || !timingSafeEqual(digest(provided), digest(ADMIN_PASSWORD))) {
    return res.status(403).json({ error: 'Invalid admin panel password.' });
  }
  next();
}

/**
 * POST /api/admin/add-authority
 * Create an authority account (officer/department staff)
 */
router.post('/add-authority', requireAdminPassword, async (req, res) => {
  try {
    const { name, email, password, departmentId, badgeNumber, phone } = req.body;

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
      INSERT INTO users (email, password_hash, name, phone, role, department_id, badge_number)
      VALUES (
        ${email.toLowerCase().trim()},
        ${passwordHash},
        ${name.trim()},
        ${phone || null},
        'authority',
        ${departmentId || null},
        ${badgeNumber || null}
      )
      RETURNING id, email, name, phone, role, department_id, badge_number, created_at
    `;

    const user = result[0];
    return res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        departmentId: user.department_id,
        badgeNumber: user.badge_number,
        createdAt: user.created_at
      }
    });
  } catch (err) {
    console.error('Add authority error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * GET /api/admin/authorities
 * List all authority accounts
 */
router.get('/authorities', requireAdminPassword, async (req, res) => {
  try {
    const result = await sql`
      SELECT id, email, name, phone, role, department_id, badge_number, created_at
      FROM users
      WHERE role = 'authority'
      ORDER BY created_at DESC
    `;

    return res.json({
      authorities: result.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role,
        departmentId: u.department_id,
        badgeNumber: u.badge_number,
        createdAt: u.created_at
      }))
    });
  } catch (err) {
    console.error('List authorities error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * DELETE /api/admin/authorities/:id
 * Remove an authority account
 */
router.delete('/authorities/:id', requireAdminPassword, async (req, res) => {
  try {
    const { id } = req.params;

    // Delete sessions first, then user
    await sql`DELETE FROM sessions WHERE user_id = ${parseInt(id)}`;
    const result = await sql`DELETE FROM users WHERE id = ${parseInt(id)} AND role = 'authority' RETURNING id`;

    if (result.length === 0) {
      return res.status(404).json({ error: 'Authority account not found.' });
    }

    return res.json({ success: true, deletedId: parseInt(id) });
  } catch (err) {
    console.error('Delete authority error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
