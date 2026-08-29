import nodemailer from 'nodemailer';

const DEFAULT_NOTIFICATION_PREFERENCES = {
  push: true,
  membershipExpiry: true,
  payment: true,
  attendance: false,
  training: true,
  announcements: true,
};

export const normalizeNotificationPreferences = (preferences = {}) => ({
  ...DEFAULT_NOTIFICATION_PREFERENCES,
  ...preferences,
});

export const sendEmailNotification = async ({
  to,
  subject,
  message,
  html,
}) => {
  if (!to || !subject || !message) {
    return {
      success: false,
      message: 'Recipient, subject, and message are required.',
    };
  }

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpHost || !smtpUser || !smtpPass) {
    console.warn('Email credentials not configured. Skipping email alert.');
    return {
      success: true,
      skipped: true,
      message: 'Email delivery is disabled because SMTP settings are not configured.',
    };
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || smtpUser,
    to,
    subject,
    text: message,
    html: html || `<p>${message}</p>`,
  });

  return {
    success: true,
    skipped: false,
    message: 'Email sent successfully.',
  };
};

export const buildPaymentStatusEmail = ({
  memberName,
  status,
  amount,
  method,
  reference,
}) => {
  const statusText = status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'received';

  return {
    subject: `Your membership payment was ${statusText}`,
    message: `Hello ${memberName}, your payment of ${amount} ETB via ${method}${reference ? ` (Reference: ${reference})` : ''} was ${statusText}.`,
  };
};

export const buildAdminNotification = ({
  title,
  message,
}) => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  title,
  message,
  time: new Date().toLocaleString(),
  unread: true,
});
