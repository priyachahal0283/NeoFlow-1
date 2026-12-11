const path = require('path');
const dotenv = require('dotenv');
const nodemailer = require('nodemailer');

// Ensure environment variables are loaded
dotenv.config({ path: path.join(__dirname, '../.env') });

/**
 * Check if SMTP credentials are configured in environment
 */
const isEmailConfigured = () => {
    const user = process.env.SMTP_USER || process.env.EMAIL_USER;
    const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
    return Boolean(user && user.trim() && pass && pass.trim());
};

/**
 * Cleanly format and sanitize sender address for RFC 5322 compliance
 */
const getSenderAddress = () => {
    const rawFrom = process.env.EMAIL_FROM;
    const user = process.env.SMTP_USER || process.env.EMAIL_USER || '';

    if (!rawFrom || !rawFrom.trim()) {
        return `"NeoFlow" <${user}>`;
    }

    const trimmed = rawFrom.trim();

    // Check if format is "Name <address@domain.com>" or Name <address@domain.com>
    const match = trimmed.match(/^(?:"?([^"<]+)"?\s*)?<([^>]+)>$/);
    if (match) {
        const displayName = (match[1] || 'NeoFlow').trim();
        const emailAddress = match[2].trim();
        return `"${displayName}" <${emailAddress}>`;
    }

    // If format is bare email like name@domain.com
    if (trimmed.includes('@') && !trimmed.includes('<')) {
        return `"NeoFlow" <${trimmed}>`;
    }

    return trimmed;
};

/**
 * Create and return a Nodemailer transporter based on environment variables
 */
const createTransporter = () => {
    const user = (process.env.SMTP_USER || process.env.EMAIL_USER || '').trim();
    const rawPass = process.env.SMTP_PASS || process.env.EMAIL_PASS || '';

    if (!user || !rawPass) {
        return null;
    }

    // Google App Passwords are 16 characters often formatted with spaces (e.g. "xxxx xxxx xxxx xxxx")
    // Stripping spaces ensures clean SMTP authentication
    const pass = rawPass.replace(/\s+/g, '');

    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;

    return nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
            user,
            pass,
        },
        connectionTimeout: 15000, // 15 seconds
        greetingTimeout: 10000,   // 10 seconds
        socketTimeout: 20000,     // 20 seconds
        tls: {
            rejectUnauthorized: process.env.NODE_ENV === 'production',
        },
    });
};

/**
 * Verify SMTP connection and authentication
 */
const verifyTransporter = async () => {
    if (!isEmailConfigured()) {
        return {
            configured: false,
            message: 'SMTP credentials not found in backend/.env',
        };
    }

    const transporter = createTransporter();
    if (!transporter) {
        return {
            configured: false,
            message: 'Unable to initialize Nodemailer transporter',
        };
    }

    try {
        await transporter.verify();
        return {
            configured: true,
            verified: true,
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: process.env.SMTP_PORT || '587',
            user: (process.env.SMTP_USER || process.env.EMAIL_USER || '').replace(/(?<=^.{3}).(?=.*@)/g, '*'),
            message: 'SMTP server is ready to deliver emails',
        };
    } catch (err) {
        return {
            configured: true,
            verified: false,
            error: err.message,
            code: err.code,
            response: err.response,
        };
    }
};

/**
 * Safe email masking helper for logging (never exposes full private email or secrets)
 */
const maskEmail = (email) => {
    if (!email || !email.includes('@')) return '***';
    const [local, domain] = email.split('@');
    if (local.length <= 2) return `${local[0]}***@${domain}`;
    return `${local.slice(0, 2)}***@${domain}`;
};

/**
 * Email template wrapper providing consistent, high-end NeoFlow branding
 */
const getBrandedEmailHtml = ({ title, preheader, bodyContent, otpCode, footerText }) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #0b0f19;
      color: #e2e8f0;
      -webkit-font-smoothing: antialiased;
    }
    .email-container {
      max-width: 580px;
      margin: 40px auto;
      background: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.7);
    }
    .header {
      padding: 32px 40px 24px;
      background: linear-gradient(180deg, #131d36 0%, #0f172a 100%);
      border-bottom: 1px solid #1e293b;
      text-align: center;
    }
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.5px;
      color: #ffffff;
      text-decoration: none;
    }
    .logo-badge {
      display: inline-block;
      width: 32px;
      height: 32px;
      line-height: 32px;
      background: linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%);
      color: #042f2e;
      border-radius: 8px;
      font-weight: 900;
      font-size: 16px;
      text-align: center;
      margin-right: 8px;
      vertical-align: middle;
    }
    .content {
      padding: 36px 40px;
    }
    .greeting {
      font-size: 18px;
      font-weight: 600;
      color: #f8fafc;
      margin-bottom: 16px;
    }
    .message-text {
      font-size: 15px;
      line-height: 1.6;
      color: #94a3b8;
      margin-bottom: 28px;
    }
    .otp-wrapper {
      text-align: center;
      margin: 32px 0;
      padding: 24px;
      background-color: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
    }
    .otp-label {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #14b8a6;
      margin-bottom: 10px;
    }
    .otp-code {
      font-family: 'SF Mono', Monaco, Menlo, 'Courier New', monospace;
      font-size: 38px;
      font-weight: 700;
      letter-spacing: 10px;
      color: #ffffff;
      text-align: center;
    }
    .expiry-notice {
      font-size: 13px;
      color: #64748b;
      margin-top: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .security-note {
      padding: 16px;
      background: #091124;
      border-left: 3px solid #14b8a6;
      border-radius: 6px;
      font-size: 13px;
      line-height: 1.5;
      color: #94a3b8;
      margin-top: 24px;
    }
    .footer {
      padding: 24px 40px;
      background: #090d16;
      border-top: 1px solid #1e293b;
      text-align: center;
      font-size: 12px;
      color: #475569;
      line-height: 1.6;
    }
  </style>
</head>
<body>
  <div style="display:none;font-size:1px;color:#333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${preheader}
  </div>
  <div class="email-container">
    <div class="header">
      <div class="logo">
        <span class="logo-badge">N</span>NeoFlow
      </div>
    </div>
    <div class="content">
      <div class="greeting">${title}</div>
      <div class="message-text">
        ${bodyContent}
      </div>

      <div class="otp-wrapper">
        <div class="otp-label">Verification Code</div>
        <div class="otp-code">${otpCode}</div>
        <div class="expiry-notice">⏱ This code will expire in 10 minutes</div>
      </div>

      <div class="security-note">
        <strong>Security tip:</strong> Never share this code with anyone. NeoFlow employees will never ask for your verification code.
      </div>
    </div>
    <div class="footer">
      ${footerText}
      <br><br>
      © ${new Date().getFullYear()} NeoFlow Inc. All rights reserved.
    </div>
  </div>
</body>
</html>
`;
};

/**
 * Send email verification code to user
 */
const sendVerificationEmail = async (toEmail, name, otp) => {
    if (!isEmailConfigured()) {
        const errorMsg = 'SMTP credentials not configured. Please set SMTP_USER and SMTP_PASS in backend/.env to send real emails.';
        console.error(`[NeoFlow Email Error] ${errorMsg}`);
        const err = new Error(errorMsg);
        err.isConfigError = true;
        throw err;
    }

    const transporter = createTransporter();
    const fromAddress = getSenderAddress();

    const firstName = name ? name.split(' ')[0] : 'there';
    const title = `Welcome to NeoFlow, ${firstName}!`;
    const preheader = `Your NeoFlow verification code is ${otp}. Valid for 10 minutes.`;
    const bodyContent = `
    Thank you for creating an account with NeoFlow. To complete your registration and activate your workspace, please enter the verification code below:
  `;
    const footerText = `
    If you did not create a NeoFlow account, you can safely ignore this email. No account has been activated.
  `;

    const html = getBrandedEmailHtml({
        title,
        preheader,
        bodyContent,
        otpCode: otp,
        footerText,
    });

    const mailOptions = {
        from: fromAddress,
        to: toEmail,
        subject: `${otp} is your NeoFlow verification code`,
        text: `Welcome to NeoFlow!\n\nYour verification code is: ${otp}\n\nThis code will expire in 10 minutes.\n\nIf you did not request this, please ignore this email.`,
        html,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`[NeoFlow Email] Verification email successfully delivered to ${maskEmail(toEmail)} (Message ID: ${info.messageId})`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error(`[NeoFlow Email Error] Delivery failed to ${maskEmail(toEmail)}: ${error.message}`);
        throw new Error(`Email delivery failed: ${error.message}`);
    }
};

/**
 * Send password reset code to user
 */
const sendPasswordResetEmail = async (toEmail, name, otp) => {
    if (!isEmailConfigured()) {
        const errorMsg = 'SMTP credentials not configured. Please set SMTP_USER and SMTP_PASS in backend/.env to send real emails.';
        console.error(`[NeoFlow Email Error] ${errorMsg}`);
        const err = new Error(errorMsg);
        err.isConfigError = true;
        throw err;
    }

    const transporter = createTransporter();
    const fromAddress = getSenderAddress();

    const firstName = name ? name.split(' ')[0] : 'there';
    const title = `Reset your NeoFlow password`;
    const preheader = `Your NeoFlow password reset code is ${otp}. Valid for 10 minutes.`;
    const bodyContent = `
    Hi ${firstName}, we received a request to reset the password for your NeoFlow account. Use the 6-digit code below to set a new password:
  `;
    const footerText = `
    If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged.
  `;

    const html = getBrandedEmailHtml({
        title,
        preheader,
        bodyContent,
        otpCode: otp,
        footerText,
    });

    const mailOptions = {
        from: fromAddress,
        to: toEmail,
        subject: `${otp} is your NeoFlow password reset code`,
        text: `NeoFlow Password Reset\n\nYour 6-digit password reset code is: ${otp}\n\nThis code will expire in 10 minutes.\n\nIf you did not request this, please ignore this email.`,
        html,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`[NeoFlow Email] Password reset email successfully delivered to ${maskEmail(toEmail)} (Message ID: ${info.messageId})`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error(`[NeoFlow Email Error] Reset email delivery failed to ${maskEmail(toEmail)}: ${error.message}`);
        throw new Error(`Email delivery failed: ${error.message}`);
    }
};

module.exports = {
    isEmailConfigured,
    createTransporter,
    verifyTransporter,
    getSenderAddress,
    sendVerificationEmail,
    sendPasswordResetEmail,
};
