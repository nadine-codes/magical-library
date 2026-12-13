#!/bin/sh
# Send fake agent events to a running Magical Library server.
U="http://127.0.0.1:${MAGICAL_LIBRARY_PORT:-4747}/api/event"
send() { curl -s -m 2 -X POST -H 'content-type: application/json' -H "x-ml-branch: $3" -H "x-ml-term: $4" -d "{\"session_id\":\"$1\",\"hook_event_name\":\"$2\",\"cwd\":\"/demo/$5\",\"message\":\"$6\"}" "$U"; }
send s1 SessionStart main ttys001 magical-library
send s2 SessionStart feature/login ttys002 web-shop
send s3 SessionStart main ttys003 notes-app
send s1 UserPromptSubmit main ttys001 magical-library
send s2 UserPromptSubmit feature/login ttys002 web-shop
sleep 2
send s2 Notification feature/login ttys002 web-shop "Want to commit and push?"
send s3 Stop main ttys003 notes-app
curl -s -m 2 -X POST -d '{"remaining":0.35}' "http://127.0.0.1:${MAGICAL_LIBRARY_PORT:-4747}/api/usage"
echo "demo events sent"
