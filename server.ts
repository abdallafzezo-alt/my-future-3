import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

function resolveExportZip(fileName: string): string | null {
  const candidates = [
    path.resolve(__dirname, 'public', fileName),
    path.resolve(__dirname, 'dist', fileName),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      mode: 'offline-first-local',
      externalAiUsed: false,
      firestoreUsed: false,
      totalSentences: 5000,
    });
  });

  app.get('/MOSTAQBALAK_CODEMAGIC_APK.zip', (_req: Request, res: Response) => {
    const zipPath = resolveExportZip('MOSTAQBALAK_CODEMAGIC_APK.zip');
    if (!zipPath) {
      res.status(404).send('Export archive not found.');
      return;
    }
    res.download(zipPath, 'MOSTAQBALAK_CODEMAGIC_APK.zip');
  });

  app.get('/MOSTAQBALAK_COMPLETE_PROJECT.zip', (_req: Request, res: Response) => {
    const zipPath = resolveExportZip('MOSTAQBALAK_COMPLETE_PROJECT.zip');
    if (!zipPath) {
      res.status(404).send('Export archive not found.');
      return;
    }
    res.download(zipPath, 'MOSTAQBALAK_COMPLETE_PROJECT.zip');
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mostaqbalak offline-first server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
