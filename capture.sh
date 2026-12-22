#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
: "${CAPTURE_URL:?Set CAPTURE_URL to the exact preview URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR to an output directory outside the project}"
RUNTIME_DIR="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}"
CAPTURE_DIR="$(/usr/bin/realpath -m "$CAPTURE_DIR")"
case "$CAPTURE_DIR/" in
  "$PROJECT_DIR/"*) echo "CAPTURE_DIR must be outside the source project" >&2; exit 1 ;;
esac

timed() {
  /usr/bin/time -p "$@"
}

echo "[capture] Preparing evidence directory $CAPTURE_DIR"
timed mkdir -p "$CAPTURE_DIR"
echo "[capture] Opening exact URL: $CAPTURE_URL"
CAPTURE_AUTO_START=true CAPTURE_START_SELECTOR='#play' CAPTURE_STRICT=1 \
  timed node "$RUNTIME_DIR/scripts/default-capture.mjs"
for view in desktop mobile; do
  file="$CAPTURE_DIR/final-$view.png"
  [[ -s "$file" ]] || { echo "Missing or empty screenshot: $file" >&2; exit 1; }
done
echo "[capture] Desktop and mobile screenshots saved; browser closed by capture runner"
