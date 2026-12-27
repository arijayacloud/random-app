export default function RoadmapView({ ref, roadmap, label, done, setDone, open, setOpen }) {
  const weeks = roadmap.weeks;
  const total = weeks.reduce((n, w) => n + w.tasks.length, 0);
  const checked = Object.values(done).filter(Boolean).length;
  const percent = total ? Math.round((checked / total) * 100) : 0;
  const allOpen = weeks.every((w) => open[w.week]);

  return (
    <section ref={ref} className="result">
      <div className="card summary">
        <div className="ring" style={{ '--p': percent }}>
          <span>{percent}%</span>
        </div>
        <div>
          <span className="pill">{label}</span>
          <h2>{roadmap.title}</h2>
          <p>{roadmap.summary}</p>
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
  );
}
