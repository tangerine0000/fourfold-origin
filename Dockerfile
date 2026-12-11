# --- Stage 1: Build client bundle & authoritative Node/TS server ---
FROM node:22-bookworm-slim AS builder

RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm_config_allow_git=root npm ci

COPY . .
RUN npm run build

# --- Stage 2: Minimal Node 22 runtime ---
FROM node:22-bookworm-slim AS runtime

WORKDIR /app
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-server ./dist-server
COPY --from=builder /app/node_modules/ws ./node_modules/ws

ENV NODE_ENV=production
ENV PORT=8080
ENV WEB_DIST_DIR=/app/dist

EXPOSE 8080
CMD ["node", "dist-server/index.js"]
