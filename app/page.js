'use client';
import { useEffect, useRef, useState } from 'react';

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

  const weeks = result?.roadmap.weeks ?? [];
  const total = weeks.reduce((n, w) => n + w.tasks.length, 0);
  const checked = Object.values(done).filter(Boolean).length;
  const percent = total ? Math.round((checked / total) * 100) : 0;
  const allOpen = weeks.length > 0 && weeks.every((w) => open[w.week]);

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
          <section ref={resultRef} className="result">
            <div className="card summary">
              <div className="ring" style={{ '--p': percent }}>
                <span>{percent}%</span>
              </div>
              <div>
                <span className="pill">{result.source === 'ai' ? 'Disusun oleh AI' : 'Disusun dari template'}</span>
                <h2>{result.roadmap.title}</h2>
                <p>{result.roadmap.summary}</p>
                <small>
                  {checked} dari {total} tugas selesai
                </small>
              </div>
            </div>

            <div className="toolbar">
              <h3>Linimasa</h3>
              <button type="button" onClick={() => setOpen(allOpen ? {} : Object.fromEntries(weeks.map((w) => [w.week, true])))}>
                {allOpen ? 'Tutup semua' : 'Buka semua'}
              </button>
            </div>

            <ol className="timeline">
              {weeks.map((w) => {
                const count = w.tasks.filter((_, i) => done[`${w.week}-${i}`]).length;
                const complete = count === w.tasks.length;
                return (
                  <li key={w.week} className={complete ? 'complete' : ''}>
                    <span className="dot">{complete ? '✓' : w.week}</span>
                    <div className="card week">
                      <button type="button" className="week-head" aria-expanded={!!open[w.week]} onClick={() => setOpen({ ...open, [w.week]: !open[w.week] })}>
                        <span>
                          <small>Minggu {w.week}</small>
                          <strong>{w.theme}</strong>
                        </span>
                        <span className="count">
                          {count}/{w.tasks.length}
                        </span>
                      </button>
                      {open[w.week] && (
                        <div className="week-body">
                          {w.tasks.map((task, i) => {
                            const id = `${w.week}-${i}`;
                            return (
                              <label className="task" key={id}>
                                <input type="checkbox" checked={!!done[id]} onChange={(e) => setDone({ ...done, [id]: e.target.checked })} />
                                <span>{task}</span>
                              </label>
                            );
                          })}
                          <p className="milestone">🎯 {w.milestone}</p>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </main>
    </>
  );
}
