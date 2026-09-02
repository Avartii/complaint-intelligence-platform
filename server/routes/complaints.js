import { Router } from 'express';
import { sendComplaintAcknowledgment } from '../utils/email.js';

const router = Router();

/**
 * POST /api/complaints/notify
 * Send acknowledgment email to citizen after filing a complaint
 */
router.post('/notify', async (req, res) => {
  try {
    const { email, name, ticketId, title, priority, department } = req.body;

    if (!email || !name || !ticketId || !title || !priority || !department) {
      return res.status(400).json({ error: 'All complaint parameters are required for notification.' });
    }

    const emailResult = await sendComplaintAcknowledgment({
      email,
      name,
      ticketId,
      title,
      priority,
      department
    });

    return res.json({
      success: emailResult.success,
      previewUrl: emailResult.previewUrl || null,
      error: emailResult.error || null
    });
  } catch (err) {
    console.error('Complaint notify route error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

export default router;
