import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { FileLeaderboardRepository } from './src/lib/leaderboardStore.ts';

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const leaderboard = new FileLeaderboardRepository();

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/leaderboard', (req, res) => {
    const theme = typeof req.query.theme === 'string' ? req.query.theme : 'all';
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 25;
    const entries = leaderboard.list(theme, Number.isFinite(limit) ? limit : 25);
    res.json({ entries });
  });

  app.post('/api/leaderboard', (req, res) => {
    const body = req.body ?? {};
    const result = leaderboard.submit({
      playerName: body.playerName,
      score: body.score,
      themeId: body.themeId,
      maxCombo: body.maxCombo,
      accuracy: body.accuracy,
    });
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.status(201).json({
      entry: result.entry,
      rank: result.rank,
      entries: result.entries,
    });
  });

  app.get('/', (_req, res) => {
    res.redirect('/Glass_Beats_v2/');
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use('/Glass_Beats_v2', express.static(distDir));
    app.get('/Glass_Beats_v2/*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Glass Beats server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
