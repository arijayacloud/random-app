import express from 'express';
import { parseInput, buildRoadmap } from './generator.js';
import { generateWithClaude, aiEnabled } from './ai.js';
import { mcpRouter } from './mcp.js';
import { errorHandler, rateLimit } from './security.js';
import { CODE_PATTERN, loadRoadmap } from './store.js';

// Batas sederhana per IP agar endpoint publik tidak menguras kuota API.
const hits = new Map();
function limited(ip, max = 10, windowMs = 60 * 60 * 1000) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > max;
}

export function apiRouter() {
  const router = express.Router();
  router.use(rateLimit(240, 60 * 1000));
  // Server MCP punya parser body sendiri (roadmap lebih besar dari batas 10kb).
  router.use('/mcp', mcpRouter());
  router.use(express.json({ limit: '10kb' }));

  // Kode sesi dikirim lewat header, bukan URL, supaya tidak tercatat di log akses.
  router.get('/session', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const code = req.get('x-session-code') ?? '';
    if (!CODE_PATTERN.test(code)) return res.status(400).json({ error: 'Kode sesi tidak valid.' });
    res.json((await loadRoadmap(code)) ?? { roadmap: null });
  });

  router.get('/health', (req, res) => res.json({ ok: true, ai: aiEnabled() }));

  router.post('/roadmap', async (req, res) => {
    const { input, error } = parseInput(req.body);
    if (error) return res.status(400).json({ error });

    if (aiEnabled() && !limited(req.ip)) {
      try {
        return res.json({ source: 'ai', roadmap: await generateWithClaude(input) });
      } catch (err) {
        console.error('AI gagal, pakai template:', err.message);
      }
    }
    res.json({ source: 'template', roadmap: buildRoadmap(input) });
  });

  router.use(errorHandler);
  return router;
}
