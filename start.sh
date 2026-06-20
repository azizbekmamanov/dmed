#!/usr/bin/env bash
# DMED — ikkala serverni (backend + frontend) birga ishga tushiradi.
set -e
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "⚕  DMED ishga tushmoqda…"

# Dependencies (faqat birinchi marta)
[ -d "$ROOT/backend/node_modules" ]  || (cd "$ROOT/backend"  && npm install)
[ -d "$ROOT/frontend/node_modules" ] || (cd "$ROOT/frontend" && npm install)

cleanup() { echo; echo "To'xtatilmoqda…"; kill 0; }
trap cleanup EXIT INT TERM

(cd "$ROOT/backend"  && npm start) &
(cd "$ROOT/frontend" && npm run dev) &

echo "──────────────────────────────────────────────"
echo "  Backend : http://localhost:4000/api"
echo "  Frontend: http://localhost:5173"
echo "  Chiqish uchun: Ctrl+C"
echo "──────────────────────────────────────────────"
wait
