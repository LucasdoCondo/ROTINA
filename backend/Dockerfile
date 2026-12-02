FROM node:20-alpine AS builder

WORKDIR /app

ENV PNPM_VERSION=12.18.0
RUN npm install -g pnpm@$PNPM_VERSION

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY tsconfig.json ./
COPY src ./src
RUN pnpm run build

FROM node:20-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV PNPM_HOME=/usr/local/bin/pnpm

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./

RUN pnpm --prod install --frozen-lockfile && \
    chown -R appuser:appgroup /app

USER appuser

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/api/health || exit 1

COPY package.json ./

CMD ["node", "dist/server.js"]