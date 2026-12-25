const nodemailer = require('nodemailer');

const getEmailFrontendUrl = () => {
    const configuredUrl = process.env.EMAIL_FRONTEND_URL || process.env.FRONTEND_URL;
    if (!configuredUrl) {
        throw new Error('Email service is not configured. Set EMAIL_FRONTEND_URL or FRONTEND_URL.');
    }

    let frontendUrl;
    try {
        frontendUrl = new URL(configuredUrl);
    } catch {
        throw new Error('EMAIL_FRONTEND_URL must be a valid absolute URL');
    }

    if (!['http:', 'https:'].includes(frontendUrl.protocol)) {
        throw new Error('EMAIL_FRONTEND_URL must use HTTP or HTTPS');
    }

    if (process.env.NODE_ENV === 'production' && frontendUrl.protocol !== 'https:') {
        throw new Error('EMAIL_FRONTEND_URL must use HTTPS in production');
    }

    return frontendUrl.origin;
};

const assertEmailConfigured = () => {
    const required = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS'];
    const missing = required.filter((key) => !process.env[key]);

    if (missing.length) {
        throw new Error(`Email service is not configured. Missing: ${missing.join(', ')}`);
    }

    getEmailFrontendUrl();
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
    const link = new URL(path, getEmailFrontendUrl());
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
