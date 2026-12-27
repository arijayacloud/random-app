'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import RoadmapView from './components/RoadmapView';

const EXAMPLES = [
  { icon: '🀄', goal: 'Belajar Mandarin', days: 90 },
  { icon: '🐍', goal: 'Belajar Python untuk pemula', days: 60 },
  { icon: '💼', goal: 'Persiapan interview', days: 30 },
  { icon: '📊', goal: 'Roadmap menjadi Data Analyst', days: 180 },
];
const DURATIONS = [30, 60, 90, 180];
const LEVELS = [
  ['pemula', 'Pemula'],
  ['menengah', 'Menengah'],
  ['mahir', 'Mahir'],
];
const KEY = 'roadmap-v1';

export default function Home() {
  const [form, setForm] = useState({ goal: '', days: 90, hours: 1, level: 'pemula' });
  const [result, setResult] = useState(null);
  const [done, setDone] = useState({});
  const [open, setOpen] = useState({ 1: true });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const resultRef = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved?.result) {
        setForm(saved.form);
        setResult(saved.result);
        setDone(saved.done ?? {});
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (result) localStorage.setItem(KEY, JSON.stringify({ form, result, done }));
  }, [form, result, done]);

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/roadmap', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...form, days: Number(form.days), hours: Number(form.hours) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      setDone({});
      setOpen({ 1: true });
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    } catch (err) {
      setError(err.message || 'Gagal membuat roadmap.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="backdrop" aria-hidden="true" />
      <main>
        <header className="hero">
          <span className="pill">✨ AI Personalized Roadmap</span>
          <h1>
            Ubah tujuan belajar jadi <em>rencana mingguan</em>
          </h1>
          <p>Ceritakan apa yang ingin Anda kuasai dan berapa waktu yang Anda punya.</p>
          <Link href="/mcp" className="mcp-link">
            🔌 Rancang pakai AI Anda sendiri (MCP) →
          </Link>
        </header>

        <form onSubmit={submit} className="card form">
          <label className="field">
            <span>Apa tujuan belajar Anda?</span>
            <input
              className="goal"
              value={form.goal}
              onChange={(e) => update({ goal: e.target.value })}
              placeholder="Contoh: Belajar Mandarin"
              required
              minLength={3}
              maxLength={200}
            />
          </label>

          <div className="examples">
            {EXAMPLES.map(({ icon, goal, days }) => (
              <button
                type="button"
                key={goal}
                className={form.goal === goal ? 'example active' : 'example'}
                aria-pressed={form.goal === goal}
                onClick={() => update({ goal, days })}
              >
                <span className="icon">{icon}</span>
                <span>
                  {goal}
                  <small>{days} hari</small>
                </span>
              </button>
            ))}
          </div>

          <div className="row">
            <div className="field">
              <label htmlFor="days">Durasi (hari)</label>
              <input id="days" type="number" min="7" max="365" required value={form.days} onChange={(e) => update({ days: e.target.value })} />
              <div className="quick">
                {DURATIONS.map((d) => (
                  <button type="button" key={d} className={Number(form.days) === d ? 'active' : ''} onClick={() => update({ days: d })}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="hours">
                Waktu per hari <b>{form.hours} jam</b>
              </label>
              <input id="hours" type="range" min="0.5" max="12" step="0.5" value={form.hours} onChange={(e) => update({ hours: e.target.value })} />
            </div>
          </div>

          <fieldset className="segmented">
            <legend>Level saat ini</legend>
            {LEVELS.map(([value, label]) => (
              <label key={value} className={form.level === value ? 'active' : ''}>
                <input type="radio" name="level" value={value} checked={form.level === value} onChange={() => update({ level: value })} />
                {label}
              </label>
            ))}
          </fieldset>

          <button className="primary" disabled={busy}>
            {busy ? (
              <>
                <span className="spinner" /> Menyusun roadmap…
              </>
            ) : (
              'Buat roadmap saya →'
            )}
          </button>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </form>

        {result && (
          <RoadmapView
            ref={resultRef}
            roadmap={result.roadmap}
            label={result.source === 'ai' ? 'Disusun oleh AI' : 'Disusun dari template'}
            done={done}
            setDone={setDone}
            open={open}
            setOpen={setOpen}
          />
        )}
      </main>
    </>
  );
}
