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

// Tiap fase: [nama, ...4 topik], tiap topik: [judul, tugas 1, tugas 2].
const TRACKS = [
  {
    match: /mandarin|hsk|jepang|korea|inggris|english|bahasa|ielts|toefl/i,
    phases: [
      ['Pelafalan',
        ['Bunyi dasar', 'Pelajari sistem bunyi bahasa target', 'Tirukan audio penutur asli'],
        ['Intonasi dan nada', 'Latih pola intonasi atau nada', 'Rekam suara sendiri lalu bandingkan'],
        ['Sistem tulisan', 'Kenali huruf atau karakter paling umum', 'Latih menulis sambil melafalkan'],
        ['Salam dan perkenalan', 'Hafalkan ungkapan sapaan', 'Rekam perkenalan diri satu menit']],
      ['Kosakata',
        ['Kehidupan sehari-hari', 'Hafalkan kata benda dan kerja yang sering dipakai', 'Pasang label pada benda di rumah'],
        ['Angka, waktu, dan jadwal', 'Latih menyebut angka, jam, dan tanggal', 'Ceritakan jadwal harian'],
        ['Makanan dan belanja', 'Kumpulkan kosakata memesan dan membeli', 'Simulasikan belanja di pasar'],
        ['Perjalanan dan arah', 'Pelajari kosakata transportasi dan lokasi', 'Latih bertanya dan memberi arah']],
      ['Tata bahasa',
        ['Kalimat dasar', 'Pelajari urutan kata dan kalimat positif', 'Buat 20 kalimat sederhana'],
        ['Tanya dan negasi', 'Kuasai kata tanya dan bentuk negatif', 'Ubah kalimat positif jadi tanya'],
        ['Menyatakan waktu', 'Bedakan lampau, sekarang, dan rencana', 'Tulis jurnal pendek'],
        ['Kalimat majemuk', 'Pelajari kata penghubung', 'Gabungkan kalimat jadi satu paragraf']],
      ['Percakapan',
        ['Menyimak', 'Dengarkan podcast atau video pendek', 'Catat frasa yang berulang'],
        ['Dialog situasi nyata', 'Latih dialog restoran, toko, dan kantor', 'Ngobrol dengan partner bahasa'],
        ['Bercerita dan berpendapat', 'Ceritakan pengalaman selama dua menit', 'Sampaikan pendapat beserta alasan'],
        ['Simulasi ujian', 'Kerjakan contoh soal tingkat target', 'Bahas kesalahan satu per satu']],
    ],
  },
  {
    match: /interview|wawancara/i,
    phases: [
      ['Persiapan',
        ['Riset perusahaan', 'Pelajari produk, nilai, dan berita perusahaan', 'Tulis alasan ingin bergabung'],
        ['Bedah lowongan', 'Cocokkan syarat dengan pengalaman Anda', 'Catat celah yang perlu ditutup'],
        ['CV', 'Tonjolkan hasil yang terukur', 'Minta orang lain meninjau CV'],
        ['Portofolio', 'Pilih tiga karya terbaik', 'Siapkan penjelasan singkat tiap karya']],
      ['Teknis',
        ['Konsep inti', 'Ulas konsep yang diminta posisi', 'Jelaskan ulang tanpa catatan'],
        ['Soal yang sering muncul', 'Kumpulkan dan jawab soal umum', 'Buat catatan jawaban ringkas'],
        ['Studi kasus', 'Pecahkan satu kasus dari bidang Anda', 'Jelaskan solusi dengan suara keras'],
        ['Latihan berbatas waktu', 'Kerjakan tes dengan timer', 'Analisis soal yang meleset']],
      ['Perilaku',
        ['Perkenalan diri', 'Susun perkenalan 90 detik', 'Rekam dan perbaiki'],
        ['Metode STAR', 'Tulis lima cerita dengan format STAR', 'Latih menyampaikannya dengan runtut'],
        ['Kelebihan dan kelemahan', 'Siapkan contoh nyata tiap poin', 'Jelaskan cara Anda memperbaiki diri'],
        ['Pertanyaan balik dan gaji', 'Siapkan pertanyaan untuk pewawancara', 'Riset kisaran gaji']],
      ['Simulasi',
        ['Mock interview HR', 'Latihan dengan teman sebagai HR', 'Catat umpan balik'],
        ['Mock interview teknis', 'Simulasikan sesi teknis penuh', 'Ulang bagian yang lemah'],
        ['Komunikasi nonverbal', 'Latih kontak mata dan tempo bicara', 'Tonton rekaman diri'],
        ['Pemantapan hari H', 'Cek perlengkapan dan koneksi', 'Tinjau catatan inti lalu istirahat cukup']],
    ],
  },
  {
    match: /data analyst|analis data|data/i,
    phases: [
      ['Fondasi analisis',
        ['Fungsi spreadsheet', 'Kuasai lookup dan fungsi bersyarat', 'Rapikan satu dataset kecil'],
        ['Pivot table', 'Ringkas data dengan pivot', 'Buat grafik dari hasil pivot'],
        ['Statistik deskriptif', 'Pelajari rata-rata, median, dan sebaran', 'Temukan outlier pada data nyata'],
        ['Cara berpikir analitis', 'Ubah masalah bisnis jadi pertanyaan data', 'Tentukan metrik keberhasilan']],
      ['SQL',
        ['SELECT dan filter', 'Latih SELECT, WHERE, dan ORDER BY', 'Selesaikan 20 kueri latihan'],
        ['Agregasi', 'Latih GROUP BY dan HAVING', 'Jawab pertanyaan bisnis dengan kueri'],
        ['JOIN', 'Pahami jenis-jenis JOIN', 'Gabungkan tiga tabel'],
        ['Subquery dan window function', 'Pelajari CTE dan fungsi peringkat', 'Analisis retensi sederhana']],
      ['Python dan visualisasi',
        ['Dasar Python', 'Latih list, dictionary, dan fungsi', 'Baca file CSV'],
        ['Pembersihan data', 'Tangani nilai kosong dan duplikat dengan pandas', 'Dokumentasikan langkahnya'],
        ['Eksplorasi data', 'Cari pola dan korelasi', 'Tulis tiga temuan utama'],
        ['Dashboard', 'Buat dashboard interaktif', 'Uji apakah mudah dibaca orang lain']],
      ['Portofolio',
        ['Studi kasus penjualan', 'Analisis tren penjualan', 'Susun rekomendasi'],
        ['Studi kasus pelanggan', 'Segmentasikan pelanggan', 'Sajikan hasilnya dalam laporan'],
        ['Data storytelling', 'Susun presentasi lima slide', 'Latih presentasi ke orang awam'],
        ['Publikasi dan melamar', 'Unggah proyek ke GitHub', 'Perbarui CV dan kirim lamaran']],
    ],
  },
  {
    match: /python|javascript|program|coding|web|react/i,
    phases: [
      ['Dasar',
        ['Persiapan dan variabel', 'Pasang alat kerja dan editor', 'Latih variabel dan tipe data'],
        ['Percabangan', 'Pelajari kondisi dan operator logika', 'Buat kuis sederhana'],
        ['Perulangan', 'Latih for dan while', 'Selesaikan soal pola'],
        ['Fungsi', 'Pecah program jadi fungsi', 'Buat kalkulator']],
      ['Struktur data',
        ['Daftar dan string', 'Latih operasi list dan teks', 'Buat pengelola daftar tugas'],
        ['Objek dan pasangan kunci', 'Pakai dictionary atau objek', 'Buat buku kontak'],
        ['File dan error', 'Baca tulis file', 'Tangani error dengan benar'],
        ['Modul dan OOP', 'Pisahkan kode ke modul', 'Modelkan satu kasus dengan class']],
      ['Alat dan pustaka',
        ['Git dan GitHub', 'Latih commit, branch, dan merge', 'Unggah proyek pertama'],
        ['Debugging dan tes', 'Gunakan debugger', 'Tulis tes dasar'],
        ['Pustaka dan API', 'Pasang pustaka populer', 'Ambil data dari API publik'],
        ['Basis data', 'Pelajari CRUD', 'Simpan data aplikasi']],
      ['Proyek',
        ['Rancangan proyek', 'Tentukan fitur utama', 'Buat sketsa alur'],
        ['Membangun fitur inti', 'Kerjakan fitur satu per satu', 'Commit setiap kemajuan'],
        ['Perapian kode', 'Refactor bagian yang rumit', 'Tulis README'],
        ['Rilis dan review', 'Deploy proyek', 'Minta review lalu perbaiki']],
    ],
  },
];

const GENERIC = [
  ['Fondasi',
    ['Peta materi', 'Petakan istilah dan konsep dasar', 'Kumpulkan 2-3 sumber belajar utama'],
    ['Konsep dasar', 'Pelajari konsep paling penting', 'Jelaskan ulang dengan kata sendiri'],
    ['Alat dan bahan', 'Siapkan perlengkapan yang dibutuhkan', 'Coba pemakaian dasarnya'],
    ['Kebiasaan belajar', 'Tetapkan jadwal tetap', 'Buat catatan kemajuan']],
  ['Pendalaman',
    ['Topik inti pertama', 'Pelajari satu topik inti', 'Buat ringkasan'],
    ['Topik inti lanjutan', 'Lanjutkan ke topik berikutnya', 'Hubungkan dengan materi sebelumnya'],
    ['Contoh dari ahli', 'Amati karya atau cara kerja ahli', 'Catat teknik yang bisa ditiru'],
    ['Kesalahan umum', 'Cari kesalahan yang sering terjadi', 'Periksa pekerjaan sendiri']],
  ['Praktik',
    ['Latihan terarah', 'Latih satu keterampilan spesifik', 'Ukur hasilnya'],
    ['Latihan gabungan', 'Gabungkan beberapa keterampilan', 'Catat bagian yang sulit'],
    ['Umpan balik', 'Minta masukan dari yang lebih ahli', 'Perbaiki hasil latihan'],
    ['Tantangan', 'Coba tugas yang lebih sulit', 'Evaluasi prosesnya']],
  ['Proyek akhir',
    ['Rencana karya', 'Tentukan karya yang ingin dibuat', 'Pecah jadi langkah kecil'],
    ['Pengerjaan', 'Kerjakan bagian utama', 'Catat kendala dan solusinya'],
    ['Penyempurnaan', 'Rapikan hasil', 'Uji ke orang lain'],
    ['Presentasi dan rencana lanjut', 'Tunjukkan karya Anda', 'Susun tujuan berikutnya']],
];

// Dipakai saat satu fase lebih panjang dari jumlah topiknya: topik diulang dengan sudut berbeda.
const PASSES = [
  null,
  ['latihan', 'Kerjakan latihan tambahan tanpa melihat catatan', 'Ulangi bagian yang masih salah'],
  ['penerapan', 'Pakai materi ini dalam situasi atau proyek nyata', 'Minta umpan balik atas hasilnya'],
  ['uji diri', 'Buat tes kecil untuk diri sendiri', 'Ajarkan materinya ke orang lain'],
];

export function buildRoadmap({ goal, days, hours, level }) {
  const phases = TRACKS.find((t) => t.match.test(goal))?.phases ?? GENERIC;
  const total = Math.ceil(days / 7);
  const phaseOf = (i) => Math.floor((i * phases.length) / total);
  const weeks = Array.from({ length: total }, (_, i) => {
    const p = phaseOf(i);
    const [phase, ...topics] = phases[p];
    const first = Math.ceil((p * total) / phases.length);
    const length = Math.ceil(((p + 1) * total) / phases.length) - first;
    const k = i - first;
    // Fase pendek: ambil topik tersebar merata. Fase panjang: semua topik, lalu putaran berikutnya.
    const t = length <= topics.length ? Math.floor((k * topics.length) / length) : k % topics.length;
    const pass = PASSES[length <= topics.length ? 0 : Math.floor(k / topics.length)];
    const [topic, ...basics] = topics[t];
    const theme = pass ? `${topic} (${pass[0]})` : topic;
    const tasks = pass ? pass.slice(1) : basics;
    const daysThisWeek = Math.min(7, days - i * 7);
    const lastInPhase = i === total - 1 || phaseOf(i + 1) !== p;
    return {
      week: i + 1,
      theme: `${phase}: ${theme}`,
      tasks: [...tasks, `Alokasikan ${Math.round(daysThisWeek * hours * 10) / 10} jam minggu ini, tutup dengan review`],
      milestone: lastInPhase ? `Tahap "${phase}" selesai` : `Bisa menerapkan "${topic}"`,
    };
  });
  return {
    title: `${goal} (${days} hari)`,
    summary: `Rencana ${total} minggu untuk level ${level}, ${hours} jam per hari.`,
    weeks,
  };
}
