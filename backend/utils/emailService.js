const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '../.env') });

const isEmailConfigured = () => Boolean(
    process.env.BREVO_API_KEY?.trim() && process.env.BREVO_SENDER_EMAIL?.trim()
);

const getSenderAddress = () => ({
    name: process.env.BREVO_SENDER_NAME?.trim() || 'NeoFlow',
    email: process.env.BREVO_SENDER_EMAIL?.trim()
});

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// Compatibility adapter: sends mail over HTTPS instead of SMTP.
const createTransporter = () => {
    if (!isEmailConfigured()) return null;
    return {
        sendMail: async (mail) => {
            const response = await fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                headers: {
                    'api-key': process.env.BREVO_API_KEY.trim(),
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    sender: getSenderAddress(),
                    to: [{ email: mail.to }],
                    subject: mail.subject,
                    textContent: mail.text,
                    htmlContent: mail.html
                }),
                signal: AbortSignal.timeout(20000)
            });
            if (!response.ok) {
                throw new Error(`Brevo email API returned HTTP ${response.status}`);
            }
            return await response.json();
        }
    };
};

// A restricted sending key may not have account-read permissions.
// Configuration is checked here; actual delivery must be tested separately.
const verifyTransporter = async () => ({
    configured: isEmailConfigured(),
    verified: false,
    error: isEmailConfigured()
        ? 'Brevo HTTPS configured; send a test email to verify delivery.'
        : 'Brevo credentials missing.'
});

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
        const errorMsg = 'Brevo credentials not configured. Set BREVO_API_KEY and BREVO_SENDER_EMAIL.';
        console.error(`[NeoFlow Email Error] ${errorMsg}`);
        const err = new Error(errorMsg);
        err.isConfigError = true;
        throw err;
    }

    const transporter = createTransporter();
    const fromAddress = getSenderAddress();

    const firstName = escapeHtml(name ? name.split(' ')[0] : 'there');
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
        console.log(`[NeoFlow Email] Verification email accepted by Brevo for ${maskEmail(toEmail)} (Message ID: ${info.messageId})`);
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
        const errorMsg = 'Brevo credentials not configured. Set BREVO_API_KEY and BREVO_SENDER_EMAIL.';
        console.error(`[NeoFlow Email Error] ${errorMsg}`);
        const err = new Error(errorMsg);
        err.isConfigError = true;
        throw err;
    }

    const transporter = createTransporter();
    const fromAddress = getSenderAddress();

    const firstName = escapeHtml(name ? name.split(' ')[0] : 'there');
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
        console.log(`[NeoFlow Email] Password reset email accepted by Brevo for ${maskEmail(toEmail)} (Message ID: ${info.messageId})`);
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