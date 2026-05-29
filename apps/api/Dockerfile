FROM oven/bun:1 AS base
WORKDIR /app

FROM base AS install
COPY package.json bun.lockb* ./
COPY apps/api/package.json ./apps/api/
RUN bun install --frozen-lockfile || bun install

FROM base AS release
COPY --from=install /app/node_modules ./node_modules
COPY apps/api ./apps/api
WORKDIR /app/apps/api
ENV PORT=3001
EXPOSE 3001
CMD ["bun", "src/index.ts"]
