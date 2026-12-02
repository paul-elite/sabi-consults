#!/bin/bash
# Build the site for Cloudflare Workers (OpenNext) and deploy it.
#
# The build runs in a scratch copy WITHOUT .env.local: OpenNext bakes every .env file it finds into
# the Worker, and the secrets belong in Cloudflare (wrangler secret), not in the bundle. Only the
# public NEXT_PUBLIC_* values, which the browser code needs at build time, are passed through.
set -euo pipefail
SRC="$(cd "$(dirname "$0")/.." && pwd)"
WORK="${TMPDIR:-/tmp}/sabi-consults-cloudflare"
mkdir -p "$WORK"
rsync -a --delete --exclude .next --exclude .open-next --exclude .wrangler --exclude .git --exclude node_modules \
  --exclude '.env*' --exclude .vercel --exclude exports "$SRC/" "$WORK/"
cmp -s "$SRC/package-lock.json" "$WORK/.lock-seen" || { rm -rf "$WORK/node_modules"; cp -Rc "$SRC/node_modules" "$WORK/node_modules" 2>/dev/null || cp -R "$SRC/node_modules" "$WORK/node_modules"; cp "$SRC/package-lock.json" "$WORK/.lock-seen"; }
# public build-time values only (never the secrets): from .env.cloudflare if present, else .env.local
PUB="$SRC/.env.cloudflare"; [ -f "$PUB" ] || PUB="$SRC/.env.local"
while IFS= read -r line; do [ -n "${line#*=}" ] && export "$line"; done < <(grep -E '^NEXT_PUBLIC_[A-Z0-9_]+=' "$PUB" | sed -E 's/^([A-Z0-9_]+)="?([^"]*)"?$/\1=\2/')
export NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://sabiconsults.com.ng}"
cd "$WORK"
npx opennextjs-cloudflare build
npx wrangler deploy "$@"
