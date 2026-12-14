# Build context: repository root (see render.yaml).
# The Playwright image ships Chromium and its system libraries; its version must match package.json.
FROM mcr.microsoft.com/playwright:v1.66.0-noble AS base
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
    NODE_ENV=production
WORKDIR /app

FROM base AS build
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/core/package.json packages/core/
COPY apps/api/package.json apps/api/
RUN npm ci --include=dev -w @huefont/api -w @huefont/core --include-workspace-root
COPY packages/core packages/core
COPY apps/api apps/api
RUN npm run build -w @huefont/api

FROM base AS runtime
COPY package.json package-lock.json ./
COPY packages/core/package.json packages/core/
COPY apps/api/package.json apps/api/
RUN npm ci --omit=dev -w @huefont/api -w @huefont/core && npm cache clean --force
COPY --from=build /app/apps/api/dist apps/api/dist
USER pwuser
ENV PORT=10000
EXPOSE 10000
CMD ["node", "apps/api/dist/index.js"]
