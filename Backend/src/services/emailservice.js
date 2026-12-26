const { randomUUID } = require("node:crypto");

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

const tokenUrl = 'https://oauth2.googleapis.com/token';
const sendUrl = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';
const isMailbox = s => typeof s === 'string' && s.length <= 254 &&
    /^[a-zA-Z0-9.!#$%&'*+/=?^_{}|~-]+@[a-zA-Z0-9.-]+$/.test(s) &&
    !/[\r\n]/.test(s) && !s.includes('..');

function assertEmailConfigured() {
    for (const name of ['GMAIL_USER', 'GMAIL_CLIENT_ID', 'GMAIL_CLIENT_SECRET', 'GMAIL_REFRESH_TOKEN']) {
        if (!process.env[name]?.trim() || /[\s"]/.test(process.env[name])) {
            throw new Error('Missing or malformed ' + name);
        }
    }
    if (!isMailbox(process.env.GMAIL_USER)) throw new Error('Invalid GMAIL_USER');
    getEmailFrontendUrl();
}

let cached, refreshing;
async function post(url, options) {
    const stage = url === tokenUrl ? 'OAuth' : 'Gmail';
    try {
        const response = await fetch(url, { ...options, method: 'POST', redirect: 'error',
            signal: AbortSignal.timeout(15000) });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            const reason = data?.error?.errors?.[0]?.reason || data?.error?.status || data?.error;
            const safe = typeof reason === 'string' && /^[a-zA-Z_]{1,60}$/.test(reason) ? reason : 'failed';
            throw Object.assign(new Error(stage + ' HTTP ' + response.status + ' ' + safe),
                { status: response.status });
        }
        return data;
    } catch (err) {
        if (err.status) throw err;
        throw new Error(stage + ' network error or timeout');
    }
}

async function refresh() {
    const data = await post(tokenUrl, { body: new URLSearchParams({
        client_id: process.env.GMAIL_CLIENT_ID,
        client_secret: process.env.GMAIL_CLIENT_SECRET,
        refresh_token: process.env.GMAIL_REFRESH_TOKEN,
        grant_type: 'refresh_token',
    }) });
    if (!data?.access_token) throw new Error('OAuth missing access token');
    cached = { token: data.access_token, until: Date.now() + (Number(data.expires_in) - 60) * 1000 };
    return cached.token;
}

function accessToken() {
    if (cached?.until > Date.now()) return cached.token;
    refreshing ??= refresh().finally(() => { refreshing = undefined; });
    return refreshing;
}

function buildRaw(to, subject, action, link) {
    if (!isMailbox(to)) throw new Error('Invalid recipient');
    const boundary = randomUUID();
    const part = (type, body) => [
        '--' + boundary, 'Content-Type: text/' + type + '; charset=UTF-8',
        'Content-Transfer-Encoding: base64', '',
        Buffer.from(body).toString('base64').match(/.{1,76}/g).join('\r\n'),
    ];
    const note = 'If you did not request this, you can ignore this email.';
    const htmlLink = link.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
    const message = [
        'From: Prophecy <' + process.env.GMAIL_USER + '>', 'To: ' + to,
        'Date: ' + new Date().toUTCString(), 'Subject: ' + subject, 'MIME-Version: 1.0',
        'Content-Type: multipart/alternative; boundary="' + boundary + '"', '',
        ...part('plain', [action, link.href, note].join('\r\n\r\n')),
        ...part('html', '<p><a href="' + htmlLink + '">' + action + '</a></p><p>' + note + '</p>'),
        '--' + boundary + '--', '',
    ];
    return Buffer.from(message.join('\r\n')).toString('base64url');
}

async function sendAuthEmail({ to, subject, path, token, action }) {
    assertEmailConfigured();
    const link = new URL(path, getEmailFrontendUrl());
    link.searchParams.set('token', token);
    const body = JSON.stringify({ raw: buildRaw(to, subject, action, link) });
    for (let attempt = 0; attempt < 2; attempt++) {
        const bearer = await accessToken();
        try {
            const result = await post(sendUrl, { body, headers: {
                Authorization: 'Bearer ' + bearer, 'Content-Type': 'application/json',
            } });
            if (!result?.id) throw new Error('Missing Gmail message ID');
            return result;
        } catch (error) {
            if (attempt || error.status !== 401) throw error;
            if (cached?.token === bearer) cached = undefined;
        }
    }
}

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
