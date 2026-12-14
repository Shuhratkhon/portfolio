// Node.js server for my portfolio's contact form (Week 14)
// built with the http module only. GitHub Pages can't run code, so this runs
// on its own (for example on Render) and the page sends the form here.
//   POST /api/contact  -> checks the message, saves it to messages.json, logs it
//   GET  /health       -> "ok", so I can check that the server is awake

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3001;
const MESSAGES = path.join(__dirname, 'messages.json');
// only my own pages may send messages here
const ALLOWED = ['https://shuhratkhon.github.io', 'http://localhost:8766'];

function send(res, status, body, origin) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };
  if (ALLOWED.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'POST, GET, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(body));
}

function check(m) {
  const errors = {};
  if (typeof m.name !== 'string' || m.name.trim().length < 2) errors.name = 'Please write your name.';
  if (typeof m.email !== 'string' || !/^\S+@\S+\.\S+$/.test(m.email)) errors.email = 'This email does not look right.';
  if (typeof m.message !== 'string' || m.message.trim().length < 10) errors.message = 'Write at least 10 characters.';
  if (typeof m.message === 'string' && m.message.length > 500) errors.message = 'Keep it under 500 characters.';
  return errors;
}

function saveMessage(entry) {
  let all = [];
  try {
    all = JSON.parse(fs.readFileSync(MESSAGES, 'utf8'));
  } catch {
    all = []; // first message, or the file was broken
  }
  all.push(entry);
  fs.writeFileSync(MESSAGES, JSON.stringify(all, null, 2));
}

const server = http.createServer((req, res) => {
  const origin = req.headers.origin;

  if (req.method === 'OPTIONS') return send(res, 204, {}, origin); // the browser asks first (CORS)
  if (req.method === 'GET' && req.url === '/health') return send(res, 200, { status: 'ok' }, origin);

  if (req.method === 'POST' && req.url === '/api/contact') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10000) req.destroy(); // nobody needs a message this big
    });
    req.on('end', () => {
      let data;
      try {
        data = JSON.parse(body);
      } catch {
        return send(res, 400, { error: 'The body must be JSON.' }, origin);
      }
      const errors = check(data);
      if (Object.keys(errors).length > 0) return send(res, 422, { errors }, origin);

      const entry = { name: data.name.trim(), email: data.email.trim(), message: data.message.trim(), at: new Date().toISOString() };
      saveMessage(entry);
      console.log(`New message from ${entry.name} <${entry.email}>: ${entry.message}`);
      send(res, 201, { ok: true, thanks: `Thank you, ${entry.name}!` }, origin);
    });
    return;
  }

  send(res, 404, { error: 'Not found' }, origin);
});

server.listen(PORT, () => console.log(`Contact server on http://localhost:${PORT}`));
