import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { checkOrigin } from './middleware/checkOrigin.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/auth.routes.js';
import conversationRoutes from './routes/conversation.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import documentRoutes from './routes/document.routes.js';
import healthRoutes from './routes/health.routes.js';
import settingsRoutes from './routes/settings.routes.js';
import userRoutes from './routes/user.routes.js';

// Builds the Express app without starting it.
// Keeping this separate from server.js lets tests use the app directly.
export function createApp() {
  const app = express();

  // Don't advertise that we use Express.
  app.disable('x-powered-by');

  // Requests reach us through Next.js on the same computer, so we let it
  // tell us the visitor's real IP address. The rate limiter needs that.
  app.set('trust proxy', 'loopback');

  // Adds common security headers to every response.
  app.use(helmet());

  // Answers can contain private data, so browsers must not keep copies.
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  // Block requests from other websites before doing any work for them.
  app.use(checkOrigin);

  // Parse JSON bodies. A small limit is enough because files are
  // uploaded separately as multipart data, not as JSON.
  app.use(express.json({ limit: '100kb' }));

  // Makes cookies available as req.cookies
  app.use(cookieParser());

  // All API routes live under /api
  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/documents', documentRoutes);
  app.use('/api/conversations', conversationRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/admin', adminRoutes);

  // These two must stay last: unknown routes, then the error handler.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
