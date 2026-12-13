# Magical Library

**Live demo:** https://magicallibrary.vercel.app (fake familiars; install it to see your own)

When you run several Claude Code sessions at once, it's hard to keep track of them: which one is working, which one finished, which one is waiting on you. Magical Library puts all your open sessions in one place, but instead of another plain dashboard, it's a cozy 3D pixel-art wizard library you'd actually enjoy leaving open.

Each session is a familiar: it walks to a desk and works while Claude works, casts spells when it uses skills, rests in the garden or café when it's done, and rings a chime when it needs your attention. Click a familiar to jump to its terminal. Each git repo is a book on the shelf, with ribbons for its branches, and a potion shows how much of your plan usage is left. It runs entirely on your own computer through Claude Code hooks, with nothing sent anywhere.

![Magical Library preview](docs/preview.gif)

Each terminal window running an agent becomes a little witch or wizard. When an agent is working they wander the cathedral library; when one finishes or needs you ("Want to commit and push?") they float up with a glowing marker labelled with **the repo, branch and terminal**, so you know exactly which window is asking.

- **Bookshelf (top left):** every repo an agent has worked in is a book, remembered after its window closes (dimmed). Ribbon bookmarks are its git **branches**; the glowing gold ribbon is the branch an agent is on right now. A ✦ at the bottom means the repo has git **tags** (saved versions). Click a book to see its branches, which familiar is on each, the last commit and the tags.
- **Potion:** how much of your Claude plan usage you have **used** (same as Claude's `/usage`). Teal under 50%, amber under 80%, red above.
- **Spells:** skills your agents have actually cast (hover for how often and in which repos). The small "N known" note lists skills installed but not used yet.
- **Characters (bottom left):** one per agent window, with a status: `working`, `waiting on you`, `done`.
- **Out back:** a secret garden with a koi pond.

<img width="3006" height="1598" alt="magicallibraryfamiliarsbookpotion" src="https://github.com/user-attachments/assets/92b51d7b-37c2-4728-830b-8acef1681a1c" />

## Install

**Easiest: tell your agent.** Paste this into Claude Code (or any coding agent):

```text
Read https://github.com/nadine-codes/magical-library/blob/main/AGENTS.md and install Magical Library for me.
```

It follows [AGENTS.md](AGENTS.md), asks before it touches your settings, and backs them up first.

**Or by hand:**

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

## Automatic usage sync

The potion fills by itself. `scripts/install-hooks.sh` registers `hooks/statusline.js` as Claude Code's **status line**. Every time a Claude window refreshes its status line, Claude Code hands the script its `rate_limits` (5-hour session and weekly usage, with reset times). The script forwards them to the server and prints a short line in your terminal, e.g. `✦ my-repo · session 3% used · week 85% used`. The latest value is saved in `~/.claude/magical-library-usage.json`, so it survives restarts.

If you already have your own status line, the installer leaves it alone; click the potion to type the % used by hand instead.

## Spells (skills)

A **skill** is a packaged set of instructions Claude Code can load for a specific job (for example a code-review checklist or a deploy routine). Each skill is a folder with a `SKILL.md` file, kept in `~/.claude/skills` (yours, shared by every project, including skills synced from claude.ai) or in a repo's `.claude/skills` (that project only).

The Shelf's **Spells** row shows the skills your agents have **actually cast**, not everything you have installed:

- When any Claude window uses a skill, the `PreToolUse` hook reports it, and the server records the skill, how many times it was cast and in which repos. Hover a spell to see this.
- Cast spells are saved in `~/.claude/magical-library-spells.json`, so they survive restarts.
- The small **"N known"** note counts the skills installed in `~/.claude/skills` that haven't been cast yet; hover it for the list.

If no agent has used a skill yet, the row reads "no spells cast yet".

## How it works

Claude Code hooks (`SessionStart`, `UserPromptSubmit`, `Notification`, `Stop`, `SessionEnd`) run `hooks/report.sh`, which posts the session id, repo folder, git branch and terminal to the local server. The server keeps the state and streams it to the page over Server-Sent Events. The page draws the library with three.js.

## Roadmap

**On your phone.** Today the library runs on your own computer and only that computer can open it (the server listens on 127.0.0.1 on purpose). Next steps, in order:

1. **Mobile layout.** On narrow screens, fold the Shelf and Familiars panels into a bar you can open; one-finger drag to pan, pinch to zoom.
2. **Add to Home Screen.** A web app manifest and an original pixel icon, so Safari's *Share → Add to Home Screen* opens it full screen like an app.
3. **Same Wi-Fi, with a secret link.** An opt-in setting (e.g. `MAGICAL_LIBRARY_LAN=1`) that accepts connections from your network only with a long random key in the URL, and prints the link as a QR code to scan with your phone.
4. **From anywhere, privately.** Works with option 3 over [Tailscale](https://tailscale.com): your Mac and phone share a private encrypted network, so the library opens on mobile data too, with no data leaving your devices.
5. **Maybe later: a cloud relay.** Would need accounts and storage, and session data would leave your computer, so only if people ask for it.

## Credits

Background music, played in turn: "Castle Chime Dreams" by turning_pages and "Moonlight on the Linen Veil" by Forgotten Hero Records, both from [Pixabay](https://pixabay.com/music/) under the [Pixabay Content License](https://pixabay.com/service/license-summary/) (free to use). Everything else, including all art, is drawn in code in this repo.

## License

MIT, see [LICENSE](LICENSE).
