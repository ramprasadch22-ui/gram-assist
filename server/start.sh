#!/usr/bin/env bash
set -euo pipefail

PIPER_HOST="${PIPER_HOST:-127.0.0.1}"
PIPER_PORT="${PIPER_PORT:-5002}"
PIPER_HEALTH_URL="http://${PIPER_HOST}:${PIPER_PORT}/health"

PIPER_PID=""
NODE_PID=""

cleanup() {
  local sig="${1:-TERM}"
  echo "[GramAssist Container] Forwarding SIG${sig} to child processes..."
  if [[ -n "${NODE_PID}" ]] && kill -0 "${NODE_PID}" 2>/dev/null; then
    kill "-${sig}" "${NODE_PID}" 2>/dev/null || true
  fi
  if [[ -n "${PIPER_PID}" ]] && kill -0 "${PIPER_PID}" 2>/dev/null; then
    kill "-${sig}" "${PIPER_PID}" 2>/dev/null || true
  fi
}

trap 'cleanup TERM; wait || true; exit 0' SIGTERM
trap 'cleanup INT; wait || true; exit 0' SIGINT

echo "[GramAssist Container] Starting Piper TTS service on ${PIPER_HOST}:${PIPER_PORT}..."
python3 /app/server/piper_server.py &
PIPER_PID=$!

# Wait up to 60s for Piper model loading; fail fast if Piper exits early
READY=0
for i in $(seq 1 60); do
  if ! kill -0 "${PIPER_PID}" 2>/dev/null; then
    echo "[GramAssist Container] ERROR: Piper exited unexpectedly during startup." >&2
    wait "${PIPER_PID}" || true
    exit 1
  fi

  if curl -fsS --max-time 2 "${PIPER_HEALTH_URL}" | grep -q '"ready":[[:space:]]*true'; then
    READY=1
    echo "[GramAssist Container] Piper TTS is ready (${i}s)."
    break
  fi
  sleep 1
done

if [[ "${READY}" -ne 1 ]]; then
  echo "[GramAssist Container] ERROR: Piper TTS failed to become ready within 60s." >&2
  cleanup TERM
  wait || true
  exit 1
fi

echo "[GramAssist Container] Starting Node server on port ${PORT:-5001}..."
node /app/server/index.js &
NODE_PID=$!

# Supervise both processes cleanly: if either exits, shut down the other and exit
set +e
wait -n "${PIPER_PID}" "${NODE_PID}"
EXIT_CODE=$?
set -e

echo "[GramAssist Container] Child process exited (${EXIT_CODE}); shutting down..." >&2
cleanup TERM
wait || true
exit "${EXIT_CODE:-1}"
