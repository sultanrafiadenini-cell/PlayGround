#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="${PROJECT_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)}"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
OPENCODE_WEB_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
export PORT

timed() {
  /usr/bin/time -p "$@"
}

echo "[start] Installing project dependencies"
if [[ -f package-lock.json ]]; then
  timed npm ci --no-audit --no-fund
else
  timed npm install --no-audit --no-fund
fi

echo "[start] Building static app"
timed npm run build

DIST_DIR="$PROJECT_DIR/dist"
[[ -f "$DIST_DIR/index.html" ]] || { echo "Build did not produce $DIST_DIR/index.html" >&2; exit 1; }
timed mkdir -p "$OPENCODE_WEB_DIR"
timed node -e 'const fs=require("node:fs");const path=require("node:path");const project=path.resolve(process.argv[1]);const directory=path.resolve(process.argv[2]);fs.writeFileSync(process.argv[3],JSON.stringify({project,directory})+"\n")' \
  "$PROJECT_DIR" "$DIST_DIR" "$OPENCODE_WEB_DIR/deployment-output.json"
echo "[start] Deployment metadata: $OPENCODE_WEB_DIR/deployment-output.json"
echo "[start] Serving $DIST_DIR on 0.0.0.0:$PORT (foreground)"
timed npm run preview -- --host 0.0.0.0 --port "$PORT" --strictPort
