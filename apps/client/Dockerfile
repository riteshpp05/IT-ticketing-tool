FROM node:20-alpine AS base

FROM base AS builder
WORKDIR /app
COPY apps/client/package.json ./
RUN yarn install --ignore-scripts
COPY apps/client ./
ENV NEXT_TELEMETRY_DISABLED=1
RUN yarn build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
