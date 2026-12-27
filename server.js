import express from 'express';
import next from 'next';
import { apiRouter } from './lib/api.js';
import { securityHeaders } from './lib/security.js';

const dev = process.argv.includes('--dev');
const port = process.env.PORT || 3000;

// Tanpa top-level await: sebagian hosting (mis. Hostinger) memuat file ini lewat require().
async function start() {
  const app = next({ dev });
  const handle = app.getRequestHandler();
  await app.prepare();

  const server = express();
  server.disable('x-powered-by');
  server.set('trust proxy', 1);
  server.use(securityHeaders({ dev }));
  server.use('/api', apiRouter());
  server.use((req, res) => handle(req, res));
  server.listen(port, () => console.log(`Roadmap app on http://localhost:${port}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
