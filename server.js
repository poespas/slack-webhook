const http = require('node:http');

const {
  SLACK_CLIENT_ID,
  SLACK_CLIENT_SECRET,
  PUBLIC_URL = 'https://slack.poespas.me',
  PORT = '3000',
} = process.env;

if (!SLACK_CLIENT_ID || !SLACK_CLIENT_SECRET) {
  console.error('Set SLACK_CLIENT_ID and SLACK_CLIENT_SECRET (see .env.example)');
  process.exit(1);
}

const BASE_URL = PUBLIC_URL.replace(/\/+$/, '');
const REDIRECT_URI = `${BASE_URL}/callback`;
const SCOPE = 'incoming-webhook';

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'content-type': type });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, BASE_URL);

  if (url.pathname === '/') {
    const authorize = new URL('https://slack.com/oauth/v2/authorize');
    authorize.searchParams.set('client_id', SLACK_CLIENT_ID);
    authorize.searchParams.set('scope', SCOPE);
    authorize.searchParams.set('redirect_uri', REDIRECT_URI);
    res.writeHead(302, { location: authorize.toString() });
    res.end();
    return;
  }

  if (url.pathname === '/callback') {
    const code = url.searchParams.get('code');
    const slackError = url.searchParams.get('error');

    if (slackError) return send(res, 400, `Slack returned an error: ${slackError}`);
    if (!code) return send(res, 400, 'Missing code parameter');

    try {
      const response = await fetch('https://slack.com/api/oauth.v2.access', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: SLACK_CLIENT_ID,
          client_secret: SLACK_CLIENT_SECRET,
          code,
          redirect_uri: REDIRECT_URI,
        }),
      });

      const data = await response.json();
      if (!data.ok) return send(res, 400, `Slack error: ${data.error || 'unknown'}`);

      const webhookUrl = data.incoming_webhook && data.incoming_webhook.url;
      if (!webhookUrl) return send(res, 400, 'Slack response did not include an incoming webhook URL');

      send(res, 200, `${webhookUrl}\n`);
    } catch (err) {
      send(res, 500, `Code exchange failed: ${err.message}`);
    }
    return;
  }

  send(res, 404, 'Not found');
});

server.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Listening on 0.0.0.0:${PORT} (${BASE_URL})`);
});
