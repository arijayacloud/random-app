export const LEVELS = ['pemula', 'menengah', 'mahir'];

export function parseInput(body) {
  const goal = String(body?.goal ?? '').trim();
  const days = Number(body?.days);
  const hours = Number(body?.hours);
  const level = LEVELS.includes(body?.level) ? body.level : 'pemula';
  if (goal.length < 3 || goal.length > 200) return { error: 'Tujuan belajar harus 3-200 karakter.' };
  if (!Number.isInteger(days) || days < 7 || days > 365) return { error: 'Durasi harus 7-365 hari.' };
  if (!(hours >= 0.5 && hours <= 12)) return { error: 'Waktu belajar harus 0,5-12 jam per hari.' };
  return { input: { goal, days, hours, level } };
}

const TRACKS = [
  {
    match: /mandarin|hsk|jepang|korea|inggris|english|bahasa|ielts|toefl/i,
    phases: [
      ['Bunyi dan pelafalan', 'Pelajari sistem bunyi dan intonasi', 'Rekam suara sendiri lalu bandingkan dengan penutur asli'],
      ['Kosakata inti', 'Hafalkan kosakata frekuensi tinggi dengan spaced repetition', 'Buat kalimat dari tiap kata baru'],
      ['Tata bahasa dan kalimat', 'Pelajari pola kalimat dasar', 'Tulis jurnal pendek setiap hari'],
      ['Percakapan', 'Latihan dialog situasi nyata', 'Ngobrol dengan partner atau komunitas bahasa'],
    ],
  },
  {
    match: /interview|wawancara/i,
    phases: [
      ['Riset dan CV', 'Pelajari perusahaan dan posisi yang dituju', 'Rapikan CV dan portofolio'],
      ['Teknis dan studi kasus', 'Latih soal yang sering muncul', 'Jelaskan solusi dengan suara keras'],
      ['Perilaku', 'Susun cerita dengan metode STAR', 'Latih jawaban kelebihan dan kelemahan'],
      ['Simulasi', 'Lakukan mock interview', 'Perbaiki dari umpan balik'],
    ],
  },
  {
    match: /data analyst|analis data|data/i,
    phases: [
      ['Spreadsheet dan statistik', 'Kuasai fungsi dan pivot table', 'Pelajari statistik deskriptif'],
      ['SQL', 'Latih SELECT, JOIN, dan GROUP BY', 'Analisis satu dataset publik'],
      ['Visualisasi dan Python', 'Bersihkan data dengan pandas', 'Buat dashboard interaktif'],
      ['Portofolio', 'Kerjakan studi kasus dari awal sampai rekomendasi', 'Publikasikan portofolio'],
    ],
  },
  {
    match: /python|javascript|program|coding|web|react/i,
    phases: [
      ['Dasar sintaks', 'Pelajari variabel, tipe data, dan percabangan', 'Selesaikan latihan kecil setiap hari'],
      ['Struktur data dan fungsi', 'Latih list, objek, dan fungsi', 'Buat program command line sederhana'],
      ['Alat dan pustaka', 'Pakai Git dan GitHub', 'Coba pustaka populer dan baca dokumentasinya'],
      ['Proyek', 'Bangun satu proyek utuh', 'Deploy dan minta review'],
    ],
  },
];

const GENERIC = [
  ['Fondasi', 'Petakan istilah dan konsep dasar', 'Kumpulkan 2-3 sumber belajar utama'],
  ['Pendalaman', 'Pelajari topik inti satu per satu', 'Buat ringkasan dengan kata sendiri'],
  ['Praktik', 'Kerjakan latihan nyata', 'Minta umpan balik dari yang lebih ahli'],
  ['Proyek akhir', 'Hasilkan satu karya yang bisa ditunjukkan', 'Evaluasi dan susun rencana lanjutan'],
];

export function buildRoadmap({ goal, days, hours, level }) {
  const phases = TRACKS.find((t) => t.match.test(goal))?.phases ?? GENERIC;
  const total = Math.ceil(days / 7);
  const weeks = Array.from({ length: total }, (_, i) => {
    const p = Math.floor((i * phases.length) / total);
    const [theme, ...tasks] = phases[p];
    const last = i === total - 1 || Math.floor(((i + 1) * phases.length) / total) !== p;
    const daysThisWeek = Math.min(7, days - i * 7);
    return {
      week: i + 1,
      theme,
      tasks: [...tasks, `Alokasikan ${Math.round(daysThisWeek * hours * 10) / 10} jam minggu ini, tutup dengan review`],
      milestone: last ? `Tahap "${theme}" selesai` : `Lanjutkan "${theme}"`,
    };
  });
  return {
    title: `${goal} (${days} hari)`,
    summary: `Rencana ${total} minggu untuk level ${level}, ${hours} jam per hari.`,
    weeks,
  };
}
