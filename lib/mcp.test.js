import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { apiRouter } from './api.js';

test('chatbot bisa menyimpan dan membaca roadmap lewat MCP', async (t) => {
  const app = express();
  app.use('/api', apiRouter());
  const http = app.listen(0);
  t.after(() => http.close());
  const base = `http://127.0.0.1:${http.address().port}/api`;

  const client = new Client({ name: 'test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`)));
  t.after(() => client.close());

  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((x) => x.name).sort(), ['get_roadmap', 'save_roadmap']);

  const session_code = `test${Date.now()}`.slice(0, 16).padEnd(16, '0');
  const args = {
    session_code,
    title: 'Uji',
    summary: 'Ringkasan',
    weeks: [{ week: 1, theme: 'Dasar', tasks: ['x'.repeat(400)], milestone: 'Selesai' }],
  };
  const saved = await client.callTool({ name: 'save_roadmap', arguments: args });
  assert.ok(!saved.isError, saved.content[0].text);

  const web = await (await fetch(`${base}/session`, { headers: { 'x-session-code': session_code } })).json();
  assert.equal(web.roadmap.title, 'Uji');

  const read = await client.callTool({ name: 'get_roadmap', arguments: { session_code } });
  assert.match(read.content[0].text, /Dasar/);

  const bad = await client.callTool({ name: 'save_roadmap', arguments: { ...args, session_code: '../../etc' } });
  assert.ok(bad.isError);
  assert.equal((await fetch(`${base}/session`, { headers: { 'x-session-code': 'short' } })).status, 400);

  // Body rusak tidak boleh membocorkan stack trace.
  const broken = await fetch(`${base}/roadmap`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
  assert.equal(broken.status, 400);
  assert.doesNotMatch(await broken.text(), /node_modules|SyntaxError/);

  // Batas sesi baru per IP; revisi sesi yang sudah ada tetap boleh.
  const stamp = String(Date.now()).slice(-10);
  const save = (code) => client.callTool({ name: 'save_roadmap', arguments: { ...args, session_code: code } });
  let refused = 0;
  for (let i = 0; i < 11; i++) if ((await save(`lim${stamp}${String(i).padStart(3, '0')}`)).isError) refused++;
  assert.equal(refused, 2); // satu sesi sudah terpakai di atas
  assert.ok(!(await save(session_code)).isError);
});
