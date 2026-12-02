import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { PrismaClient } from '@prisma/client';
import { logger } from './config/logger';
import { envSchema } from './config/env';

import authRoutes from './routes/auth';
import dashboardRoutes from './routes/dashboard';
import usuariosRoutes from './routes/usuarios';
import chamadosRoutes from './routes/chamados';
import clientesRoutes from './routes/clientes';
import produtosRoutes from './routes/produtos';
import pedidosRoutes from './routes/pedidos';
import membrosRoutes from './routes/membros';
import webhookRoutes from './routes/webhooks';
import assinaturaRoutes from './routes/assinatura';
import auditoriaRoutes from './routes/auditoria';
import lgpdRoutes from './routes/lgpd';
import testEmailRoutes from './routes/test-email';
import inviteRoutes from './routes/invites';
import oportunidadesRoutes from './routes/oportunidades';
import { authLimiter, loginLimiter } from './middleware/rateLimiter';

const env = envSchema.parse(process.env);

const app = express();
const prisma = new PrismaClient({
  log: env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
});

if (env.SENTRY_DSN) {
  try {
    const Sentry = require('@sentry/node');
    Sentry.init({
      dsn: env.SENTRY_DSN,
      environment: env.NODE_ENV,
      tracesSampleRate: env.NODE_ENV === 'production' ? 0.1 : 1.0,
    });
    logger.info('Sentry inicializado', { env: env.NODE_ENV });
  } catch (error: unknown) {
    logger.warn({ error }, 'Falha ao inicializar Sentry');
  }
}

import pinoHttp from 'pino-http';
app.use(pinoHttp({ logger }));

app.use(helmet());

const allowedOrigins = [
  env.CORS_ORIGIN,
  'https://rotina-sjlu.vercel.app',
  'https://rotina-sjlu-git-*.vercel.app',
  'http://localhost:3000',
  'http://localhost:5173',
];

function corsOptions() {
  return {
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void
    ) => {
      if (!origin) return callback(null, true);
      const isAllowed = allowedOrigins.some((allowed) => {
        if (allowed.includes('*')) {
          const regex = new RegExp('^' + allowed.replace(/\*/g, '.*') + '$');
          return regex.test(origin);
        }
        return origin === allowed;
      });
      if (isAllowed) {
        callback(null, true);
      } else {
        logger.warn({ origin }, 'CORS bloqueou requisição');
        callback(new Error('Origin não permitida pelo CORS'));
      }
    },
    credentials: true,
  };
}

app.use(cors(corsOptions()));

if (env.SENTRY_DSN) {
  try {
    const Sentry = require('@sentry/node');
    app.use(Sentry.Handlers.requestHandler());
    if (env.NODE_ENV === 'production') {
      app.use(Sentry.Handlers.tracingHandler());
    }
  } catch (error: unknown) {
    logger.warn({ error }, 'Falha ao inicializar middleware Sentry');
  }
}

app.use('/api/webhooks', webhookRoutes);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/chamados', chamadosRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/produtos', produtosRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/membros', membrosRoutes);
app.use('/api/assinatura', assinaturaRoutes);
app.use('/api/auditoria', auditoriaRoutes);
app.use('/api/tenant', lgpdRoutes);
app.use('/api/invites', inviteRoutes);
app.use('/api/test-email', testEmailRoutes);
app.use('/api/oportunidades', oportunidadesRoutes);

// Health check (liveness)
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: 'ok',
      message: 'API SaaS funcionando',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    res.status(503).json({
      status: 'error',
      message: 'API funcionando mas banco de dados indisponível',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

// Ready check (verifica conexão com banco)
app.get('/api/ready', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ready', database: 'connected' });
  } catch (error: unknown) {
    res.status(503).json({ status: 'not ready', database: 'disconnected' });
  }
});

// Rota 404
app.use('*', (_req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

// Sentry error handler
if (env.SENTRY_DSN) {
  try {
    const Sentry = require('@sentry/node');
    app.use(Sentry.Handlers.errorHandler());
  } catch (error: unknown) {
    logger.warn({ error }, 'Falha ao inicializar Sentry error handler');
  }
}

// Tratamento de erros global
app.use((err: any, _req: any, res: any, _next: any) => {
  const statusCode = err.statusCode || 500;
  logger.error({ err, statusCode, url: _req.url, method: _req.method }, 'Erro não tratado');
  res.status(statusCode).json({
    message: err.message || 'Erro interno do servidor',
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

const PORT = env.PORT || 3001;
const HOST = '0.0.0.0';

let server: any;

const startServer = async () => {
  try {
    await prisma.$connect();
    logger.info('Conexão com PostgreSQL estabelecida via Prisma');

    server = app.listen(PORT, HOST, () => {
      logger.info(`Servidor rodando na porta ${PORT}`, {
        env: env.NODE_ENV,
        api: `http://${HOST}:${PORT}/api`,
        health: `http://${HOST}:${PORT}/api/health`,
      });
    });
  } catch (error: unknown) {
    logger.error({ error }, 'Erro ao iniciar servidor');
    process.exit(1);
  }
};

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  logger.info(`Sinal ${signal} recebido, encerrando servidor...`);
  if (server) {
    server.close(async () => {
      try {
        await prisma.$disconnect();
        logger.info('Servidor e conexão com banco encerrados');
        process.exit(0);
      } catch (error: unknown) {
        logger.error({ error }, 'Erro ao encerrar conexão com banco');
        process.exit(1);
      }
    });
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

export = app;

if (require.main === module) {
  startServer();
}
