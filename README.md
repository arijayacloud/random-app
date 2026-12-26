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
