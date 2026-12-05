/**
 * MUANA BITINDA — Serveur statique de prévisualisation / démo
 * ------------------------------------------------------------
 * Zéro dépendance (Node.js >= 18, modules natifs uniquement).
 * Sert la plateforme (index.html) en mode démo autonome :
 * hors Google Apps Script, le front utilise ses données de
 * démonstration persistées dans le navigateur (localStorage).
 *
 * En production, la plateforme est déployée comme application
 * web Google Apps Script (voir README.md, section Déploiement).
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = __dirname;
const INDEX_FILE = path.join(ROOT, 'index.html');

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (e) {
    pathname = '/';
  }

  // En-têtes de sécurité de base
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (pathname === '/api/health') {
    return sendJson(res, 200, {
      success: true,
      app: 'MUANA BITINDA',
      version: '4.0.0',
      mode: 'demo-statique',
      message: 'Plateforme logistique opérationnelle',
      date: new Date().toISOString()
    });
  }

  if (pathname.startsWith('/api/')) {
    return sendJson(res, 404, { success: false, message: 'Ressource introuvable' });
  }

  // Toutes les autres routes servent l'application (SPA mono-fichier)
  fs.readFile(INDEX_FILE, (err, data) => {
    if (err) {
      return sendJson(res, 500, { success: false, message: 'index.html introuvable' });
    }
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': data.length,
      'Cache-Control': 'no-cache'
    });
    res.end(data);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`MUANA BITINDA — plateforme logistique : http://${HOST}:${PORT}`);
  console.log('Mode démo autonome (comptes : partenaire@demo.muana / admin@demo.muana)');
});
