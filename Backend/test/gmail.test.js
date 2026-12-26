const test = require('node:test');
const assert = require('node:assert/strict');
const file = require.resolve('../src/services/emailservice');
const to = 'reader@example.org';
function setup(t, responses) {
    delete require.cache[file];
    const previous = process.env;
    process.env = { NODE_ENV:'production', GMAIL_USER:'sender@gmail.com', GMAIL_CLIENT_ID:'id',
        GMAIL_CLIENT_SECRET:'secret', GMAIL_REFRESH_TOKEN:'refresh', FRONTEND_URL:'https://example.org' };
    t.after(() => { process.env = previous; });
    const calls = [];
    t.mock.method(global, 'fetch', async (url, options) => {
        calls.push({url, ...options});
        const [status, data] = responses.shift();
        return Response.json(data, {status});
    });
    return {calls, ...require(file)};
}
const token = [200, {access_token:'access', expires_in:3600}];
const sent = [200, {id:'message'}];
test('verification and reset preserve URLs, share token and use Gmail HTTPS', async t => {
    const s = setup(t,[token,sent,sent]);
    await s.sendVerificationEmail(to,'a+b');
    await s.sendPasswordResetEmail(to,'a+b');
    assert.equal(s.calls.length,3);
    assert.equal(s.calls[0].body.get('refresh_token'),'refresh');
    for (const [i, route] of ['verify-email','reset-password'].entries()) {
        const call = s.calls[i+1];
        assert.equal(call.url,'https://gmail.googleapis.com/gmail/v1/users/me/messages/send');
        assert.equal(call.headers.Authorization,'Bearer access');
        const mime = Buffer.from(JSON.parse(call.body).raw,'base64url').toString();
        assert.ok(mime.includes('To: ' + to));
        const parts = mime.split('Content-Transfer-Encoding: base64\r\n\r\n').slice(1);
        assert.equal(parts.length,2);
        for (const part of parts) assert.ok(Buffer.from(part.split('\r\n--')[0],'base64')
            .toString().includes('https://example.org/'+route+'?token=a%2Bb'));
    }
});
test('401 refreshes once', async t => {
    const s = setup(t,[token,[401,{}],token,sent]);
    await s.sendVerificationEmail(to,'x');
    assert.equal(s.calls.length,4);
});
test('invalid grant stops before send', async t => {
    const s = setup(t,[[400,{error:'invalid_grant'}]]);
    await assert.rejects(s.sendVerificationEmail(to,'x'),/invalid_grant/);
    assert.equal(s.calls.length,1);
});
test('no duplicate send on 503', async t => {
    const s = setup(t,[token,[503,{}]]);
    await assert.rejects(s.sendVerificationEmail(to,'x'),/503/);
    assert.equal(s.calls.length,2);
});
test('reject unsafe headers and missing config', async t => {
    const s = setup(t,[]);
    await assert.rejects(s.sendVerificationEmail(to+'\r\nBcc: a@example.org','x'),/recipient/);
    delete process.env.GMAIL_CLIENT_SECRET;
    assert.throws(s.assertEmailConfigured,/GMAIL_CLIENT_SECRET/);
    assert.equal(s.calls.length,0);
});
