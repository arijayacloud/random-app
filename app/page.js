'use client';
import { useEffect, useState } from 'react';

const EXAMPLES = [
  ['Belajar Mandarin', 90],
  ['Belajar Python untuk pemula', 60],
  ['Persiapan interview', 30],
  ['Roadmap menjadi Data Analyst', 180],
];
const KEY = 'roadmap-v1';

export default function Home() {
  const [form, setForm] = useState({ goal: '', days: 90, hours: 1, level: 'pemula' });
  const [result, setResult] = useState(null);
  const [done, setDone] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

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

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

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
    } catch (err) {
      setError(err.message || 'Gagal membuat roadmap.');
    } finally {
      setBusy(false);
    }
  }

  const weeks = result?.roadmap.weeks ?? [];
  const total = weeks.reduce((n, w) => n + w.tasks.length, 0);
  const checked = Object.values(done).filter(Boolean).length;
  const percent = total ? Math.round((checked / total) * 100) : 0;

  return (
    <main>
      <header>
        <h1>AI Personalized Roadmap</h1>
        <p>Pilih tujuan dan waktu yang Anda punya, lalu dapatkan rencana belajar mingguan.</p>
      </header>

      <form onSubmit={submit} className="card">
        <label>
          Tujuan belajar
          <input value={form.goal} onChange={set('goal')} placeholder="Contoh: Belajar Mandarin" required minLength={3} maxLength={200} />
        </label>
        <div className="chips">
          {EXAMPLES.map(([goal, days]) => (
            <button type="button" key={goal} onClick={() => setForm({ ...form, goal, days })}>
              {goal}
            </button>
          ))}
        </div>
        <div className="row">
          <label>
            Durasi (hari)
            <input type="number" min="7" max="365" value={form.days} onChange={set('days')} required />
          </label>
          <label>
            Jam per hari
            <input type="number" min="0.5" max="12" step="0.5" value={form.hours} onChange={set('hours')} required />
          </label>
          <label>
            Level
            <select value={form.level} onChange={set('level')}>
              <option value="pemula">Pemula</option>
              <option value="menengah">Menengah</option>
              <option value="mahir">Mahir</option>
            </select>
          </label>
        </div>
        <button className="primary" disabled={busy}>{busy ? 'Menyusun…' : 'Buat roadmap'}</button>
        {error && <p className="error">{error}</p>}
      </form>

      {result && (
        <section>
          <h2>{result.roadmap.title}</h2>
          <p>{result.roadmap.summary}</p>
          <p className="badge">{result.source === 'ai' ? 'Disusun oleh AI' : 'Disusun dari template'}</p>
          <progress max="100" value={percent} />
          <p>{percent}% selesai ({checked}/{total} tugas)</p>
          {weeks.map((w) => (
            <article className="card" key={w.week}>
              <h3>Minggu {w.week}: {w.theme}</h3>
              {w.tasks.map((task, i) => {
                const id = `${w.week}-${i}`;
                return (
                  <label className="task" key={id}>
                    <input type="checkbox" checked={!!done[id]} onChange={(e) => setDone({ ...done, [id]: e.target.checked })} />
                    <span>{task}</span>
                  </label>
                );
              })}
              <small>Target: {w.milestone}</small>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
