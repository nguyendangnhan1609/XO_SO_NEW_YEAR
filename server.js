const http    = require('http');
const fs      = require('fs');
const path    = require('path');
const crypto  = require('crypto');
const { WebSocketServer } = require('ws');

const PORT       = 3000;
const ADMIN_USER = 'ADMIN';
const ADMIN_PASS = '1';
const ROOT       = __dirname;

const MIME = {
    '.html' : 'text/html; charset=utf-8',
    '.js'   : 'application/javascript',
    '.css'  : 'text/css',
    '.png'  : 'image/png',
    '.jpg'  : 'image/jpeg',
    '.jpeg' : 'image/jpeg',
    '.jfif' : 'image/jpeg',
    '.gif'  : 'image/gif',
    '.svg'  : 'image/svg+xml',
    '.webp' : 'image/webp',
    '.ico'  : 'image/x-icon',
    '.json' : 'application/json',
};

// ── In-memory token store ──────────────────────────────────────────────────
const validTokens  = new Set();
const displayClients = new Set();

// ── HTTP server ────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');

    // POST /login
    if (req.method === 'POST' && url.pathname === '/login') {
        let body = '';
        req.on('data', c => { body += c; });
        req.on('end', () => {
            try {
                const p = new URLSearchParams(body);
                if (p.get('user') === ADMIN_USER && p.get('pass') === ADMIN_PASS) {
                    const token = crypto.randomBytes(20).toString('hex');
                    validTokens.add(token);
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ ok: true, token }));
                } else {
                    res.writeHead(401, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ ok: false, msg: 'Sai tài khoản hoặc mật khẩu' }));
                }
            } catch {
                res.writeHead(400); res.end();
            }
        });
        return;
    }

    // GET /status — số màn hình đang kết nối
    if (req.method === 'GET' && url.pathname === '/status') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ displays: displayClients.size }));
        return;
    }

    // Static files
    let filePath = url.pathname === '/' ? '/index.html' : url.pathname;
    filePath = path.join(ROOT, decodeURIComponent(filePath));

    // Prevent path traversal
    if (!filePath.startsWith(ROOT)) {
        res.writeHead(403); res.end('Forbidden'); return;
    }

    fs.readFile(filePath, (err, data) => {
        if (err) { res.writeHead(404); res.end('Not Found'); return; }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
    });
});

// ── WebSocket server ───────────────────────────────────────────────────────
const wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
    const url   = new URL(req.url, 'http://x');
    const type  = url.searchParams.get('type');   // 'display' | 'control'
    const token = url.searchParams.get('token');

    // ── Control client (phone) ──
    if (type === 'control') {
        if (!token || !validTokens.has(token)) {
            ws.close(4001, 'Unauthorized'); return;
        }

        console.log('[control] phone connected');

        ws.on('message', raw => {
            try {
                const msg = JSON.parse(raw);
                if (msg.action === 'spin') {
                    let sent = 0;
                    displayClients.forEach(c => {
                        if (c.readyState === 1) {
                            c.send(JSON.stringify({ action: 'spin' }));
                            sent++;
                        }
                    });
                    console.log(`[control] spin -> ${sent} display(s)`);
                    ws.send(JSON.stringify({ ok: true, displays: sent }));
                }
            } catch {}
        });

        ws.on('close', () => console.log('[control] phone disconnected'));
        return;
    }

    // ── Display client (LED screen) ──
    displayClients.add(ws);
    console.log(`[display] connected  (total: ${displayClients.size})`);
    ws.send(JSON.stringify({ action: 'connected', displays: displayClients.size }));

    ws.on('close', () => {
        displayClients.delete(ws);
        console.log(`[display] disconnected (total: ${displayClients.size})`);
    });
});

// ── Start ──────────────────────────────────────────────────────────────────
server.listen(PORT, '0.0.0.0', () => {
    console.log(`XO SO server  →  http://0.0.0.0:${PORT}`);
    console.log(`Control page  →  http://0.0.0.0:${PORT}/control.html`);
});
