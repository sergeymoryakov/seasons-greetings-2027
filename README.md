# Season's Greetings 2027: Aurora Night over Finland

An animated winter greeting card that is drawn live in the browser: starry sky,
northern lights, snowy pine forest, a cabin with a warm window and falling snow.
No photos, no frameworks, no build step.

- **Live:** <https://greetings.moryakov.pro> (for the 2026/27 season)
- **GitHub Pages address:** <https://sergeymoryakov.github.io/seasons-greetings-2027/> (redirects to the address above)

## Features

- Canvas-drawn sky, twinkling stars and a moving aurora
- Layered snow (behind and in front of the forest); move the mouse to change the wind
- **Pause** button; respects the system "reduce motion" setting
- Pauses itself when the browser tab is hidden (saves battery)
- An airliner with real navigation lights (red left, green right, white strobes) and, now and then, Santa's sleigh
- Countdown to New Year in Helsinki; fireworks start by themselves at midnight (first hour), or any time with the **Fireworks** button
- Personal cards: a link like `?to=Anna&from=Sergey` shows "Dear Anna," and "Warm wishes, Sergey"; the **Create card** button builds the link (Copy / Share)

## Run locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. (A local server is needed because the
JavaScript uses ES modules, which browsers don't load from `file://`.)

## Structure

```text
index.html        page structure and text
css/style.css     layout, colours (CSS variables), buttons
js/main.js        sets up the canvases, animation loop, pause and resize
js/sky.js         night-sky gradient and stars
js/aurora.js      northern lights
js/landscape.js   hills, pine forest, cabin (drawn once per resize)
js/snow.js        snow layers
js/flybys.js      airliner and sleigh crossing the sky
js/fireworks.js   rockets and bursts
js/countdown.js   New Year countdown (Helsinki time)
js/greeting.js    personal greeting from the link + "Create card" dialog
js/random.js      seeded random numbers (same forest on every visit)
assets/           icon (SVG + iPhone PNG) and the link-preview image
```

## Credits

Made by Sergey Moryakov with help from [Claude](https://claude.ai).

## License

MIT, see [LICENSE](LICENSE).
