declare module 'express' {
  const e: any;
  export = e;
}
declare module 'cors' {
  const c: any;
  export = c;
}
declare module 'helmet' {
  const h: any;
  export = h;
}
declare module 'express-rate-limit' {
  const r: any;
  export = r;
}
declare module 'pino-http' {
  const p: any;
  export = p;
}
declare module './routes/auth' {
  const router: any;
  export = router;
}
declare module './routes/dashboard' {
  const router: any;
  export = router;
}
declare module './routes/usuarios' {
  const router: any;
  export = router;
}
declare module './routes/chamados' {
  const router: any;
  export = router;
}
declare module './routes/clientes' {
  const router: any;
  export = router;
}
declare module './routes/produtos' {
  const router: any;
  export = router;
}
declare module './routes/pedidos' {
  const router: any;
  export = router;
}
declare module './routes/membros' {
  const router: any;
  export = router;
}
declare module './routes/webhooks' {
  const router: any;
  export = router;
}
declare module './routes/assinatura' {
  const router: any;
  export = router;
}
declare module './routes/auditoria' {
  const router: any;
  export = router;
}
declare module './routes/lgpd' {
  const router: any;
  export = router;
}
declare module './routes/test-email' {
  const router: any;
  export = router;
}
declare module './routes/invites' {
  const router: any;
  export = router;
}
declare module './routes/oportunidades' {
  const router: any;
  export = router;
}
declare module './middleware/rateLimiter' {
  export const authLimiter: any;
  export const loginLimiter: any;
}
declare module './config/logger' {
  export const logger: any;
}
declare module './config/prisma' {
  export const prisma: any;
}
declare module './config/env' {
  export const envSchema: any;
  export type Env = any;
}
