# Magical Library: rules for Claude

- This is a hackathon build broadcast live on NewTv.Dev. Everything must be built in-session; never copy in pre-made code or assets.
- **Art must be original.** Wizard/witch theme is fine; no Harry Potter names, houses, crests, characters or lookalikes, and no assets from other games or sites. Draw everything in code. One exception, chosen by the owner: the background music in `web/music/` is two Pixabay tracks (free to use under the Pixabay Content License, credited in the README).
- The main character is always a brunette girl with long hair and glasses, maroon and gold robes.
- Keep the server dependency-free (Node built-ins only). three.js comes from a CDN via an import map; no build step.
- Port is 4747. State lives in memory in `server/server.js`.
- Hooks (`hooks/report.sh`) must never block or fail Claude: always exit 0, short curl timeout, run in background.
- Never edit `~/.claude/settings.json` without making a backup first.
- Test: `node server/server.js`, then `./scripts/demo.sh`, then `curl localhost:4747/api/state`.
- Keep usage low: small focused edits, no big rewrites.
- Screenshots for the NewTv.Dev stream: save them inside the project (docs/shots/NN-name.png) and open them with Read. Only images read from inside the project are broadcast; scratchpad images are not.
