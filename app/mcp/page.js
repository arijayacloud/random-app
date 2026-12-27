'use client';
import { useEffect, useState } from 'react';
import RoadmapView from '../components/RoadmapView';

const KEY = 'roadmap-mcp';
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => ALPHABET[b % ALPHABET.length]).join('');

const configFor = (url) => JSON.stringify({ mcpServers: { roadmap: { type: 'http', url } } }, null, 2);

const installPromptFor = (url) => `Tolong pasang server MCP berikut ke dirimu sendiri dengan nama "roadmap". Jenisnya Streamable HTTP, tanpa login.

${configFor(url)}

Aturan:
- Sesuaikan formatnya dengan aplikasimu (Claude Code: perintah "claude mcp add" atau .mcp.json; Codex: tabel [mcp_servers.roadmap] berisi url di ~/.codex/config.toml).
- Tambahkan saja, jangan ubah atau hapus server dan pengaturan lain.
- Kalau kamu tidak bisa mengubah konfigurasi sendiri, pandu saya langkah demi langkah.
- Setelah selesai, beri tahu kalau saya perlu memulai ulang sesi, lalu cek apakah tool save_roadmap sudah tersedia.`;

const promptFor = (code) => `Kamu adalah perancang roadmap belajar saya. Gunakan server MCP "roadmap".

Data saya:
- Tujuan belajar: [ISI TUJUAN ANDA]
- Durasi: [misal 90] hari
- Waktu belajar: [misal 1] jam per hari
- Level sekarang: [pemula / menengah / mahir]

Langkah:
1. Kalau ada data di atas yang belum saya isi, atau tujuannya masih terlalu umum, tanyakan dulu (maksimal 3 pertanyaan).
2. Rancang workflow belajar per minggu. Jumlah minggu = durasi dibagi 7, dibulatkan ke atas. Tiap minggu punya fokus unik, 3-6 tugas konkret berurutan yang sesuai waktu saya, dan milestone yang bisa diukur.
3. Simpan dengan tool save_roadmap, session_code: ${code}
4. Setelah tersimpan, ringkas rencananya dan tanyakan apakah ada yang mau diubah. Kalau ada revisi, simpan ulang dengan kode yang sama.`;

function Copy({ value }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }
  return (
    <div className="copy">
      <pre>{value}</pre>
      <button type="button" onClick={copy}>
        {copied ? 'Tersalin ✓' : 'Salin'}
      </button>
    </div>
  );
}

export default function McpPage() {
  const [state, setState] = useState(null);
  const [url, setUrl] = useState('');

  useEffect(() => {
    setUrl(`${location.origin}/api/mcp`);
    let saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(KEY));
    } catch {}
    setState(saved?.code ? saved : { code: newCode(), roadmap: null, updatedAt: 0, done: {}, open: { 1: true } });
  }, []);

  useEffect(() => {
    if (state) sessionStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const code = state?.code;
  useEffect(() => {
    if (!code) return;
    let stop = false;
    async function check() {
      try {
        const data = await (await fetch('/api/session', { headers: { 'x-session-code': code } })).json();
        if (stop || !data.roadmap) return;
        setState((s) =>
          s.code === code && data.updatedAt !== s.updatedAt
            ? { ...s, roadmap: data.roadmap, updatedAt: data.updatedAt, done: {}, open: { 1: true } }
            : s,
        );
      } catch {}
    }
    check();
    const timer = setInterval(() => !document.hidden && check(), 4000);
    document.addEventListener('visibilitychange', check);
    return () => {
      stop = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [code]);

  if (!state) return null;
  const set = (key) => (value) => setState((s) => ({ ...s, [key]: value }));

  return (
    <>
      <div className="backdrop" aria-hidden="true" />
      <main>
        <header className="hero">
          <span className="pill">🔌 Model Context Protocol</span>
          <h1>
            Biar <em>AI Anda</em> yang merancang
          </h1>
          <p>Hubungkan chatbot, salin prompt, dan roadmapnya muncul di halaman ini.</p>
        </header>

        <div className="card form">
          <section className="step">
            <h2>1. Hubungkan server MCP</h2>
            <p>Cukup sekali. Salin prompt ini ke Claude Code, Codex, atau agen lain, dan biarkan ia memasangnya sendiri.</p>
            <Copy value={installPromptFor(url)} />
            <p className="hint">Mau pasang manual? Ini konfigurasi JSON-nya:</p>
            <Copy value={configFor(url)} />
            <p className="hint">
              Claude web/Desktop tidak bisa memasang sendiri: buka claude.ai/customize/connectors → + Add → Add custom connector, isi {url}, pilih
              "No sign-in".
            </p>
          </section>

          <section className="step">
            <h2>2. Salin prompt roadmap</h2>
            <p>Isi bagian dalam [kurung siku] sebelum dikirim.</p>
            <Copy value={promptFor(state.code)} />
          </section>

          <section className="step">
            <h2>3. Tunggu hasilnya</h2>
            <p role="status">
              {state.roadmap ? '✅ Roadmap diterima. Revisi dari chatbot akan otomatis muncul.' : '⏳ Menunggu roadmap dari AI Anda…'}
            </p>
            <p>
              Disimpan di Session Storage browser ini dan hilang kalau tab ditutup. Server hanya menitipkannya maksimal 24 jam. Jangan bagikan prompt
              berisi kode sesi Anda.
            </p>
            <button type="button" className="link" onClick={() => setState({ code: newCode(), roadmap: null, updatedAt: 0, done: {}, open: { 1: true } })}>
              Mulai sesi baru
            </button>
          </section>
        </div>

        {state.roadmap && (
          <RoadmapView
            roadmap={state.roadmap}
            label="Dirancang oleh AI Anda"
            done={state.done}
            setDone={set('done')}
            open={state.open}
            setOpen={set('open')}
          />
        )}
      </main>
    </>
  );
}
