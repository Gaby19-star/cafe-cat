#!/usr/bin/env bash
cd "$(dirname "$0")/backend" || exit 1
command -v python3 >/dev/null || { echo "Falta Python 3.10+"; exit 1; }
[ -d venv ] || python3 -m venv venv
[ -f venv/.instalado ] || { ./venv/bin/python -m pip install -q -r requirements.txt && touch venv/.instalado; }
echo "App: http://localhost:8000   Admin: http://localhost:8000/admin/   Docs: http://localhost:8000/api/docs"
exec ./venv/bin/python -m uvicorn app.main:app --port 8000
