# Decisions

**Claude Code hooks for status, not screen-scraping terminals.** Hooks fire on exactly the events we care about (prompt sent, needs attention, finished) and give us the session id and working folder. Rejected: parsing terminal output or tmux panes, which is fragile and breaks across terminals.

**A tiny Node server with no dependencies.** It just holds state and streams it to the browser over Server-Sent Events. Rejected: a background `magicallibrary-core` daemon that also *runs* the agents, and tmux supervision. Both are bigger than a hackathon allows. Agents keep running in your own terminals no matter what this app does, so quitting the app never stops them.

**Web page + three.js, loaded from a CDN.** 3D geometry with low-res rendering and flat-shaded colors gives the "3D pixel art" look without drawing thousands of sprites. Rejected: hand-drawn 2D sprite sheets (too slow to make well in time), Electron (extra install weight).

**All art is drawn in code and original.** Maroon-and-gold palette, our own characters. Rejected: any Harry Potter names, houses, crests or lookalike characters, and any assets from existing games.

**Potion = usage *used*, synced from Claude Code.** It matches how Claude's own `/usage` reports it, so the numbers never need translating. We first showed usage remaining, like a mana bar, but it was confusing next to Claude's display. The status line feeds it automatically; we rejected scraping or guessing usage from logs.

**Cut for time:** agents handing tasks to other agents, and keeping agent processes alive across app restarts. Noted as future work.

**MIT license.** Simple and permissive.
