// Titipan sementara antara server MCP dan browser. Disimpan sebagai file di folder temp
// supaya tetap terbaca kalau hosting menjalankan lebih dari satu proses. Berlaku 24 jam.
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const DIR = path.join(tmpdir(), 'roadmap-mcp');
const TTL = 24 * 60 * 60 * 1000;
const MAX_FILES = 2000;

export const CODE_PATTERN = /^[a-z0-9]{16}$/;

const fileFor = (code) => {
  if (!CODE_PATTERN.test(code)) throw new Error('Kode sesi tidak valid.');
  return path.join(DIR, `${code}.json`);
};

async function prune() {
  const names = await readdir(DIR);
  let alive = 0;
  for (const name of names) {
    const file = path.join(DIR, name);
    try {
      if (Date.now() - (await stat(file)).mtimeMs > TTL) await unlink(file);
      else alive++;
    } catch {}
  }
  return alive;
}

export async function saveRoadmap(code, roadmap) {
  const file = fileFor(code);
  await mkdir(DIR, { recursive: true });
  if ((await prune()) >= MAX_FILES) throw new Error('Penyimpanan sementara penuh, coba lagi nanti.');
  const data = { roadmap, updatedAt: Date.now() };
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(data));
  await rename(tmp, file);
  return data;
}

export async function loadRoadmap(code) {
  try {
    const data = JSON.parse(await readFile(fileFor(code), 'utf8'));
    return Date.now() - data.updatedAt > TTL ? null : data;
  } catch {
    return null;
  }
}
