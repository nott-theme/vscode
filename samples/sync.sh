#!/usr/bin/env bash
# Pulls the nightly feed, keeps seven copies.
set -euo pipefail

FEED_URL="${FEED_URL:-https://example.com/feed.csv}"
KEEP=7
dest="$HOME/feeds/$(date +%F).csv"

log() { printf '%s %s\n' "$(date +%T)" "$*" >&2; }

mkdir -p "$(dirname "$dest")"
if ! curl --fail -sL "$FEED_URL" -o "$dest"; then
  log "download failed: $?"
  exit 1
fi

rows=$(wc -l < "$dest")
log "saved $rows rows to ${dest##*/}"

ls -1t "$HOME"/feeds/*.csv | tail -n +$((KEEP + 1)) | xargs -r rm --
grep -Eq '^[0-9]{8,14};' "$dest" && log "gtin ok" || log "no gtin"
