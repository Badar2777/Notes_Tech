const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: parseInt(process.env.MAIL_PORT) || 2525,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

// ─── Generate 6-digit OTP ─────────────────────────────────────────────────────
exports.generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// ─── Send OTP email ──────────────────────────────────────────────────────────
exports.sendOTPEmail = async (to, name, otp) => {
  const mailOptions = {
    from: `"NotesTech Portal" <${process.env.MAIL_FROM}>`,
    to,
    subject: '🔐 Your NotesTech Verification Code',
    html: `
      <div style="font-family: 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; background: #0f0f13; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 32px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 700;">NotesTech Portal</h1>
          <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0;">Email Verification</p>
        </div>
        <div style="padding: 32px; color: #e2e8f0;">
          <p style="font-size: 16px;">Hi <strong>${name}</strong>,</p>
          <p style="color: #94a3b8;">Use the OTP below to verify your email. It expires in <strong>10 minutes</strong>.</p>
          <div style="text-align: center; margin: 32px 0;">
            <div style="display: inline-block; background: #1e1e2e; border: 2px solid #6366f1; border-radius: 12px; padding: 20px 40px;">
              <span style="font-size: 40px; font-weight: 800; letter-spacing: 12px; color: #818cf8;">${otp}</span>
            </div>
          </div>
          <p style="color: #64748b; font-size: 13px; text-align: center;">If you didn't sign up, please ignore this email.</p>
        </div>
      </div>
    `,
  };
  await transporter.sendMail(mailOptions);
};

// ─── Send approval notification ──────────────────────────────────────────────
exports.sendApprovalEmail = async (to, name) => {
  await transporter.sendMail({
    from: `"NotesTech Portal" <${process.env.MAIL_FROM}>`,
    to,
    subject: '✅ Your Account Has Been Approved!',
    html: `
      <div style="font-family: 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; background: #0f0f13; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #10b981, #059669); padding: 32px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Account Approved!</h1>
        </div>
        <div style="padding: 32px; color: #e2e8f0;">
          <p>Hi <strong>${name}</strong>,</p>
          <p style="color: #94a3b8;">Great news! Your NotesTech account has been approved by the admin. You can now log in and access all resources.</p>
          <div style="text-align: center; margin-top: 24px;">
            <a href="${process.env.CLIENT_URL}/login" style="background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600;">Login Now</a>
          </div>
        </div>
      </div>
    `,
  });
};

// ─── Send help desk answer ───────────────────────────────────────────────────
exports.sendHelpResponseEmail = async (to, name, topic, answer) => {
  await transporter.sendMail({
    from: `"NotesTech Support" <${process.env.MAIL_FROM}>`,
    to,
    subject: `💬 Response to your help request: ${topic}`,
    html: `
      <div style="font-family: 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; background: #0f0f13; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #f59e0b, #d97706); padding: 32px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Help Desk Response</h1>
        </div>
        <div style="padding: 32px; color: #e2e8f0;">
          <p>Hi <strong>${name}</strong>,</p>
          <p style="color: #94a3b8;">Your question about <strong>${topic}</strong> has been answered:</p>
          <div style="background: #1e1e2e; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 8px; margin: 20px 0; color: #e2e8f0;">
            ${answer}
          </div>
          <p style="color: #64748b; font-size: 13px;">Log in to NotesTech to see full details.</p>
        </div>
      </div>
    `,
  });
};
