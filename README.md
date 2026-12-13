# Magical Library

A live **dashboard for your AI coding agents** (Claude Code, Codex, ...): see every agent window you have open, which repo and branch it is in, and which one needs you. It is drawn as a cozy pixel-art wizard library you can leave open on a second monitor.

![Magical Library preview](docs/preview.gif)

Each terminal window running an agent becomes a little witch or wizard. When an agent is working they wander the cathedral library; when one finishes or needs you ("Want to commit and push?") they float up with a glowing marker labelled with **the repo, branch and terminal** — so you know exactly which window is asking.

- **Bookshelf (top left):** your repos are the books.
- **Potion:** how much of your Claude plan usage is left (weekly and 5-hour), read live from Claude Code's status line. Click it to set a value by hand if you use your own status line.
- **Spells:** your saved skills.
- **Characters (bottom left):** one per agent window, with a status: `working`, `waiting on you`, `done`.
- **Out back:** a secret garden with a koi pond.

## Install

Requirements: Node.js 18+ (no npm packages needed), macOS or Linux, `curl`.

```sh
git clone https://github.com/nadine-codes/magical-library.git
cd magical-library
./scripts/install-hooks.sh   # adds Claude Code hooks to ~/.claude/settings.json (backup: settings.json.bak-magical-library)
```

## Run

```sh
node server/server.js        # serves http://localhost:4747
```

Open http://localhost:4747. Start Claude Code in any repo; its window appears in the library.

Try it without Claude: `./scripts/demo.sh` sends fake agent events.

## How it works

Claude Code hooks (`SessionStart`, `UserPromptSubmit`, `Notification`, `Stop`, `SessionEnd`) run `hooks/report.sh`, which posts the session id, repo folder, git branch and terminal to the local server. The server keeps the state and streams it to the page over Server-Sent Events. The page draws the library with three.js.

## License

MIT — see [LICENSE](LICENSE).
