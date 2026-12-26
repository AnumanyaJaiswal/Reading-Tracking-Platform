// Run locally with node scripts/gmail-auth.js <path to Desktop client JSON>
const fs = require('node:fs');
const http = require('node:http');
const crypto = require('node:crypto');
const path = require('node:path');
const os = require('node:os');
const client = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).installed;
if (!client?.client_id || !client.client_secret) throw Error('Select a Desktop OAuth client JSON');
const state = crypto.randomBytes(32).toString('base64url');
const verifier = crypto.randomBytes(48).toString('base64url');
const scope = 'https://www.googleapis.com/auth/gmail.send';
let redirect, used = false;
const server = http.createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    const url = new URL(req.url, redirect);
    if (used || url.pathname !== '/' || url.searchParams.get('state') !== state) {
        res.writeHead(400).end('Invalid callback');
        return;
    }
    used = true;
    clearTimeout(timer);
    try {
        const code = url.searchParams.get('code');
        if (!code) throw Error('Consent denied');
        const response = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000),
            body: new URLSearchParams({ code, code_verifier: verifier, redirect_uri: redirect,
                client_id: client.client_id, client_secret: client.client_secret,
                grant_type: 'authorization_code' }),
        });
        const result = await response.json();
        if (!response.ok || !result.refresh_token || !result.scope?.split(' ').includes(scope)) {
            throw Error('Check consent and Gmail send scope. HTTP ' + response.status);
        }
        const out = path.join(os.homedir(), 'prophecy-' + crypto.randomUUID() + '.env');
        fs.writeFileSync(out, 'GMAIL_CLIENT_ID=' + client.client_id +
            '\nGMAIL_CLIENT_SECRET=' + client.client_secret +
            '\nGMAIL_REFRESH_TOKEN=' + result.refresh_token + '\n', { flag: 'wx', mode: 0o600 });
        console.log('Private credentials saved outside repo:', out);
        res.end('Done. Close this tab and check your local terminal.');
    } catch (err) {
        console.error('Authorization failed:', err.message);
        process.exitCode = 1;
        res.end('Failed. Check terminal and rerun.');
    } finally {
        server.close();
    }
});
const timer = setTimeout(() => { console.error('Consent timed out. Rerun.'); server.close(); process.exitCode = 1; }, 300000);
server.listen(0, '127.0.0.1', () => {
    redirect = 'http://127.0.0.1:' + server.address().port + '/';
    console.log('Open on this computer within five minutes:\nhttps://accounts.google.com/o/oauth2/v2/auth?' +
        new URLSearchParams({ client_id: client.client_id, redirect_uri: redirect, scope,
            response_type: 'code', access_type: 'offline', prompt: 'consent', state,
            code_challenge_method: 'S256',
            code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url') }));
});
