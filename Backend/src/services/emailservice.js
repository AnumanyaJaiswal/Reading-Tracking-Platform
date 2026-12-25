const nodemailer = require('nodemailer');

const assertEmailConfigured = () => {
    const required = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'];
    const missing = required.filter((key) => !process.env[key]);

    if (!process.env.FRONTEND_URL) {
        missing.push('FRONTEND_URL');
    }

    if (missing.length) {
        throw new Error(`Email service is not configured. Missing: ${missing.join(', ')}`);
    }
};

const createTransporter = () => {
    assertEmailConfigured();

    const port = Number(process.env.SMTP_PORT || 587);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('SMTP_PORT must be a valid port number');
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
};

const sendAuthEmail = async ({ to, subject, path, token, action }) => {
    const link = new URL(path, process.env.FRONTEND_URL);
    link.searchParams.set('token', token);

    return createTransporter().sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        text: `${action}\n\n${link.toString()}\n\nIf you did not request this, you can ignore this email.`,
        html: `<p>${action}</p><p><a href="${link.toString()}">${action}</a></p><p>If you did not request this, you can ignore this email.</p>`,
    });
};

const sendVerificationEmail = (to, token) => sendAuthEmail({
    to,
    subject: 'Verify your Prophecy account',
    path: '/verify-email',
    token,
    action: 'Verify your email address',
});

const sendPasswordResetEmail = (to, token) => sendAuthEmail({
    to,
    subject: 'Reset your Prophecy password',
    path: '/reset-password',
    token,
    action: 'Reset your password',
});

module.exports = {
    assertEmailConfigured,
    sendVerificationEmail,
    sendPasswordResetEmail,
};
