FROM node:22-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

FROM node:22-alpine
ENV NODE_ENV=production
# Runtime env (set at deploy, not baked in): DATABASE_URL (required),
# PORT (3000), ALLOWED_ORIGIN (front-end origin; "*" warns in production),
# TRUSTED_PROXY_HOPS (1 = one reverse proxy appends to X-Forwarded-For).
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json *.mjs ./
USER node
EXPOSE 3000
CMD ["node", "index.mjs"]
