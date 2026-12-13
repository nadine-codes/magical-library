#!/bin/sh
# Claude Code hook: forward the hook's JSON (stdin) to Magical Library.
# Adds git branch + terminal as headers. Never blocks or fails Claude.
payload=$(cat)
dir=$(printf '%s' "$payload" | sed -n 's/.*"cwd" *: *"\([^"]*\)".*/\1/p')
[ -n "$dir" ] || dir=$PWD
branch=$(git -C "$dir" rev-parse --abbrev-ref HEAD 2>/dev/null)
tty=$(ps -o tty= -p "$PPID" 2>/dev/null | tr -d ' ')
term="${tty:-?}"
app="${TERM_PROGRAM:-terminal}"
( printf '%s' "$payload" | curl -s -m 2 -X POST \
    -H 'content-type: application/json' \
    -H "x-ml-branch: $branch" -H "x-ml-term: $term" -H "x-ml-app: $app" \
    --data-binary @- "http://127.0.0.1:${MAGICAL_LIBRARY_PORT:-4747}/api/event" >/dev/null 2>&1 & )
exit 0
