const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

// ==========================================
// DATA STORE & SEEDING (Zero external deps)
// ==========================================
const FILES = {
  auth: path.join(DATA_DIR, 'admin-auth.json'),
  leads: path.join(DATA_DIR, 'leads.json'),
  catalogs: path.join(DATA_DIR, 'catalogs.json'),
  projects: path.join(DATA_DIR, 'projects.json'),
  clients: path.join(DATA_DIR, 'clients.json'),
  videos: path.join(DATA_DIR, 'videos.json'),
  settings: path.join(DATA_DIR, 'settings.json'),
  live: path.join(DATA_DIR, 'live.json'),
  analytics: path.join(DATA_DIR, 'analytics.json')
};

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (_) {
    return fallback;
  }
}

function writeJson(filePath, data) {
  ensureDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), s, 64).toString('hex');
  return { salt: s, hash };
}

function verifyPassword(password, stored) {
  if (!stored || !stored.salt || !stored.hash) return false;
  const derived = crypto.scryptSync(String(password), stored.salt, 64);
  const target = Buffer.from(stored.hash, 'hex');
  if (derived.length !== target.length) return false;
  return crypto.timingSafeEqual(derived, target);
}

function seedDefaults() {
  ensureDir();
  if (!fs.existsSync(FILES.auth)) {
    // Default credentials: admin / Acrow2026! (change immediately in Admin -> Sécurité)
    const { salt, hash } = hashPassword('Acrow2026!');
    writeJson(FILES.auth, {
      username: 'admin',
      salt,
      hash,
      updatedAt: new Date().toISOString()
    });
  }
  if (!fs.existsSync(FILES.leads)) {
    writeJson(FILES.leads, []);
  }
  if (!fs.existsSync(FILES.settings)) {
    writeJson(FILES.settings, {
      companyName: 'SARL ACROW DZ',
      phone: '+213 28 23 09 45',
      whatsapp: '21328230945',
      email: 'contact@acrow-dz.com',
      addressSiege: "Cité des Travailleurs, Lot n°9 Groupe 2, 16033 Dar El Beïda, Alger",
      addressDepot: 'Khemis El Khechna, Boumerdès (10 000 m²)',
      hours: 'Dim – Jeu (08h00 – 17h00)',
      facebook: 'https://www.facebook.com/',
      linkedin: 'https://www.linkedin.com/',
      instagram: 'https://www.instagram.com/'
    });
  }
  if (!fs.existsSync(FILES.live)) {
    writeJson(FILES.live, {
      active: false,
      title: 'Live Chantier — ACROW DZ',
      location: 'Alger, Algérie',
      description: 'Suivez nos opérations de coffrage, étaiement et échafaudage en direct depuis le chantier.',
      url: '',
      embedUrl: '',
      updatedAt: new Date().toISOString()
    });
  }
  if (!fs.existsSync(FILES.clients)) {
    const clients = [];
    try {
      const idxHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const imgTags = idxHtml.match(/<img[^>]*class="client-logo"[^>]*>/g) || [];
      imgTags.forEach((tag, i) => {
        const srcM = tag.match(/src="([^"]+)"/i);
        const altM = tag.match(/alt="([^"]*)"/i);
        if (srcM && srcM[1]) {
          clients.push({
            id: i + 1,
            name: (altM && altM[1]) ? altM[1].trim() : `Partenaire ${i + 1}`,
            logo: srcM[1].trim(),
            sector: 'BTP & Industrie'
          });
        }
      });
    } catch (_) {}
    writeJson(FILES.clients, clients);
  }
  if (!fs.existsSync(FILES.videos)) {
    writeJson(FILES.videos, [
      {
        id: 1,
        key: 'oran',
        title: "Silos Céréaliers Stratégiques d'Oran — COSIDER",
        client: 'COSIDER Construction',
        location: 'Oran, Algérie',
        duration: '2:13 · Full HD 1080p',
        src: 'assets/videos/oran-silos-1080p.mp4',
        poster: 'assets/images/projects/silos-oran-cosider/photo_2.png',
        systems: 'Circulaire Grimpant · H20 · Ring-Lock'
      },
      {
        id: 2,
        key: 'simustapha',
        title: 'Silos Portuaires & Agricoles 100 000 T — Si Mustapha',
        client: 'GCB',
        location: 'Si Mustapha, Algérie',
        duration: '2:56 · Full HD 1080p',
        src: 'assets/videos/si-mustapha-1080p.mp4',
        poster: 'assets/images/projects/silos-cereales-si-mustapha/silo-acrow-banner.webp',
        systems: 'Circulaire Glissant · Ring-Lock'
      }
    ]);
  }
  if (!fs.existsSync(FILES.analytics)) {
    writeJson(FILES.analytics, {
      totalViews: 0,
      visitorHashes: [],
      byDay: {},
      byPage: {},
      recent: []
    });
  }
  if (!fs.existsSync(FILES.catalogs)) {
    writeJson(FILES.catalogs, [
      { id: 4, title: 'ACROW Eco-Form Panels', category: 'walls', categoryName: 'Voiles & Murs', norm: 'Pression 60 kN/m²', pdf: 'pdf/acrow-eco-form.pdf', cover: 'assets/images/ebook-covers/acrow-eco-form-cover.webp' },
      { id: 5, title: 'ACROW Big Steel Panel', category: 'walls', categoryName: 'Voiles & Murs', norm: 'Pression 80 kN/m²', pdf: 'pdf/acrow-big-steel-panel.pdf', cover: 'assets/images/ebook-covers/acrow-big-steel-panel-cover.webp' },
      { id: 6, title: 'ACROW TECH-Form Panels', category: 'walls', categoryName: 'Voiles & Murs', norm: 'Pression 80 kN/m²', pdf: 'pdf/acrow-tech-form.pdf', cover: 'assets/images/ebook-covers/acrow-tech-form-cover.webp' },
      { id: 7, title: 'ACROW Dynamic H-20', category: 'walls', categoryName: 'Voiles & Murs', norm: 'Pression 60 kN/m²', pdf: 'pdf/acrow-h20-wall-soldier.pdf', cover: 'assets/images/ebook-covers/acrow-h20-wall-soldier-cover.webp' },
      { id: 8, title: 'ACROW One-Side Shutter', category: 'walls', categoryName: 'Voiles & Murs', norm: 'Voile une face', pdf: 'pdf/acrow-one-side-shutter.pdf', cover: 'assets/images/ebook-covers/acrow-one-side-shutter-cover.webp' },
      { id: 18, title: 'ACROW Vari-Form Advance', category: 'walls', categoryName: 'Voiles & Murs', norm: 'Voiles circulaires', pdf: 'pdf/acrow-vari-form.pdf', cover: 'assets/images/ebook-covers/acrow-vari-form-system-cover.webp' },
      { id: 22, title: 'ACROW Crane Climbing System', category: 'walls', categoryName: 'Voiles & Murs', norm: 'Auto-grimpant', pdf: 'pdf/acrow-crane-climbing.pdf', cover: 'assets/images/ebook-covers/acrow-crane-climbing-system-cover.jpg' },
      { id: 14, title: 'ACROW Shorebrace Frame', category: 'slabs', categoryName: 'Dalles & Poutres', norm: 'Étaiement lourd', pdf: 'pdf/acrow-shorebrace.pdf', cover: 'assets/images/ebook-covers/acrow-shorebrace-frame-cover.jpg' },
      { id: 15, title: 'ACROW Shorebrace Table Form', category: 'slabs', categoryName: 'Dalles & Poutres', norm: 'Tables coffrantes', pdf: 'pdf/acrow-shorebrace-table.pdf', cover: 'assets/images/ebook-covers/acrow-shorebrace-table-form-cover.webp' },
      { id: 11, title: 'ACROW Cup-Lock Scaffolding', category: 'scaffolding', categoryName: 'Échafaudages', norm: 'EN 12810 / BS 1139', pdf: 'pdf/acrow-cup-lock.pdf', cover: 'assets/images/ebook-covers/acrow-cup-lock-system-cover.webp' },
      { id: 12, title: 'ACROW Ring-Lock Shoring', category: 'scaffolding', categoryName: 'Échafaudages', norm: 'EN 12810 / EN 12811', pdf: 'pdf/acrow-ring-lock.pdf', cover: 'assets/images/ebook-covers/acrow-ring-lock-system-cover.webp' },
      { id: 24, title: 'ACROW Tube & Collier', category: 'scaffolding', categoryName: 'Échafaudages', norm: 'EN 39 / EN 74-1', pdf: 'pdf/acrow-tube-collier.pdf', cover: 'assets/images/ebook-covers/acrow-tube-collier-cover.jpg' }
    ]);
  }
  if (!fs.existsSync(FILES.projects)) {
    writeJson(FILES.projects, [
      { id: 1, title: "Silos Céréaliers Stratégiques d'Oran", client: 'COSIDER', sector: 'Bâtiments & Silos', location: 'Oran', photo: 'assets/images/projects/silos-oran-cosider/photo_1.png' },
      { id: 2, title: 'Silos Portuaires & Agricoles de 100 000 Tonnes', client: 'GCB', sector: 'Bâtiments & Silos', location: 'Algérie', photo: 'assets/images/projects/silos-oran-cosider/photo_2.png' },
      { id: 3, title: 'Unités de Séparation & Décarbonatation — Alrar', client: 'GCB / Sonatrach', sector: 'Énergie & Pétrole', location: 'Alrar', photo: 'assets/images/projects/sonatrach-alrar/photo_1.jpg' },
      { id: 4, title: 'Ligne Ferroviaire Mine de Fer Gâra Djebilet — Béchar', client: 'SEROR / SNTF', sector: 'Infrastructures & Rail', location: 'Béchar', photo: 'assets/images/projects/gara-djebilet-bechar/photo_1.jpg' },
      { id: 5, title: "Barrage Hydraulique d'Oued Ksari", client: 'NUROL Construction', sector: 'Barrages & Eau', location: 'Algérie', photo: 'assets/images/projects/barrage-oued-ksari/photo_1.jpg' },
      { id: 6, title: "Stations de Dessalement d'Eau de Mer (Cap Djinet & Oran)", client: 'GCB', sector: 'Barrages & Eau', location: 'Cap Djinet & Oran', photo: 'assets/images/projects/dessalement-boumerdes-oran/photo_1.jpg' },
      { id: 7, title: "Extension du Métro d'Alger (Viaducs & Stations)", client: 'EMA / Cosider', sector: 'Infrastructures & Rail', location: 'Alger', photo: 'assets/images/projects/metro-alger-extension/metro-hd-1-tranchee.jpg' },
      { id: 8, title: "Extension Souterraine de la Ligne du Métro d'Alger", client: 'Cosider TP / EMA', sector: 'Infrastructures & Rail', location: 'Alger', photo: 'assets/images/projects/metro-alger-ligne/photo_1.jpg' },
      { id: 9, title: "Complexe d'Extraction de Gaz & Pétrole", client: 'GCB', sector: 'Énergie & Pétrole', location: 'Algérie', photo: 'assets/images/projects/sonatrach-gaz-petrole/photo_1.jpg' },
      { id: 10, title: 'Nouveau Siège Social SONATRACH', client: 'GCB', sector: 'Bâtiments & Silos', location: 'Alger', photo: 'assets/images/projects/sonatrach-siege-alger/photo_1.jpg' },
      { id: 11, title: '4ème Rocade Sud : Lots 1 & 2 (Hannacha — Berrouaghia)', client: 'ANA', sector: 'Infrastructures & Rail', location: 'Médéa', photo: 'assets/images/projects/quatrieme-rocade-sud/photo_1.jpg' },
      { id: 12, title: "Marina Bay d'Alger & Front de Mer", client: 'Groupe DAHLI', sector: 'Bâtiments & Silos', location: 'Alger', photo: 'assets/images/projects/marina-alger-dahli/photo_1.jpg' }
    ]);
  }
}

seedDefaults();

// ==========================================
// LIVE CAMERA IN-MEMORY RELAY (Zero deps, MJPEG)
// ==========================================
let latestLiveFrame = null; // Buffer (image/jpeg)
let latestLiveFrameAt = 0;
let liveFrameSeq = 0;
const liveStreamClients = new Set(); // active MJPEG HTTP responses
const CAMERA_IDLE_TIMEOUT_MS = 25000;
let cameraStartedAt = 0;
let cameraForceActive = false;

// In-memory online visitor tracker (active within last 3 minutes)
const onlineVisitors = new Map(); // visitorHash -> lastSeenMs
const ONLINE_WINDOW_MS = 3 * 60 * 1000;
const dailyVisitorSets = new Map(); // YYYY-MM-DD -> Set(visitorHash)

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function getVisitorHash(req) {
  const ip = getClientIp(req);
  const ua = String(req.headers['user-agent'] || '');
  return crypto.createHash('sha256').update(`acrow:${ip}:${ua}`).digest('hex').slice(0, 16);
}

function getDeviceType(ua) {
  const s = String(ua || '').toLowerCase();
  if (/iphone|android.*mobile|windows phone|mobile/.test(s)) return 'Mobile';
  if (/ipad|tablet|android/.test(s)) return 'Tablette';
  return 'Desktop';
}

function pruneOnlineVisitors() {
  const now = Date.now();
  for (const [k, ts] of onlineVisitors.entries()) {
    if (now - ts > ONLINE_WINDOW_MS) onlineVisitors.delete(k);
  }
  return onlineVisitors.size;
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function buildAnalyticsSummary() {
  const data = readJson(FILES.analytics, { totalViews: 0, visitorHashes: [], byDay: {}, byPage: {}, recent: [] });
  const todayKey = getTodayKey();
  const todayObj = data.byDay && data.byDay[todayKey] ? data.byDay[todayKey] : { views: 0, uniques: 0 };

  // Last 7 days series
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const rec = (data.byDay && data.byDay[key]) || { views: 0, uniques: 0 };
    last7Days.push({
      date: key,
      label: key.slice(8, 10) + '/' + key.slice(5, 7),
      views: rec.views || 0,
      uniques: rec.uniques || 0
    });
  }

  const topPages = Object.entries(data.byPage || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([page, count]) => ({ page, count }));

  return {
    totalViews: data.totalViews || 0,
    uniqueTotal: Array.isArray(data.visitorHashes) ? data.visitorHashes.length : 0,
    todayViews: todayObj.views || 0,
    todayUniques: todayObj.uniques || 0,
    onlineNow: pruneOnlineVisitors(),
    last7Days,
    topPages,
    recentVisits: Array.isArray(data.recent) ? data.recent.slice(0, 10) : []
  };
}

function isCameraLiveNow() {
  const now = Date.now();
  if (latestLiveFrame && (now - latestLiveFrameAt) < CAMERA_IDLE_TIMEOUT_MS) return true;
  // Grace period right after clicking "Ouvrir ma caméra" while phone sends first 4G frame
  if (cameraStartedAt && (now - cameraStartedAt) < 20000) return true;
  return false;
}

function broadcastMjpegFrame(buf) {
  if (!liveStreamClients.size || !buf) return;
  const header = `--acrowframe\r\nContent-Type: image/jpeg\r\nContent-Length: ${buf.length}\r\n\r\n`;
  const footer = '\r\n';
  for (const clientRes of Array.from(liveStreamClients)) {
    try {
      if (clientRes.destroyed || clientRes.writableEnded) {
        liveStreamClients.delete(clientRes);
        continue;
      }
      clientRes.write(header);
      clientRes.write(buf);
      clientRes.write(footer);
    } catch (_) {
      liveStreamClients.delete(clientRes);
    }
  }
}

function readBinaryBody(req, maxBytes = 600 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Frame too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

// ==========================================
// SESSION MANAGEMENT (In-memory, HttpOnly)
// ==========================================
const SESSIONS = new Map(); // token -> { username, expiresAt }
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};
  raw.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  });
  return out;
}

function getSession(req) {
  const cookies = parseCookies(req);
  const token = cookies.acrow_admin_session;
  if (!token) return null;
  const s = SESSIONS.get(token);
  if (!s) return null;
  if (Date.now() > s.expiresAt) {
    SESSIONS.delete(token);
    return null;
  }
  return { token, ...s };
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function readBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function parseFormPayload(raw, contentType) {
  const ct = (contentType || '').toLowerCase();
  if (ct.includes('application/json')) {
    try { return JSON.parse(raw || '{}'); } catch (_) { return {}; }
  }
  if (ct.includes('application/x-www-form-urlencoded')) {
    const params = new URLSearchParams(raw || '');
    const obj = {};
    for (const [k, v] of params.entries()) obj[k] = v;
    return obj;
  }
  if (ct.includes('multipart/form-data')) {
    const m = (contentType || '').match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    if (!m) return {};
    const boundary = '--' + (m[1] || m[2]).trim();
    const obj = {};
    raw.split(boundary).forEach((part) => {
      const nameMatch = part.match(/name="([^"]+)"/i);
      if (!nameMatch) return;
      const splitIdx = part.indexOf('\r\n\r\n');
      if (splitIdx === -1) return;
      const val = part.slice(splitIdx + 4).replace(/\r\n$/, '');
      if (nameMatch[1] !== 'form-name' && nameMatch[1] !== 'bot-field') {
        obj[nameMatch[1]] = val.trim();
      }
    });
    return obj;
  }
  return {};
}

// Convert YouTube / Vimeo / Facebook Live / raw .mp4/.m3u8 URLs to embeddable iframe URLs
function toEmbedUrl(rawUrl) {
  const u = String(rawUrl || '').trim();
  if (!u) return '';
  try {
    const parsed = new URL(u);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    // YouTube watch, live, shorts, youtu.be
    if (host.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${encodeURIComponent(v)}?autoplay=1&rel=0`;
      const liveMatch = parsed.pathname.match(/^\/live\/([a-zA-Z0-9_-]+)/);
      if (liveMatch) return `https://www.youtube.com/embed/${encodeURIComponent(liveMatch[1])}?autoplay=1&rel=0`;
      if (parsed.pathname.startsWith('/embed/')) return u;
    }
    if (host === 'youtu.be') {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (id) return `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    }
    if (host.includes('vimeo.com')) {
      const m = parsed.pathname.match(/(\d+)/);
      if (m) return `https://player.vimeo.com/video/${m[1]}?autoplay=1`;
    }
    if (host.includes('facebook.com')) {
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false&autoplay=true`;
    }
    if (host.includes('twitch.tv')) {
      const ch = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (ch) return `https://player.twitch.tv/?channel=${encodeURIComponent(ch)}&parent=localhost`;
    }
  } catch (_) {}
  return u;
}

function csvCell(v) {
  const s = String(v == null ? '' : v).replace(/"/g, '""');
  return `"${s}"`;
}

// ==========================================
// HTTP SERVER
// ==========================================
const server = http.createServer(async (req, res) => {
  const rawUrl = req.url || '/';
  const pathname = decodeURI(rawUrl.split('?')[0]);

  try {
    // 1. Public API: Live Chantier status (supports both 'camera' frame relay and 'embed' iframe)
    if (pathname === '/api/public/live' && req.method === 'GET') {
      const live = readJson(FILES.live, { active: false });
      const camLive = isCameraLiveNow();
      if (cameraForceActive && camLive) {
        return sendJson(res, 200, {
          ...live,
          active: true,
          mode: 'camera',
          title: live.title || 'Live Chantier — ACROW DZ',
          location: live.location || 'Chantier ACROW DZ',
          description: live.description || 'Diffusion directe depuis la caméra du chantier.',
          streamUrl: '/api/public/live/stream',
          frameUrl: '/api/public/live/frame',
          frameSeq: liveFrameSeq,
          lastFrameAgeMs: latestLiveFrameAt ? Date.now() - latestLiveFrameAt : null
        });
      }
      if (live.mode === 'camera') {
        return sendJson(res, 200, {
          ...live,
          active: Boolean(live.active && camLive),
          mode: 'camera',
          streamUrl: '/api/public/live/stream',
          frameUrl: '/api/public/live/frame',
          frameSeq: liveFrameSeq,
          lastFrameAgeMs: latestLiveFrameAt ? Date.now() - latestLiveFrameAt : null
        });
      }
      return sendJson(res, 200, { ...live, mode: live.mode || 'embed' });
    }

    // 1b. Public API: Live Camera single latest JPEG frame
    if (pathname === '/api/public/live/frame' && req.method === 'GET') {
      if (!isCameraLiveNow()) {
        res.writeHead(204, { 'Cache-Control': 'no-store' });
        res.end();
        return;
      }
      res.writeHead(200, {
        'Content-Type': 'image/jpeg',
        'Content-Length': latestLiveFrame.length,
        'Cache-Control': 'no-store, no-cache, must-revalidate'
      });
      res.end(latestLiveFrame);
      return;
    }

    // 1c. Public API: Live Camera MJPEG continuous stream (<img src="/api/public/live/stream">)
    if (pathname === '/api/public/live/stream' && req.method === 'GET') {
      res.writeHead(200, {
        'Content-Type': 'multipart/x-mixed-replace; boundary=acrowframe',
        'Cache-Control': 'no-store, no-cache, must-revalidate, pre-check=0, post-check=0, max-age=0',
        'Pragma': 'no-cache',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no'
      });
      liveStreamClients.add(res);
      if (latestLiveFrame) {
        const header = `--acrowframe\r\nContent-Type: image/jpeg\r\nContent-Length: ${latestLiveFrame.length}\r\n\r\n`;
        try {
          res.write(header);
          res.write(latestLiveFrame);
          res.write('\r\n');
        } catch (_) {}
      }
      req.on('close', () => {
        liveStreamClients.delete(res);
      });
      return;
    }

    // 2. Public API: Public settings & content lists
    if (pathname === '/api/public/settings' && req.method === 'GET') {
      return sendJson(res, 200, readJson(FILES.settings, {}));
    }
    if (pathname === '/api/public/catalogs' && req.method === 'GET') {
      return sendJson(res, 200, readJson(FILES.catalogs, []));
    }
    if (pathname === '/api/public/projects' && req.method === 'GET') {
      return sendJson(res, 200, readJson(FILES.projects, []));
    }
    if (pathname === '/api/public/clients' && req.method === 'GET') {
      return sendJson(res, 200, readJson(FILES.clients, []));
    }
    if (pathname === '/api/public/videos' && req.method === 'GET') {
      return sendJson(res, 200, readJson(FILES.videos, []));
    }

    // 2b. Public API: Lightweight Visit Analytics (ignores bots & /admin)
    if (pathname === '/api/public/track' && req.method === 'POST') {
      const ua = String(req.headers['user-agent'] || '');
      if (/bot|crawler|spider|render|uptime|pingdom|curl|wget/i.test(ua)) {
        return sendJson(res, 200, { ok: true, ignored: true });
      }
      const raw = await readBody(req).catch(() => '{}');
      const body = parseFormPayload(raw, req.headers['content-type']);
      const page = String(body.page || '/').split('?')[0].slice(0, 120);
      if (page.startsWith('/admin')) return sendJson(res, 200, { ok: true, ignored: true });

      const vHash = getVisitorHash(req);
      const todayKey = getTodayKey();
      onlineVisitors.set(vHash, Date.now());

      const data = readJson(FILES.analytics, { totalViews: 0, visitorHashes: [], byDay: {}, byPage: {}, recent: [] });
      data.totalViews = (data.totalViews || 0) + 1;

      if (!Array.isArray(data.visitorHashes)) data.visitorHashes = [];
      if (!data.visitorHashes.includes(vHash)) {
        data.visitorHashes.push(vHash);
        if (data.visitorHashes.length > 5000) data.visitorHashes = data.visitorHashes.slice(-5000);
      }

      if (!data.byDay) data.byDay = {};
      if (!data.byDay[todayKey]) data.byDay[todayKey] = { views: 0, uniques: 0 };
      data.byDay[todayKey].views = (data.byDay[todayKey].views || 0) + 1;

      if (!dailyVisitorSets.has(todayKey)) dailyVisitorSets.set(todayKey, new Set());
      const todaySet = dailyVisitorSets.get(todayKey);
      if (!todaySet.has(vHash)) {
        todaySet.add(vHash);
        data.byDay[todayKey].uniques = Math.max(data.byDay[todayKey].uniques || 0, todaySet.size);
      }

      if (!data.byPage) data.byPage = {};
      data.byPage[page] = (data.byPage[page] || 0) + 1;

      if (!Array.isArray(data.recent)) data.recent = [];
      data.recent.unshift({
        at: new Date().toISOString(),
        page,
        device: getDeviceType(ua),
        ref: String(body.ref || '').slice(0, 80)
      });
      if (data.recent.length > 50) data.recent = data.recent.slice(0, 50);

      writeJson(FILES.analytics, data);
      return sendJson(res, 200, { ok: true });
    }

    // 3. Admin Auth Endpoints
    if (pathname === '/api/admin/login' && req.method === 'POST') {
      const raw = await readBody(req);
      const body = parseFormPayload(raw, req.headers['content-type']);
      const auth = readJson(FILES.auth, {});
      if (
        String(body.username || '').trim() === auth.username &&
        verifyPassword(body.password || '', auth)
      ) {
        const token = crypto.randomBytes(32).toString('hex');
        SESSIONS.set(token, { username: auth.username, expiresAt: Date.now() + SESSION_TTL_MS });
        return sendJson(res, 200, { ok: true, username: auth.username }, {
          'Set-Cookie': `acrow_admin_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400`
        });
      }
      return sendJson(res, 401, { ok: false, error: 'Identifiant ou mot de passe incorrect.' });
    }

    if (pathname === '/api/admin/logout' && req.method === 'POST') {
      const session = getSession(req);
      if (session) SESSIONS.delete(session.token);
      return sendJson(res, 200, { ok: true }, {
        'Set-Cookie': 'acrow_admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'
      });
    }

    if (pathname === '/api/admin/me' && req.method === 'GET') {
      const session = getSession(req);
      if (!session) return sendJson(res, 401, { ok: false });
      return sendJson(res, 200, { ok: true, username: session.username });
    }

    // 4. Protected Admin APIs
    if (pathname.startsWith('/api/admin/')) {
      const session = getSession(req);
      if (!session) {
        return sendJson(res, 401, { ok: false, error: 'Non autorisé. Veuillez vous connecter.' });
      }

      // Overview KPIs (includes live counts scanned from site index.html)
      if (pathname === '/api/admin/overview' && req.method === 'GET') {
        const leads = readJson(FILES.leads, []);
        const catalogs = readJson(FILES.catalogs, []);
        const projects = readJson(FILES.projects, []);
        const clients = readJson(FILES.clients, []);
        const videos = readJson(FILES.videos, []);
        const live = readJson(FILES.live, { active: false });
        let models3dCount = 11;
        let pdfFilesCount = 0;
        try {
          const idxHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
          models3dCount = (idxHtml.match(/class="acrow-3d-preset"/g) || []).length || 11;
        } catch (_) {}
        try {
          const pdfDir = path.join(ROOT, 'pdf');
          if (fs.existsSync(pdfDir)) {
            pdfFilesCount = fs.readdirSync(pdfDir).filter((f) => f.toLowerCase().endsWith('.pdf')).length;
          }
        } catch (_) {}
        return sendJson(res, 200, {
          leadsTotal: leads.length,
          leadsNew: leads.filter((l) => l.status === 'new').length,
          leadsInProgress: leads.filter((l) => l.status === 'in_progress').length,
          leadsDone: leads.filter((l) => l.status === 'done').length,
          catalogsCount: catalogs.length,
          projectsCount: projects.length,
          advancedProjectsCount: 2,
          videosInProgressCount: videos.length,
          clientLogosCount: clients.length,
          models3dCount,
          pdfFilesCount,
          languagesCount: 3,
          liveActive: !!live.active,
          liveMode: live.mode || 'embed',
          liveTitle: live.title || '',
          analytics: buildAnalyticsSummary(),
          recentLeads: leads.slice(0, 6)
        });
      }

      // Change password
      if (pathname === '/api/admin/password' && req.method === 'POST') {
        const raw = await readBody(req);
        const body = parseFormPayload(raw, req.headers['content-type']);
        const auth = readJson(FILES.auth, {});
        if (!verifyPassword(body.currentPassword || '', auth)) {
          return sendJson(res, 400, { ok: false, error: 'Mot de passe actuel incorrect.' });
        }
        const nextPw = String(body.newPassword || '');
        if (nextPw.length < 6) {
          return sendJson(res, 400, { ok: false, error: 'Le nouveau mot de passe doit contenir au moins 6 caractères.' });
        }
        const { salt, hash } = hashPassword(nextPw);
        writeJson(FILES.auth, {
          username: body.username ? String(body.username).trim() || auth.username : auth.username,
          salt,
          hash,
          updatedAt: new Date().toISOString()
        });
        return sendJson(res, 200, { ok: true });
      }

      // Leads CSV export
      if (pathname === '/api/admin/leads/export' && req.method === 'GET') {
        const leads = readJson(FILES.leads, []);
        const header = ['Date', 'Type', 'Statut', 'Nom', 'Entreprise', 'Téléphone', 'Email', 'Objet / Prestation', 'Message', 'Note interne'];
        const lines = [header.map(csvCell).join(';')];
        leads.forEach((l) => {
          lines.push([
            l.createdAt, l.source, l.status, l.name, l.company, l.phone, l.email, l.subject, l.message, l.note
          ].map(csvCell).join(';'));
        });
        const csv = '\uFEFF' + lines.join('\r\n');
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="acrow-dz-leads.csv"',
          'Cache-Control': 'no-store'
        });
        res.end(csv);
        return;
      }

      // Leads list
      if (pathname === '/api/admin/leads' && req.method === 'GET') {
        return sendJson(res, 200, readJson(FILES.leads, []));
      }

      // Lead update / delete
      const leadMatch = pathname.match(/^\/api\/admin\/leads\/([^/]+)$/);
      if (leadMatch) {
        const id = decodeURIComponent(leadMatch[1]);
        const leads = readJson(FILES.leads, []);
        const idx = leads.findIndex((l) => String(l.id) === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Demande introuvable.' });
        if (req.method === 'PATCH' || req.method === 'PUT') {
          const body = parseFormPayload(await readBody(req), req.headers['content-type']);
          if (['new', 'in_progress', 'done'].includes(body.status)) leads[idx].status = body.status;
          if (typeof body.note === 'string') leads[idx].note = body.note;
          leads[idx].updatedAt = new Date().toISOString();
          writeJson(FILES.leads, leads);
          return sendJson(res, 200, { ok: true, lead: leads[idx] });
        }
        if (req.method === 'DELETE') {
          leads.splice(idx, 1);
          writeJson(FILES.leads, leads);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Catalogs CRUD
      if (pathname === '/api/admin/catalogs' && req.method === 'GET') {
        return sendJson(res, 200, readJson(FILES.catalogs, []));
      }
      if (pathname === '/api/admin/catalogs' && req.method === 'POST') {
        const body = parseFormPayload(await readBody(req), req.headers['content-type']);
        const catalogs = readJson(FILES.catalogs, []);
        const nextId = catalogs.reduce((m, c) => Math.max(m, Number(c.id) || 0), 0) + 1;
        const item = {
          id: nextId,
          title: String(body.title || 'Nouveau Catalogue').trim(),
          category: String(body.category || 'walls').trim(),
          categoryName: String(body.categoryName || 'Voiles & Murs').trim(),
          norm: String(body.norm || '').trim(),
          pdf: String(body.pdf || '').trim(),
          cover: String(body.cover || 'assets/images/logo.png').trim()
        };
        catalogs.push(item);
        writeJson(FILES.catalogs, catalogs);
        return sendJson(res, 201, { ok: true, item });
      }
      const catMatch = pathname.match(/^\/api\/admin\/catalogs\/([^/]+)$/);
      if (catMatch) {
        const id = Number(catMatch[1]);
        const catalogs = readJson(FILES.catalogs, []);
        const idx = catalogs.findIndex((c) => Number(c.id) === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Catalogue introuvable.' });
        if (req.method === 'PUT' || req.method === 'PATCH') {
          const body = parseFormPayload(await readBody(req), req.headers['content-type']);
          ['title', 'category', 'categoryName', 'norm', 'pdf', 'cover'].forEach((k) => {
            if (typeof body[k] === 'string') catalogs[idx][k] = body[k].trim();
          });
          writeJson(FILES.catalogs, catalogs);
          return sendJson(res, 200, { ok: true, item: catalogs[idx] });
        }
        if (req.method === 'DELETE') {
          catalogs.splice(idx, 1);
          writeJson(FILES.catalogs, catalogs);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Projects CRUD
      if (pathname === '/api/admin/projects' && req.method === 'GET') {
        return sendJson(res, 200, readJson(FILES.projects, []));
      }
      if (pathname === '/api/admin/projects' && req.method === 'POST') {
        const body = parseFormPayload(await readBody(req), req.headers['content-type']);
        const projects = readJson(FILES.projects, []);
        const nextId = projects.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0) + 1;
        const item = {
          id: nextId,
          title: String(body.title || 'Nouveau Projet').trim(),
          client: String(body.client || '').trim(),
          sector: String(body.sector || 'Bâtiments & Silos').trim(),
          location: String(body.location || 'Algérie').trim(),
          photo: String(body.photo || '').trim()
        };
        projects.push(item);
        writeJson(FILES.projects, projects);
        return sendJson(res, 201, { ok: true, item });
      }
      const projMatch = pathname.match(/^\/api\/admin\/projects\/([^/]+)$/);
      if (projMatch) {
        const id = Number(projMatch[1]);
        const projects = readJson(FILES.projects, []);
        const idx = projects.findIndex((p) => Number(p.id) === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Projet introuvable.' });
        if (req.method === 'PUT' || req.method === 'PATCH') {
          const body = parseFormPayload(await readBody(req), req.headers['content-type']);
          ['title', 'client', 'sector', 'location', 'photo'].forEach((k) => {
            if (typeof body[k] === 'string') projects[idx][k] = body[k].trim();
          });
          writeJson(FILES.projects, projects);
          return sendJson(res, 200, { ok: true, item: projects[idx] });
        }
        if (req.method === 'DELETE') {
          projects.splice(idx, 1);
          writeJson(FILES.projects, projects);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Clients / Partners CRUD
      if (pathname === '/api/admin/clients' && req.method === 'GET') {
        return sendJson(res, 200, readJson(FILES.clients, []));
      }
      if (pathname === '/api/admin/clients' && req.method === 'POST') {
        const body = parseFormPayload(await readBody(req), req.headers['content-type']);
        const clients = readJson(FILES.clients, []);
        const nextId = clients.reduce((m, c) => Math.max(m, Number(c.id) || 0), 0) + 1;
        const item = {
          id: nextId,
          name: String(body.name || 'Nouveau Partenaire').trim(),
          logo: String(body.logo || 'assets/images/logo.png').trim(),
          sector: String(body.sector || 'BTP & Industrie').trim()
        };
        clients.push(item);
        writeJson(FILES.clients, clients);
        return sendJson(res, 201, { ok: true, item });
      }
      const cliMatch = pathname.match(/^\/api\/admin\/clients\/([^/]+)$/);
      if (cliMatch) {
        const id = Number(cliMatch[1]);
        const clients = readJson(FILES.clients, []);
        const idx = clients.findIndex((c) => Number(c.id) === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Partenaire introuvable.' });
        if (req.method === 'PUT' || req.method === 'PATCH') {
          const body = parseFormPayload(await readBody(req), req.headers['content-type']);
          ['name', 'logo', 'sector'].forEach((k) => {
            if (typeof body[k] === 'string') clients[idx][k] = body[k].trim();
          });
          writeJson(FILES.clients, clients);
          return sendJson(res, 200, { ok: true, item: clients[idx] });
        }
        if (req.method === 'DELETE') {
          clients.splice(idx, 1);
          writeJson(FILES.clients, clients);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Videos in Progress CRUD
      if (pathname === '/api/admin/videos' && req.method === 'GET') {
        return sendJson(res, 200, readJson(FILES.videos, []));
      }
      if (pathname === '/api/admin/videos' && req.method === 'POST') {
        const body = parseFormPayload(await readBody(req), req.headers['content-type']);
        const videos = readJson(FILES.videos, []);
        const nextId = videos.reduce((m, v) => Math.max(m, Number(v.id) || 0), 0) + 1;
        const item = {
          id: nextId,
          key: String(body.key || `vid-${nextId}`).trim(),
          title: String(body.title || 'Nouvelle Vidéo Chantier').trim(),
          client: String(body.client || 'ACROW DZ').trim(),
          location: String(body.location || 'Algérie').trim(),
          duration: String(body.duration || 'Full HD 1080p').trim(),
          src: String(body.src || '').trim(),
          poster: String(body.poster || 'assets/images/logo.png').trim(),
          systems: String(body.systems || '').trim()
        };
        videos.push(item);
        writeJson(FILES.videos, videos);
        return sendJson(res, 201, { ok: true, item });
      }
      const vidMatch = pathname.match(/^\/api\/admin\/videos\/([^/]+)$/);
      if (vidMatch) {
        const id = Number(vidMatch[1]);
        const videos = readJson(FILES.videos, []);
        const idx = videos.findIndex((v) => Number(v.id) === id);
        if (idx === -1) return sendJson(res, 404, { ok: false, error: 'Vidéo introuvable.' });
        if (req.method === 'PUT' || req.method === 'PATCH') {
          const body = parseFormPayload(await readBody(req), req.headers['content-type']);
          ['key', 'title', 'client', 'location', 'duration', 'src', 'poster', 'systems'].forEach((k) => {
            if (typeof body[k] === 'string') videos[idx][k] = body[k].trim();
          });
          writeJson(FILES.videos, videos);
          return sendJson(res, 200, { ok: true, item: videos[idx] });
        }
        if (req.method === 'DELETE') {
          videos.splice(idx, 1);
          writeJson(FILES.videos, videos);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Settings
      if (pathname === '/api/admin/settings' && req.method === 'GET') {
        return sendJson(res, 200, readJson(FILES.settings, {}));
      }
      if (pathname === '/api/admin/settings' && req.method === 'PUT') {
        const body = parseFormPayload(await readBody(req), req.headers['content-type']);
        const current = readJson(FILES.settings, {});
        const allowed = ['companyName', 'phone', 'whatsapp', 'email', 'addressSiege', 'addressDepot', 'hours', 'facebook', 'linkedin', 'instagram'];
        allowed.forEach((k) => {
          if (typeof body[k] === 'string') current[k] = body[k].trim();
        });
        writeJson(FILES.settings, current);
        return sendJson(res, 200, { ok: true, settings: current });
      }

      // Live Chantier
      if (pathname === '/api/admin/live' && req.method === 'GET') {
        const live = readJson(FILES.live, { active: false });
        return sendJson(res, 200, {
          ...live,
          cameraConnected: isCameraLiveNow(),
          viewers: liveStreamClients.size,
          frameSeq: liveFrameSeq
        });
      }
      if (pathname === '/api/admin/live/frame' && req.method === 'POST') {
        const buf = await readBinaryBody(req);
        if (!buf || buf.length < 100) {
          return sendJson(res, 400, { ok: false, error: 'Image vide.' });
        }
        latestLiveFrame = buf;
        latestLiveFrameAt = Date.now();
        cameraForceActive = true;
        liveFrameSeq += 1;
        broadcastMjpegFrame(buf);
        return sendJson(res, 200, { ok: true, seq: liveFrameSeq, viewers: liveStreamClients.size, bytes: buf.length });
      }
      if (pathname === '/api/admin/live/camera/start' && req.method === 'POST') {
        const body = parseFormPayload(await readBody(req), req.headers['content-type']);
        cameraStartedAt = Date.now();
        cameraForceActive = true;
        const nextLive = {
          active: true,
          mode: 'camera',
          title: String(body.title || 'Live Caméra Chantier — ACROW DZ').trim(),
          location: String(body.location || 'Chantier ACROW DZ').trim(),
          description: String(body.description || 'Diffusion directe depuis la caméra du chantier.').trim(),
          url: '',
          embedUrl: '',
          streamUrl: '/api/public/live/stream',
          updatedAt: new Date().toISOString()
        };
        writeJson(FILES.live, nextLive);
        return sendJson(res, 200, { ok: true, live: nextLive });
      }
      if (pathname === '/api/admin/live/camera/stop' && req.method === 'POST') {
        latestLiveFrame = null;
        latestLiveFrameAt = 0;
        cameraStartedAt = 0;
        cameraForceActive = false;
        const current = readJson(FILES.live, {});
        const nextLive = {
          ...current,
          active: false,
          updatedAt: new Date().toISOString()
        };
        writeJson(FILES.live, nextLive);
        return sendJson(res, 200, { ok: true, live: nextLive });
      }
      if (pathname === '/api/admin/live' && req.method === 'PUT') {
        const body = parseFormPayload(await readBody(req), req.headers['content-type']);
        const rawLiveUrl = String(body.url || '').trim();
        const mode = body.mode === 'camera' ? 'camera' : 'embed';
        const nextLive = {
          active: !!body.active,
          mode,
          title: String(body.title || 'Live Chantier — ACROW DZ').trim(),
          location: String(body.location || 'Algérie').trim(),
          description: String(body.description || '').trim(),
          url: rawLiveUrl,
          embedUrl: mode === 'embed' ? toEmbedUrl(rawLiveUrl) : '',
          streamUrl: mode === 'camera' ? '/api/public/live/stream' : '',
          updatedAt: new Date().toISOString()
        };
        writeJson(FILES.live, nextLive);
        return sendJson(res, 200, { ok: true, live: nextLive });
      }

      return sendJson(res, 404, { ok: false, error: 'Route API introuvable.' });
    }

    // 5. Public POST capture from Contact & Devis forms
    if (req.method === 'POST') {
      const raw = await readBody(req);
      const data = parseFormPayload(raw, req.headers['content-type']);
      if (data.name || data.phone || data.message || data.email || data.prestation) {
        const leads = readJson(FILES.leads, []);
        const isDevis = pathname.includes('devis') || !!data.prestation || !!data.wilaya;
        leads.unshift({
          id: 'LD-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase(),
          source: isDevis ? 'devis' : 'contact',
          status: 'new',
          name: String(data.name || '').trim(),
          company: String(data.company || '').trim(),
          phone: String(data.phone || '').trim(),
          email: String(data.email || '').trim(),
          subject: String(data.subject || data.prestation || 'Demande site web').trim(),
          message: String(data.message || data.details || data.wilaya || '').trim(),
          note: '',
          createdAt: new Date().toISOString()
        });
        writeJson(FILES.leads, leads);
      }
      return sendJson(res, 200, { ok: true });
    }
  } catch (err) {
    console.error('[API ERROR]', err);
    return sendJson(res, 500, { ok: false, error: 'Erreur serveur interne.' });
  }

  // 6. Static Files Server (Block direct access to /data/)
  let reqUrl = pathname;
  if (reqUrl === '/' || reqUrl === '') {
    reqUrl = '/index.html';
  } else if (reqUrl === '/admin' || reqUrl === '/admin/') {
    reqUrl = '/admin.html';
  } else if (reqUrl === '/favicon.ico') {
    reqUrl = '/assets/images/logo.png';
  }

  // Security: block private data directory
  if (reqUrl === '/data' || reqUrl.startsWith('/data/')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  const filePath = path.join(ROOT, reqUrl);

  // Security: prevent directory traversal
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('403 Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      console.log(`[404 NOT FOUND] ${req.method} ${reqUrl}`);
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    console.log(`[200 OK] ${req.method} ${reqUrl}`);

    const ext = path.extname(filePath).toLowerCase();
    const contentType = path.basename(filePath).toLowerCase() === 'manifest.json'
      ? 'application/manifest+json; charset=utf-8'
      : (MIME_TYPES[ext] || 'application/octet-stream');

    // Support range requests for video streaming and PDF byte-range streaming
    if ((ext === '.mp4' || ext === '.pdf') && req.headers.range) {
      const range = req.headers.range;
      const total = stats.size;
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : total - 1;
      const chunksize = (end - start) + 1;

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': contentType
      });

      const fileStream = fs.createReadStream(filePath, { start, end });
      res.on('close', () => {
        if (!fileStream.destroyed) fileStream.destroy();
      });
      fileStream.on('error', () => {
        if (!res.writableEnded) res.end();
      });
      fileStream.pipe(res);
      return;
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-cache'
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    res.on('close', () => {
      if (!stream.destroyed) stream.destroy();
    });
    stream.on('error', () => {
      if (!res.writableEnded) res.end();
    });
    stream.pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur ACROW DZ en écoute sur http://localhost:${PORT}`);
  console.log(`Panneau Admin sécurisé : http://localhost:${PORT}/admin`);
});
