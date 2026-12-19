#!/usr/bin/env bash
#
# Build the Liro Folio image from a fresh, pinned clone.
#
# The image is not published anywhere, and it has to be built from a clone
# that has never been built in. Liro Folio's own .dockerignore excludes
# `**/dist` but not `packages/*/tsconfig.tsbuildinfo`, so a working copy
# somebody has built carries those files into the image; TypeScript then
# believes `packages/pack` is already built, skips it, and the build fails
# in `packages/assets` with `TS2307: Cannot find module '@liro-folio/pack'`.
# A clone that has never been built has no such file.
#
# So this clones into a temporary directory, builds there, and deletes it.
# Nothing is changed in the liro-folio repository, and nothing is copied out
# of it into this one.
#
#   scripts/build-liro-folio.sh            the ref in .env, or the default
#   LIRO_FOLIO_REF=v1.2.0 scripts/build-liro-folio.sh
#
# Updating Liro Folio on the server is three steps: change LIRO_FOLIO_REF in
# .env, run this, then `docker compose up -d documents`.
set -euo pipefail

cd "$(dirname "$0")/.."

# The ref from .env, unless the environment names one. Read with grep rather
# than by sourcing the file: .env holds secrets, and sourcing it would put
# every one of them in this shell.
if [ -z "${LIRO_FOLIO_REF:-}" ] && [ -f .env ]; then
  LIRO_FOLIO_REF="$(grep -E '^LIRO_FOLIO_REF=' .env | tail -1 | cut -d= -f2- | tr -d '"'"'"'' || true)"
fi
LIRO_FOLIO_REF="${LIRO_FOLIO_REF:-3898dc1}"

REPO="${LIRO_FOLIO_REPO:-https://github.com/veljaos/liro-folio.git}"
IMAGE="konfirs/liro-folio:${LIRO_FOLIO_REF}"

echo "Liro Folio ${LIRO_FOLIO_REF}"
echo "  clone:  ${REPO}"
echo "  image:  ${IMAGE}"

# A directory of its own, deleted whatever happens, including on Ctrl-C.
WORK="$(mktemp -d)"
cleanup() { rm -rf "${WORK}"; }
trap cleanup EXIT INT TERM

# The server's own git credentials do the authenticating: its credential
# helper, or its SSH key if LIRO_FOLIO_REPO is an ssh:// address. No token
# is written into a URL, a file or this output, so nothing here can leak one
# into a shell history or a CI log.
echo ""
echo "Cloning into a fresh directory, which has never been built in."
git clone --quiet --no-tags "${REPO}" "${WORK}/liro-folio"
git -C "${WORK}/liro-folio" checkout --quiet "${LIRO_FOLIO_REF}"

BUILT_FROM="$(git -C "${WORK}/liro-folio" rev-parse --short HEAD)"
echo "  at commit ${BUILT_FROM}"

# Belt and braces: if a future clone ever did carry one, it would fail the
# same way, and a build that takes ten minutes to fail is worth one check.
if find "${WORK}/liro-folio" -name 'tsconfig.tsbuildinfo' -print -quit | grep -q .; then
  echo "A fresh clone should not hold a tsconfig.tsbuildinfo. Stopping." >&2
  exit 1
fi

echo ""
echo "Building. This takes a few minutes."
docker build --tag "${IMAGE}" "${WORK}/liro-folio"

ID="$(docker image inspect --format '{{.Id}}' "${IMAGE}")"
echo ""
echo "Built ${IMAGE}"
echo "  commit: ${BUILT_FROM}"
echo "  image:  ${ID}"
echo ""
echo "Start it with: docker compose up -d documents"
