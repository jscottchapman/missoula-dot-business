#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
node scripts/sync-search.mjs --check
exec node scripts/indexnow.mjs "$@"
