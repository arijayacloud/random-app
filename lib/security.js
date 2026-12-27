import { createLimiter } from './limit.js';

// Next.js menyisipkan skrip inline, jadi 'unsafe-inline' tetap diperlukan untuk script dan style.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

export function securityHeaders({ dev = false } = {}) {
  return (req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Strict-Transport-Security': 'max-age=31536000',
    });
    // Mode dev Next.js butuh eval dan websocket, jadi CSP hanya untuk produksi.
    if (!dev) res.set('Content-Security-Policy', CSP);
    next();
  };
}

export function rateLimit(max, windowMs) {
  const blocked = createLimiter(max, windowMs);
  return (req, res, next) => {
    if (!blocked(req.ip)) return next();
    res.status(429).json({ error: 'Terlalu banyak permintaan. Coba lagi sebentar.' });
  };
}

// Tanpa ini Express mengirim stack trace (termasuk path server) saat body rusak.
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Terjadi kesalahan di server.' : 'Permintaan tidak valid.' });
}
