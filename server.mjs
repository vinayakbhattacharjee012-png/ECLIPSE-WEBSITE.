import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');
const port = Number(process.env.PORT || 3000);
const apiOrigin = (process.env.ECLIPSE_API_ORIGIN || 'https://eclipse-website-7ji0.onrender.com').replace(/\/$/, '');

app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));
app.get('/health', (_req, res) => res.json({ ok: true, service: 'eclipse-website' }));

// Forward existing public API requests while the frontend runs as a separate service.
app.use('/api', async (req, res, next) => {
  try {
    const headers = {};
    for (const key of ['accept', 'content-type', 'authorization']) {
      if (req.headers[key]) headers[key] = req.headers[key];
    }
    const response = await fetch(apiOrigin + req.originalUrl, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body ?? {}),
      redirect: 'manual'
    });
    res.status(response.status);
    for (const key of ['content-type', 'cache-control']) {
      const value = response.headers.get(key);
      if (value) res.setHeader(key, value);
    }
    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (error) { next(error); }
});

app.use(express.static(dist, { maxAge: '1h', index: false }));
app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
app.listen(port, '0.0.0.0', () => console.log('[eclipse-website] listening on', port));
