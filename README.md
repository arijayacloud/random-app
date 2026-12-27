# AI Personalized Roadmap (prototype P08)

Next.js + Express. Pengguna memilih tujuan, durasi, jam per hari, dan level, lalu mendapat roadmap mingguan.

## Menjalankan

    npm install
    npm run dev                  # pengembangan
    npm run build && npm start   # produksi
    npm test

## AI

Isi `ANTHROPIC_API_KEY` di environment server untuk memakai Claude. Tanpa key, atau jika panggilan gagal,
roadmap disusun dari template bawaan.

## MCP: roadmap dirancang AI milik pengguna

- Endpoint: `POST /api/mcp` (Streamable HTTP, tanpa login). Tool: `save_roadmap`, `get_roadmap`.
- Halaman `/mcp` berisi cara menghubungkan chatbot dan prompt siap salin dengan kode sesi.
- Maksimal 100 sesi aktif, 10 sesi baru per IP per hari; revisi sesi yang sudah ada tidak dihitung.
- API dibatasi 240 permintaan per menit per IP. Header keamanan diatur di `lib/security.js`.
- Browser menyimpan hasil di Session Storage. Server hanya menitipkannya di folder temp maksimal 24 jam.
- Siapa pun yang memegang kode sesi bisa membaca dan mengganti roadmap sesi tersebut.
