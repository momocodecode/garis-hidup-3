import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const noCacheHeaders = (res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
};

app.disable('x-powered-by');

app.use('/assets', express.static(path.join(__dirname, 'assets'), {
  maxAge: '1d'
}));

for (const dir of ['data', 'engine', 'styles', 'ui']) {
  app.use(`/${dir}`, express.static(path.join(__dirname, dir), {
    setHeaders: noCacheHeaders
  }));
}

for (const file of ['manifest.json', 'sw.js', 'index.html']) {
  app.get(`/${file}`, (_req, res) => {
    noCacheHeaders(res);
    res.sendFile(path.join(__dirname, file));
  });
}

app.get('/', (_req, res) => {
  noCacheHeaders(res);
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((req, res) => {
  if (req.method === 'GET' && !path.extname(req.path)) {
    noCacheHeaders(res);
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  res.status(404).end();
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`GARIS HIDUP server running on http://0.0.0.0:${PORT}`);
});
