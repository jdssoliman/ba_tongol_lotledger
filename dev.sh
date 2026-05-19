#!/usr/bin/env bash
# Start FastAPI (port 8000) and Vite dev server from the repo root.
# Usage: ./dev.sh   (from this directory, after chmod +x dev.sh)

set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

if [[ ! -d .venv ]]; then
  echo "Missing .venv. Run once:"
  echo "  python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt"
  exit 1
fi

# Frontend expects VITE_API_BASE (see frontend/.env.example)
if [[ ! -f frontend/.env ]]; then
  cp frontend/.env.example frontend/.env
  echo "Created frontend/.env from .env.example"
fi

source .venv/bin/activate

cleanup() {
  if [[ -n "${UVICORN_PID:-}" ]] && kill -0 "$UVICORN_PID" 2>/dev/null; then
    kill "$UVICORN_PID" 2>/dev/null || true
    wait "$UVICORN_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "Starting API at http://127.0.0.1:8000 ..."
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000 &
UVICORN_PID=$!

cd frontend
if [[ ! -d node_modules ]]; then
  echo "Installing frontend dependencies..."
  npm install
fi

echo "Starting Vite (frontend). Press Ctrl+C to stop both."
npm run dev
