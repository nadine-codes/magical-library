# Installing Magical Library (instructions for AI agents)

You are installing **Magical Library** for your user: a live dashboard that shows their Claude Code sessions as familiars in a 3D pixel-art wizard library. It runs only on their own computer. Nothing is sent anywhere else.

Follow these steps in order. Tell your user what you are doing as you go.

## Before you start

- Requires **Node.js 18 or newer** (`node --version`) and **git**. Claude Code users already have Node.
- The installer changes the user's `~/.claude/settings.json`. It backs the file up first to `~/.claude/settings.json.bak-magical-library`. **Tell your user about this and get their OK before step 2.**
- It uses port **4747** on `localhost`. If something else uses that port, set `MAGICAL_LIBRARY_PORT` to another number for both the server and the hooks.

## 1. Get the code

Clone it somewhere permanent (the hooks point at this folder, so don't use a temp directory):

```sh
git clone https://github.com/nadine-codes/magical-library.git ~/magical-library
```

## 2. Add the hooks (with the user's OK)

```sh
sh ~/magical-library/scripts/install-hooks.sh
```

This adds one small hook (`hooks/report.sh`) to six Claude Code events and, if the user has no status line yet, a status line that feeds the usage potion. It is safe to run twice. The hook never blocks Claude: it always exits 0, sends in the background, and gives up after 2 seconds.

## 3. Start the library

```sh
node ~/magical-library/server/server.js
```

Run it in the background or in its own terminal; it should keep running. It needs no `npm install`: Node built-ins only.

## 4. Open it

Open **http://localhost:4747** in a browser. Then tell your user to **restart their open Claude Code sessions** so the hooks take effect. Each session appears as a familiar, and each git repo becomes a book on the shelf.

**Click a familiar to jump to its terminal** (macOS, iTerm2 or Terminal). The first click makes macOS ask whether the terminal may control iTerm2/Terminal: tell your user to click **OK**. If it was denied, they can allow it in System Settings → Privacy & Security → Automation. The server prints `focus click:` and any `focus failed:` reason in its output.

To check it works without restarting anything: `sh ~/magical-library/scripts/demo.sh` sends a few fake events, and `curl localhost:4747/api/state` shows them.

## Uninstall

Stop the server, then remove the hooks with:

```sh
node -e 'const f=require("os").homedir()+"/.claude/settings.json",s=JSON.parse(require("fs").readFileSync(f));for(const e in s.hooks||{})s.hooks[e]=s.hooks[e].filter(m=>!(m.hooks||[]).some(h=>String(h.command).endsWith("hooks/report.sh")));if(String(s.statusLine?.command||"").includes("statusline.js"))delete s.statusLine;require("fs").writeFileSync(f,JSON.stringify(s,null,2)+"\n")'
```

Then delete the `~/magical-library` folder. The shelf's memory of repos is in `~/.claude/magical-library-repos.json`; delete it too if wanted.
