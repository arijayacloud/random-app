import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import express from 'express';
import { z } from 'zod';
import { createLimiter } from './limit.js';
import { CODE_PATTERN, loadRoadmap, saveRoadmap } from './store.js';

const sessionCode = z.string().regex(CODE_PATTERN).describe('Kode sesi 16 karakter yang diberikan pengguna.');
const text = (max) => z.string().trim().min(1).max(max);

const roadmapShape = {
  title: text(160).describe('Judul roadmap.'),
  summary: text(600).describe('Ringkasan strategi belajar, 1-3 kalimat.'),
  weeks: z
    .array(
      z.object({
        week: z.number().int().min(1).max(60),
        theme: text(160).describe('Fokus unik untuk minggu ini.'),
        tasks: z.array(text(400)).min(1).max(12).describe('Alur kerja minggu ini, berurutan dan bisa dicentang.'),
        milestone: text(300).describe('Bukti terukur bahwa minggu ini tercapai.'),
      }),
    )
    .min(1)
    .max(60),
};

const reply = (message) => ({ content: [{ type: 'text', text: message }] });
const fail = (message) => ({ ...reply(message), isError: true });

// Hanya kode sesi baru yang dihitung. 10 per hari supaya satu IP paling banyak memakai 10% dari 100 tempat.
const tooManyNewSessions = createLimiter(10, 24 * 60 * 60 * 1000);

function buildServer(ip) {
  const server = new McpServer(
    { name: 'ai-personalized-roadmap', version: '1.0.0' },
    {
      instructions:
        'Rancang roadmap belajar yang dipersonalisasi lalu simpan dengan save_roadmap memakai kode sesi dari pengguna. Tanyakan tujuan, durasi, waktu per hari, dan level kalau belum disebutkan.',
    },
  );

  server.registerTool(
    'save_roadmap',
    {
      title: 'Simpan roadmap',
      description:
        'Menyimpan (atau mengganti) roadmap belajar rancangan Anda agar tampil di halaman web pengguna. Kirim semua minggu sekaligus.',
      inputSchema: { session_code: sessionCode, ...roadmapShape },
    },
    async ({ session_code, ...roadmap }) => {
      try {
        if (!(await loadRoadmap(session_code)) && tooManyNewSessions(ip)) {
          return fail('Terlalu banyak sesi baru dari alamat ini. Coba lagi besok.');
        }
        await saveRoadmap(session_code, roadmap);
        return reply(`Tersimpan: ${roadmap.weeks.length} minggu. Minta pengguna membuka kembali halaman MCP untuk melihatnya.`);
      } catch (err) {
        return fail(err.message);
      }
    },
  );

  server.registerTool(
    'get_roadmap',
    {
      title: 'Baca roadmap',
      description: 'Membaca roadmap yang sudah disimpan untuk kode sesi ini, misalnya sebelum merevisinya.',
      inputSchema: { session_code: sessionCode },
      annotations: { readOnlyHint: true },
    },
    async ({ session_code }) => {
      const data = await loadRoadmap(session_code);
      return data ? reply(JSON.stringify(data.roadmap)) : fail('Belum ada roadmap untuk kode sesi ini.');
    },
  );

  return server;
}

// Streamable HTTP tanpa status: satu server dan transport baru untuk tiap permintaan.
export function mcpRouter() {
  const router = express.Router();
  router.use((req, res, next) => {
    res.set({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id',
    });
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  router.post('/', express.json({ limit: '300kb' }), async (req, res) => {
    const server = buildServer(req.ip);
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on('close', () => {
      transport.close();
      server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (err) {
      console.error('MCP gagal:', err);
      if (!res.headersSent) res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal error' }, id: null });
    }
  });

  router.all('/', (req, res) =>
    res.status(405).set('Allow', 'POST').json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed' }, id: null }),
  );
  return router;
}
