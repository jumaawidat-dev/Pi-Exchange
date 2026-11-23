# The workspace lockfile excludes musl native packages, so build on glibc.
FROM --platform=$BUILDPLATFORM node:24-bookworm-slim AS build

WORKDIR /workspace

RUN corepack enable && corepack prepare pnpm@10.26.1 --activate

COPY . .

RUN pnpm install \
  --filter @workspace/piexchange... \
  --filter @workspace/api-server... \
  --frozen-lockfile

ENV BASE_PATH=/
ENV PORT=8080

RUN pnpm --filter @workspace/piexchange run build \
  && pnpm --filter @workspace/api-server run build

FROM node:24-alpine AS runtime

ENV NODE_ENV=production
ENV PORT=8080
ENV WEB_ROOT=/app/public

WORKDIR /app

COPY --from=build --chown=node:node /workspace/artifacts/api-server/dist/ ./dist/
COPY --from=build --chown=node:node /workspace/artifacts/piexchange/dist/public/ ./public/

USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8080/api/healthz').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "--enable-source-maps", "./dist/index.mjs"]
