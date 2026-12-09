# The Akademija document engine: Typst and a small HTTP shell around it.
#
# Typst is one static binary, so the image is a slim Node base with that
# binary and the fonts the templates use. Nothing else is installed: the
# service compiles a template that was handed to it and returns a PDF.
FROM node:26-bookworm-slim

ARG TYPST_VERSION=0.15.1
ARG TARGETARCH=amd64

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl xz-utils \
 && rm -rf /var/lib/apt/lists/*

RUN set -eux; \
    case "${TARGETARCH}" in \
      amd64) target=x86_64-unknown-linux-musl ;; \
      arm64) target=aarch64-unknown-linux-musl ;; \
      *) echo "unsupported architecture ${TARGETARCH}" >&2; exit 1 ;; \
    esac; \
    curl -fsSL "https://github.com/typst/typst/releases/download/v${TYPST_VERSION}/typst-${target}.tar.xz" -o /tmp/typst.tar.xz; \
    tar -xJf /tmp/typst.tar.xz -C /tmp; \
    install -m 0755 "/tmp/typst-${target}/typst" /usr/local/bin/typst; \
    rm -rf /tmp/typst*; \
    typst --version

WORKDIR /app
COPY services/typst/server.mjs ./server.mjs
COPY services/typst/fonts ./fonts

ENV NODE_ENV=production \
    PORT=8081 \
    TYPST_FONTS=/app/fonts

# Not root: this service compiles files that came in over the network.
USER node
EXPOSE 8081

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:8081/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.mjs"]
