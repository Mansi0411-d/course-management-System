import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './server/config/env.ts';
import { store } from './server/data/store.ts';
import authRoutes from './server/routes/authRoutes.ts';
import courseRoutes from './server/routes/courseRoutes.ts';
import enrollmentRoutes from './server/routes/enrollmentRoutes.ts';
import studentRoutes from './server/routes/studentRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer(): Promise<void> {
  await store.init();

  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = new Set<string>([
    `http://localhost:${env.PORT}`,
    `http://127.0.0.1:${env.PORT}`,
  ]);
  if (env.APP_URL && env.APP_URL !== 'MY_APP_URL') {
    try {
      allowedOrigins.add(new URL(env.APP_URL).origin);
    } catch {
      // Ignore malformed APP_URL placeholder
    }
  }

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: false,
    })
  );

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'Meridian Course & Student Management API',
      storageMode: store.getStorageMode(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/students', studentRoutes);
  app.use('/api/courses', courseRoutes);
  app.use('/api/enrollments', enrollmentRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({
      success: false,
      message: 'API Route Not Found',
    });
  });

  if (env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${env.PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server could not start:', err instanceof Error ? err.message : err);
  process.exit(1);
});
