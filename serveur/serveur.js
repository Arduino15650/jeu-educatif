#!/usr/bin/env node
/*
 * M Chute Libre — serveur du jeu (prévu pour un Raspberry Pi, marche aussi sur PC).
 *
 * - sert le jeu (index.html) et l'éditeur (editeur.html) ;
 * - enregistre le contenu modifié dans l'éditeur dans data/contenu.js ;
 * - garde une sauvegarde de chaque version précédente dans data/sauvegardes/ (les 50 dernières).
 *
 * Lancer :   node serveur/serveur.js         (puis ouvrir http://<adresse-du-pi>:8080)
 * Réglages : serveur/config.json  { "port": 8080, "motDePasse": "..." }
 *            ou variables d'environnement PORT et MCL_MOT_DE_PASSE.
 * Sans mot de passe, on ne peut enregistrer que depuis le Pi lui-même.
 * Aucune dépendance : Node.js 18 ou plus suffit.
 *
 * Utilisé aussi par la version Windows (dossier electron/) : require('./serveur').demarrer({...})
 * avec un dossier de données à part (le contenu modifié n'est pas écrasé par les mises à jour).
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

const ROOT = path.resolve(__dirname, '..');
// Dossier des données modifiables (contenu.js + sauvegardes). Par défaut : data/ du jeu.
let DATA = path.join(ROOT, 'data', 'contenu.js');
let BACKUPS = path.join(ROOT, 'data', 'sauvegardes');
const KEEP_BACKUPS = 50;
const MAX_BODY = 5 * 1024 * 1024;
const { serialize } = require(path.join(ROOT, 'tools', 'exporter-contenu.js'));

function readConfig() {
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8')); } catch (e) { /* facultatif */ }
  return {
    port: +(process.env.PORT || cfg.port || 8080),
    password: process.env.MCL_MOT_DE_PASSE || cfg.motDePasse || ''
  };
}
let CONFIG = readConfig();

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8'
};
// Dossiers et fichiers jamais servis.
const HIDDEN = /(^|\/)(\.git|\.github|node_modules|serveur|tests|sauvegardes|electron|build|dist)(\/|$)|(^|\/)\./;

// ------------------------------------------------------------------ contenu
function parseContent(text) {
  const start = text.indexOf('{'), end = text.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('aucun contenu trouvé');
  return JSON.parse(text.slice(start, end + 1));
}
function readContent() { return parseContent(fs.readFileSync(DATA, 'utf8')); }
function validate(c) {
  if (!c || typeof c !== 'object') return 'contenu vide';
  if (!c.conjugaison || !c.conjugaison.fr || !c.conjugaison.en) return 'conjugaison manquante';
  for (const lang of ['fr', 'en']) {
    const t = c.conjugaison[lang];
    if (!Array.isArray(t.verbs) || !t.levels) return 'verbes ou niveaux manquants (' + lang + ')';
  }
  if (!Array.isArray(c.quiz)) return 'thèmes à questions manquants';
  for (const t of c.quiz) {
    if (!t.id || !t.lang || !Array.isArray(t.items)) return 'thème incomplet : ' + (t.label || t.id || '?');
  }
  return null;
}
function stamp(d) {
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}
function listBackups() {
  try {
    return fs.readdirSync(BACKUPS).filter((f) => /^contenu-\d{8}-\d{6}\.js$/.test(f)).sort().reverse();
  } catch (e) { return []; }
}
function writeContent(content) {
  fs.mkdirSync(BACKUPS, { recursive: true });
  if (fs.existsSync(DATA)) fs.copyFileSync(DATA, path.join(BACKUPS, 'contenu-' + stamp(new Date()) + '.js'));
  listBackups().slice(KEEP_BACKUPS).forEach((f) => fs.unlinkSync(path.join(BACKUPS, f)));
  const tmp = DATA + '.tmp';
  fs.writeFileSync(tmp, serialize(content), 'utf8');
  fs.renameSync(tmp, DATA);
}

// ------------------------------------------------------------------ accès
function isLocal(req) {
  const a = req.socket.remoteAddress || '';
  return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1';
}
function allowed(req) {
  // Version Windows : le mot de passe est vérifié par l'application (empreinte gardée dans le dossier des données).
  if (CONFIG.verify) return !!CONFIG.verify(String(req.headers['x-mot-de-passe'] || ''));
  if (!CONFIG.password) return isLocal(req);
  const given = Buffer.from(String(req.headers['x-mot-de-passe'] || ''));
  const want = Buffer.from(CONFIG.password);
  return given.length === want.length && crypto.timingSafeEqual(given, want);
}

// ------------------------------------------------------------------ HTTP
function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error('contenu trop gros')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function api(req, res, p) {
  if (p === '/api/statut' && req.method === 'GET') {
    const protege = !!(CONFIG.password || CONFIG.verify);
    return send(res, 200, { serveur: true, motDePasse: protege, local: isLocal(req), modifiable: protege ? null : isLocal(req) });
  }
  if (p === '/api/contenu' && req.method === 'GET') return send(res, 200, readContent());
  if (p === '/api/contenu' && req.method === 'PUT') {
    if (!allowed(req)) {
      return send(res, 401, { erreur: (CONFIG.password || CONFIG.verify) ? 'Mot de passe incorrect.' : 'Sans mot de passe configuré, on ne peut enregistrer que depuis le Pi lui-même.' });
    }
    let content;
    try { content = JSON.parse(await readBody(req)); } catch (e) { return send(res, 400, { erreur: 'Contenu illisible : ' + e.message }); }
    const err = validate(content);
    if (err) return send(res, 400, { erreur: 'Contenu refusé : ' + err });
    content.updated = new Date().toISOString();
    writeContent(content);
    console.log(new Date().toLocaleString('fr-FR') + ' — contenu enregistré depuis ' + req.socket.remoteAddress);
    return send(res, 200, { ok: true, updated: content.updated });
  }
  if (p === '/api/sauvegardes' && req.method === 'GET') {
    return send(res, 200, listBackups().map((f) => ({ nom: f, taille: fs.statSync(path.join(BACKUPS, f)).size })));
  }
  const m = p.match(/^\/api\/sauvegardes\/(contenu-\d{8}-\d{6}\.js)$/);
  if (m && req.method === 'GET') {
    if (!listBackups().includes(m[1])) return send(res, 404, { erreur: 'Sauvegarde introuvable.' });
    return send(res, 200, parseContent(fs.readFileSync(path.join(BACKUPS, m[1]), 'utf8')));
  }
  return send(res, 404, { erreur: 'Inconnu.' });
}

function serveFile(req, res, p) {
  if (p === '/') p = '/index.html';
  if (HIDDEN.test(p)) return send(res, 404, '404', 'text/plain');
  // Le contenu vient toujours du dossier de données (il peut être ailleurs que le jeu).
  const f = p === '/data/contenu.js' ? DATA : path.resolve(ROOT, '.' + p);
  if (f !== DATA && f !== ROOT && !f.startsWith(ROOT + path.sep)) return send(res, 403, '403', 'text/plain');
  fs.stat(f, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'Page introuvable', 'text/plain; charset=utf-8');
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
}

function handler(req, res) {
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { return send(res, 400, '400', 'text/plain'); }
  if (p.startsWith('/api/')) {
    api(req, res, p).catch((e) => { console.error(e); send(res, 500, { erreur: 'Erreur du serveur : ' + e.message }); });
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, '405', 'text/plain');
  serveFile(req, res, p);
}

/*
 * Démarre le serveur. Options (toutes facultatives) :
 *   port      : port d'écoute (0 = un port libre au hasard)
 *   hote      : adresse d'écoute ('0.0.0.0' = tout le réseau, '127.0.0.1' = ce PC seulement)
 *   donnees   : dossier où se trouvent contenu.js et sauvegardes/
 *   motDePasse: mot de passe de l'éditeur ('' = enregistrement seulement depuis cet appareil)
 *   verifierMotDePasse: fonction (texte) -> vrai/faux, remplace motDePasse (version Windows)
 * Renvoie une promesse { server, port }.
 */
function demarrer(opts) {
  opts = opts || {};
  if (opts.donnees) {
    DATA = path.join(opts.donnees, 'contenu.js');
    BACKUPS = path.join(opts.donnees, 'sauvegardes');
  }
  if (opts.port !== undefined) CONFIG.port = opts.port;
  if (opts.motDePasse !== undefined) CONFIG.password = opts.motDePasse;
  if (typeof opts.verifierMotDePasse === 'function') CONFIG.verify = opts.verifierMotDePasse;
  const hote = opts.hote || '0.0.0.0';
  return new Promise((resolve, reject) => {
    const server = http.createServer(handler);
    server.once('error', reject);
    server.listen(CONFIG.port, hote, () => resolve({ server, port: server.address().port }));
  });
}

module.exports = { demarrer };

if (require.main === module) {
  demarrer().then(() => {
    const ips = [];
    Object.values(os.networkInterfaces()).forEach((list) => (list || []).forEach((n) => {
      if (n.family === 'IPv4' && !n.internal) ips.push(n.address);
    }));
    console.log('M Chute Libre — serveur prêt sur le port ' + CONFIG.port);
    console.log('  Jeu     : http://localhost:' + CONFIG.port + '/');
    ips.forEach((ip) => console.log('  Éditeur : http://' + ip + ':' + CONFIG.port + '/editeur.html'));
    console.log(CONFIG.password ? '  Enregistrement protégé par mot de passe.' : '  Pas de mot de passe : enregistrement seulement depuis le Pi.');
  }).catch((e) => { console.error('Démarrage impossible : ' + e.message); process.exit(1); });
}
