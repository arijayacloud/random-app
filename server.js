import express from 'express';
import next from 'next';
import { apiRouter } from './lib/api.js';

const dev = process.argv.includes('--dev');
const port = process.env.PORT || 3000;
const app = next({ dev });
const handle = app.getRequestHandler();

await app.prepare();
const server = express();
server.disable('x-powered-by');
server.set('trust proxy', 1);
server.use('/api', apiRouter());
server.use((req, res) => handle(req, res));
server.listen(port, () => console.log(`Roadmap app on http://localhost:${port}`));
