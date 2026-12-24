// Sets up the canvas layers, runs the animation loop and handles
// pause, "reduce motion", hidden tabs and window resizing.

import { createSky } from "./sky.js";
import { createAurora } from "./aurora.js";
import { createLandscape } from "./landscape.js";
import { createSnow } from "./snow.js";
import { createFlybys } from "./flybys.js";
import { createFireworks } from "./fireworks.js";
import { startCountdown } from "./countdown.js";
import { readGreeting, applyGreeting, setupCardDialog } from "./greeting.js";

const canvases = {
    sky: document.getElementById("sky"),
    land: document.getElementById("land"),
    snow: document.getElementById("snow"),
};
const contexts = {
    sky: canvases.sky.getContext("2d"),
    land: canvases.land.getContext("2d"),
    snow: canvases.snow.getContext("2d"),
};
const toggleButton = document.getElementById("motion-toggle");
const fireworksButton = document.getElementById("fireworks-button");
const countdownElement = document.getElementById("countdown");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Scene parts. Each may have resize(view), update(dt, t, wind) and draw(ctx, t).
// "layer" says which canvas it is drawn on (land is drawn once per resize).
const parts = [];

const view = { width: 0, height: 0 };
let running = !reducedMotion.matches;
let frameId = null;
let lastTime = 0;
let wind = 0; // -1 (left) … +1 (right)
let targetWind = 0;

/** Matches canvas pixels to the screen (sharp on Retina, capped at 2× for speed). */
function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.width = window.innerWidth;
    view.height = window.innerHeight;

    for (const [name, canvas] of Object.entries(canvases)) {
        // The sky is soft (gradients, glow), so 1× is enough there and saves
        // about three quarters of the drawing work on Retina screens.
        const scale = name === "sky" ? 1 : dpr;
        canvas.width = Math.round(view.width * scale);
        canvas.height = Math.round(view.height * scale);
        contexts[name].setTransform(scale, 0, 0, scale, 0, 0);
    }

    for (const part of parts) part.resize?.(view, contexts[part.layer]);

    // The landscape doesn't move, so it is drawn only here.
    contexts.land.clearRect(0, 0, view.width, view.height);
    for (const part of parts) {
        if (part.layer === "land") part.draw(contexts.land);
    }

    renderFrame(performance.now(), 0);
}

/** Draws one frame. dt = seconds since the last frame (0 = still picture). */
function renderFrame(time, dt) {
    const t = time / 1000;
    wind += (targetWind - wind) * Math.min(dt * 1.5, 1); // ease towards the pointer

    contexts.sky.clearRect(0, 0, view.width, view.height);
    contexts.snow.clearRect(0, 0, view.width, view.height);

    for (const part of parts) {
        if (part.layer === "land") continue;
        part.update?.(dt, t, wind);
        part.draw(contexts[part.layer], t);
    }
}

function loop(time) {
    const dt = Math.min((time - lastTime) / 1000, 0.05); // avoid jumps after a lag
    lastTime = time;
    renderFrame(time, dt);
    frameId = requestAnimationFrame(loop);
}

function start() {
    if (frameId !== null) return;
    lastTime = performance.now();
    frameId = requestAnimationFrame(loop);
}

function stop() {
    if (frameId === null) return;
    cancelAnimationFrame(frameId);
    frameId = null;
}

function setRunning(value) {
    running = value;
    // Short visible label; the full name is for screen readers
    toggleButton.textContent = running ? "Pause" : "Play";
    toggleButton.setAttribute("aria-label", running ? "Pause animation" : "Play animation");
    if (running && !document.hidden) start();
    else stop();
}

/** Registers scene parts and starts the scene. */
function initScene(sceneParts) {
    parts.push(...sceneParts);
    resize();
    setRunning(running);
}

// ---------- Events ----------
toggleButton.addEventListener("click", () => setRunning(!running));

// Follow the system setting if it changes while the page is open.
reducedMotion.addEventListener("change", (e) => setRunning(!e.matches));

// Save battery: stop drawing while the tab is hidden.
document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (running) start();
});

// Resize at most once per frame.
let resizePending = false;
window.addEventListener("resize", () => {
    if (resizePending) return;
    resizePending = true;
    requestAnimationFrame(() => {
        resizePending = false;
        resize();
    });
});

// Wind follows the mouse or finger horizontally.
window.addEventListener("pointermove", (e) => {
    targetWind = (e.clientX / view.width - 0.5) * 2;
});

// Personal greeting from the link, and the "Create your card" dialog
applyGreeting(readGreeting(window.location.search), {
    dear: document.getElementById("dear"),
    signature: document.querySelector(".signature"),
});
setupCardDialog({
    openButton: document.getElementById("create-card-button"),
    dialog: document.getElementById("card-dialog"),
    pageUrl: window.location.origin + window.location.pathname,
});

const fireworks = createFireworks();

// A click is the visitor's own choice, so it also starts a paused scene.
fireworksButton.addEventListener("click", () => {
    fireworks.play(8);
    if (!running) setRunning(true);
});

startCountdown(countdownElement, (celebrating) => fireworks.setAuto(celebrating));

// Back to front. Far snow is on the sky canvas, so it falls behind the trees.
initScene([
    createSky(),
    createAurora(),
    createFlybys(),
    fireworks,
    createSnow({ layer: "sky", density: 1.2, maxFlakes: 250, radius: [0.6, 1.3], speed: [15, 30], opacity: 0.6 }),
    createLandscape(),
    createSnow({ layer: "snow", density: 0.6, maxFlakes: 120, radius: [1.2, 2.2], speed: [30, 55], opacity: 0.8 }),
    createSnow({ layer: "snow", density: 0.12, maxFlakes: 30, radius: [2.5, 4], speed: [60, 90], opacity: 0.9 }),
]);
