# The application image. Next is built in a builder stage and the result is
# copied into a slim runtime, so the image carries no build toolchain.
#
# `node_modules` comes over whole rather than pruned to production, because
# the image has to be able to run `pnpm migrate` and `pnpm reindex`: both go
# through `payload run`, which compiles a TypeScript file at run time. A
# pruned image would be smaller and could not deploy itself.

FROM node:22-bookworm-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable

FROM base AS deps
WORKDIR /app
# `.npmrc` comes with them, and it matters: it sets node-linker=hoisted,
# and without it the image installs pnpm's default layout, where a package
# that is only a transitive dependency is not reachable from our own source.
# The build then fails on `@payloadcms/translations`, which the admin's
# Serbian translation imports.
COPY package.json pnpm-lock.yaml .npmrc ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The build reads no secrets: anything host-specific is read at run time.
RUN pnpm build

FROM base AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1

# ffmpeg makes the one file a learner plays out of an uploaded recording.
#
# No browser in the runtime image. The pro forma is a page the reader prints,
# not a PDF this server renders, so there is nothing here that needs one, and
# a headless Chromium is a third of a gigabyte and a monthly security update.
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
       ca-certificates \
       ffmpeg \
       tini \
  && rm -rf /var/lib/apt/lists/*

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.mjs ./next.config.mjs
COPY --from=builder /app/messages ./messages
# The pictures, the fonts and the icons, which Next serves from here.
COPY --from=builder /app/public ./public
# What the seed and the data migrations read.
COPY --from=builder /app/fixtures ./fixtures
COPY --from=builder /app/src ./src
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/tsconfig.json ./tsconfig.json

# Uploads are a volume, not part of the image.
RUN mkdir -p /data/uploads /data/snimci && chown -R node:node /data/uploads /data/snimci
USER node

EXPOSE 3000
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["pnpm", "start"]
