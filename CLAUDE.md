# CLAUDE.md: seasons-greetings-2027

Project notes for Claude Code. Workspace rules: `~/Digital-Projects/CLAUDE.md`.

- **Name:** seasons-greetings-2027 ("Aurora Night over Finland")
- **GitHub:** https://github.com/sergeymoryakov/seasons-greetings-2027
- **Live:** https://greetings.moryakov.pro (live 2026-12-25, HTTPS enforced; github.io address redirects there). Temporary for the season: decide around 2027-01-07.
- **Stack:** plain HTML, CSS, vanilla JS (ES modules). No dependencies, no build step.
- **Run locally:** `python3 -m http.server 8000`, open http://localhost:8000
- **Deploy:** GitHub Pages from `main`, root folder: every push to `main` goes live in about a minute. Subdomain: CNAME record `greetings` → `sergeymoryakov.github.io` in Namecheap cPanel Zone Editor + the `CNAME` file in the repo (created by GitHub; keep it).
- **Take-down:** remove the custom domain in Settings → Pages, then delete the CNAME record in cPanel.
- **Successor of:** `projects-2023/seasons-greetings` (left untouched).

## Decisions (2026-12-24)
- Code-drawn scene, no photos. Plane and sleigh flybys as the aviation touch.
- English only. `moryakov.pro` gets a subdomain, the main site stays untouched.
- Only relative paths, so the files work from any folder or domain.
- Accessibility: real `h1`, Pause button, `prefers-reduced-motion`, stop when the tab is hidden.

## Build steps
- [x] 0 Skeleton (README, CLAUDE.md, .gitignore, LICENSE)
- [x] 1 Page structure, CSS variables, headline, pause + reduced motion
- [x] 2 Sky, stars, aurora
- [x] 3 Forest, cabin, layered snow
- [x] 4 Plane and sleigh flybys
- [x] 5 New Year countdown (Helsinki time) + fireworks + preview button
- [x] 6 Personal greeting link `?to=&from=` + "Create your card" form (text only, no HTML injection)
- [x] 7 Social preview image, favicon, meta tags, performance pass
- [x] 8 gitleaks → push → GitHub Pages → greetings.moryakov.pro (live 2026-12-25)
- [x] 9 Log in PROJECT_CONTEXT and triage (inventory is a 2026-11-23 snapshot, not updated)
