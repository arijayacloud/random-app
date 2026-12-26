import express from 'express';
import { parseInput, buildRoadmap } from './generator.js';
import { generateWithClaude, aiEnabled } from './ai.js';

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
  router.use(express.json({ limit: '10kb' }));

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

  return router;
}
