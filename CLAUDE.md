# CLAUDE.md: seasons-greetings-2027

Project notes for Claude Code. Workspace rules: `~/Digital-Projects/CLAUDE.md`.

- **Name:** seasons-greetings-2027 ("Aurora Night over Finland")
- **GitHub:** https://github.com/sergeymoryakov/seasons-greetings-2027 (to be created by Sergey on github.com)
- **Live:** https://sergeymoryakov.github.io/seasons-greetings-2027/ (planned) and https://greetings.moryakov.pro (planned subdomain, temporary for the season)
- **Stack:** plain HTML, CSS, vanilla JS (ES modules). No dependencies, no build step.
- **Run locally:** `python3 -m http.server 8000`, open http://localhost:8000
- **Deploy:** GitHub Pages from `main`, root folder. Subdomain via a CNAME record at Namecheap + a `CNAME` file in the repo (step 8).
- **Successor of:** `projects-2023/seasons-greetings` (left untouched).

## Decisions (2026-12-24)
- Code-drawn scene, no photos. Plane and sleigh flybys as the aviation touch.
- English only. `moryakov.pro` gets a subdomain, the main site stays untouched.
- Only relative paths, so the files work from any folder or domain.
- Accessibility: real `h1`, Pause button, `prefers-reduced-motion`, stop when the tab is hidden.

## Build steps
- [x] 0 Skeleton (README, CLAUDE.md, .gitignore, LICENSE)
- [ ] 1 Page structure, CSS variables, headline, pause + reduced motion
- [ ] 2 Sky, stars, aurora
- [ ] 3 Forest, cabin, layered snow
- [ ] 4 Plane and sleigh flybys
- [ ] 5 New Year countdown (Helsinki time) + fireworks + preview button
- [ ] 6 Personal greeting link `?to=&from=` + "Create your card" form (text only, no HTML injection)
- [ ] 7 Social preview image, favicon, meta tags, performance pass
- [ ] 8 gitleaks → push → GitHub Pages → greetings.moryakov.pro
- [ ] 9 Log in PROJECT_CONTEXT, inventory, triage
