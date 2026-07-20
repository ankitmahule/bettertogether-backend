const nodemailer = require('nodemailer');
const env = require('../config/env');

const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
const transporter = env.mail.host ? nodemailer.createTransport({ host: env.mail.host, port: env.mail.port, secure: env.mail.secure, auth: env.mail.user ? { user: env.mail.user, pass: env.mail.pass } : undefined }) : null;

async function sendEmail({ to, subject, html, text }) {
  if (!transporter || !to) return false;
  try { await transporter.sendMail({ from: env.mail.from, to, subject, html, text }); return true; } catch { return false; }
}
const sendWelcomeEmail = (user) => sendEmail({ to: user.email, subject: 'Welcome to BetterTogether', text: `Welcome, ${user.name}! Your BetterTogether account is ready.`, html: `<h1>Welcome, ${escapeHtml(user.name)}!</h1><p>Your BetterTogether account is ready.</p>` });
const sendAuthorityAlert = ({ subject, text, html }) => Promise.all(env.mail.authorityEmails.map((to) => sendEmail({ to, subject, text, html })));
module.exports = { sendEmail, sendWelcomeEmail, sendAuthorityAlert, escapeHtml };
