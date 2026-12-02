FROM node:20-alpine AS builder

WORKDIR /app

ENV PNPM_VERSION=12.18.0
RUN npm install -g pnpm@$PNPM_VERSION

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY tsconfig.json ./
COPY src ./src
COPY vite.config.js ./
RUN pnpm run build

FROM nginx:alpine AS runtime

COPY --from=builder /app/dist ./usr/share/nginx/html

RUN rm -rf /usr/share/nginx/html/*

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]