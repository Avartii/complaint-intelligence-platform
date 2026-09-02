import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

let transporter = null;

async function getTransporter() {
  if (transporter) return transporter;

  // Use custom SMTP settings if defined in .env
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    console.log('📧 Nodemailer: Using SMTP credentials from .env');
    return transporter;
  }

  // Fallback: Create a free Ethereal SMTP test account on the fly
  console.log('🔄 Nodemailer: No credentials found. Creating sandbox test email account...');
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log(`  ✅ Sandbox account created: ${testAccount.user}`);
    
    // Store credentials in process environment so they can be reused during this run
    process.env.ETHEREAL_USER = testAccount.user;
    process.env.ETHEREAL_PASS = testAccount.pass;
    
    return transporter;
  } catch (err) {
    console.error('❌ Failed to create Ethereal SMTP account. Falling back to terminal logs.');
    // Simulated logger fallback
    transporter = {
      sendMail: async (options) => {
        console.log('\n----------------------------------------');
        console.log('✉️   [SIMULATED EMAIL NOTIFICATION]');
        console.log(`To:      ${options.to}`);
        console.log(`Subject: ${options.subject}`);
        console.log(`Message:\n${options.text}`);
        console.log('----------------------------------------\n');
        return { messageId: 'simulated-id', simulated: true };
      }
    };
    return transporter;
  }
}

/**
 * Send acknowledgment email to citizen
 */
export async function sendComplaintAcknowledgment({ email, name, ticketId, title, priority, department }) {
  try {
    const activeTransporter = await getTransporter();

    const subject = `RESOLVEX: Complaint Acknowledgment - Ticket #${ticketId}`;
    
    const text = `Hello ${name},

Thank you for reporting the issue to RESOLVEX. We have successfully received your report.

Here are the details of your ticket:
------------------------------------------
Ticket ID:      #${ticketId}
Issue:          ${title}
Department:     ${department.replace('dept-', '').toUpperCase()} Department
Priority:       ${priority}
------------------------------------------

Our team has been dispatched and is working on resolving this issue within our service level agreement (SLA) timeline. You can check the live status of your ticket at any time by signing in to the RESOLVEX platform and typing #${ticketId} in the "Track Ticket" portal.

Best regards,
RESOLVEX City Care Team`;

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e4e4e7; rounded: 12px;">
        <h2 style="color: #059669; margin-top: 0;">RESOLVEX Acknowledgment</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Thank you for reporting the issue to RESOLVEX. We have successfully received your report.</p>
        
        <div style="background-color: #f4f4f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h4 style="margin: 0 0 10px 0; color: #18181b;">Ticket Details:</h4>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 4px 0; color: #71717a;">Ticket ID:</td>
              <td style="padding: 4px 0; font-family: monospace; font-weight: bold; color: #2563eb;">#${ticketId}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #71717a;">Issue:</td>
              <td style="padding: 4px 0; font-weight: bold; color: #18181b;">${title}</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #71717a;">Department:</td>
              <td style="padding: 4px 0; font-weight: bold; color: #18181b;">${department.replace('dept-', '').toUpperCase()} Department</td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #71717a;">Priority:</td>
              <td style="padding: 4px 0;"><span style="background-color: #fee2e2; color: #991b1b; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 11px;">${priority}</span></td>
            </tr>
          </table>
        </div>

        <p>Our team has been dispatched and is working on resolving this issue. You can check the live status of your ticket at any time by signing in to the RESOLVEX platform and searching for your Ticket ID in the "Track Ticket" tab.</p>
        
        <hr style="border: 0; border-top: 1px solid #e4e4e7; margin: 20px 0;" />
        <p style="font-size: 11px; color: #71717a; text-align: center;">This is an automated notification. Please do not reply to this email.</p>
      </div>
    `;

    const fromAddress = process.env.SMTP_USER || 'no-reply@resolvex.org';

    const info = await activeTransporter.sendMail({
      from: `"RESOLVEX Support" <${fromAddress}>`,
      to: email,
      subject,
      text,
      html
    });

    console.log(`✉️ Email notification sent for Ticket #${ticketId} to ${email}`);

    // If using Ethereal sandbox, print out the preview URL
    if (nodemailer.getTestMessageUrl(info)) {
      console.log(`🔗 Ethereal Sandbox Link: ${nodemailer.getTestMessageUrl(info)}`);
      return { success: true, previewUrl: nodemailer.getTestMessageUrl(info) };
    }

    return { success: true };
  } catch (err) {
    console.error('❌ Failed to send email acknowledgment:', err);
    return { success: false, error: err.message };
  }
}
