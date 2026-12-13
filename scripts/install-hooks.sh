#!/bin/sh
# Add Magical Library hooks to Claude Code's user settings (~/.claude/settings.json).
# Backs the file up first. Safe to run twice: it skips hooks that are already there.
set -e
HOOK="$(cd "$(dirname "$0")/.." && pwd)/hooks/report.sh"
SETTINGS="$HOME/.claude/settings.json"
mkdir -p "$HOME/.claude"
[ -f "$SETTINGS" ] || echo '{}' > "$SETTINGS"
[ -f "$SETTINGS.bak-magical-library" ] || cp "$SETTINGS" "$SETTINGS.bak-magical-library"
node - "$SETTINGS" "$HOOK" <<'JS'
const fs = require('fs');
const [file, hook] = process.argv.slice(2);
const s = JSON.parse(fs.readFileSync(file, 'utf8'));
s.hooks ||= {};
let added = 0;
for (const ev of ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'Notification', 'Stop', 'SessionEnd']) {
  const list = (s.hooks[ev] ||= []);
  if (list.some((m) => (m.hooks || []).some((h) => h.command === hook))) continue;
  list.push({ matcher: '', hooks: [{ type: 'command', command: hook }] });
  added++;
}
const sl = require('path').join(require('path').dirname(hook), 'statusline.js');
if (!s.statusLine) { s.statusLine = { type: 'command', command: 'node ' + sl }; console.log('Magical Library: added status line (feeds the usage potion)'); }
else if (!String(s.statusLine.command || '').includes('statusline.js')) console.log('Magical Library: you already have a status line, left it alone (potion stays click-to-set)');
fs.writeFileSync(file, JSON.stringify(s, null, 2) + '\n');
console.log(`Magical Library: added ${added} hook(s); backup at ~/.claude/settings.json.bak-magical-library`);
JS
echo "Restart open Claude Code sessions to pick up the hooks."
