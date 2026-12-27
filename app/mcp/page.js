'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import RoadmapView from '../components/RoadmapView';

const KEY = 'roadmap-mcp';
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => ALPHABET[b % ALPHABET.length]).join('');

const clients = (url) => [
  ['claude', 'Claude (web / Desktop)', `Buka claude.ai/customize/connectors → + Add → Add custom connector.\nIsi URL di bawah, pilih "No sign-in", lalu Add.`, url],
  ['claude-code', 'Claude Code', 'Jalankan di terminal:', `claude mcp add --transport http roadmap ${url}`],
  ['codex', 'Codex CLI', 'Tambahkan ke ~/.codex/config.toml:', `[mcp_servers.roadmap]\nurl = "${url}"`],
  ['lain', 'Chatbot lain', 'Tambahkan server MCP jenis Streamable HTTP, tanpa login, dengan URL:', url],
];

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
  const [tab, setTab] = useState('claude');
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
        const data = await (await fetch(`/api/session/${code}`)).json();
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
  const [, , hint, snippet] = clients(url).find(([id]) => id === tab);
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
          <Link href="/" className="mcp-link">
            ← Kembali ke generator
          </Link>
        </header>

        <div className="card form">
          <section className="step">
            <h2>1. Hubungkan server MCP</h2>
            <p>Cukup sekali per chatbot.</p>
            <div className="quick">
              {clients(url).map(([id, label]) => (
                <button type="button" key={id} className={tab === id ? 'active' : ''} aria-pressed={tab === id} onClick={() => setTab(id)}>
                  {label}
                </button>
              ))}
            </div>
            <p className="hint">{hint}</p>
            <Copy value={snippet} />
          </section>

          <section className="step">
            <h2>2. Salin prompt ke chatbot</h2>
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
