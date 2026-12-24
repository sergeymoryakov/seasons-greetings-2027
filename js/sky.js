// Night-sky gradient, a soft moon glow and twinkling stars.

import { createRandom } from "./random.js";

export function createSky() {
    let width = 0;
    let height = 0;
    let gradient = null;
    let moonGlow = null;
    let stars = [];

    function resize(view, ctx) {
        ({ width, height } = view);

        gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, "#02040f");
        gradient.addColorStop(0.45, "#061633");
        gradient.addColorStop(0.75, "#0c2a4a");
        gradient.addColorStop(1, "#1d3d5e");

        // Faint light from a moon just outside the top-left corner
        moonGlow = ctx.createRadialGradient(width * 0.1, 0, 0, width * 0.1, 0, height * 0.7);
        moonGlow.addColorStop(0, "rgb(200 220 255 / 0.10)");
        moonGlow.addColorStop(1, "rgb(200 220 255 / 0)");

        const random = createRandom(2027);
        const count = Math.min(Math.round((width * height) / 2200), 700);
        stars = Array.from({ length: count }, () => ({
            x: random() * width,
            y: random() * height * 0.8,
            size: random() < 0.92 ? 0.6 + random() * 0.8 : 1.4 + random() * 0.8,
            phase: random() * Math.PI * 2,
            speed: 0.6 + random() * 2,
        }));
    }

    function draw(ctx, t) {
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = moonGlow;
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = "#fff";
        for (const star of stars) {
            // Each star brightens and dims on its own rhythm
            const twinkle = 0.5 + 0.5 * Math.sin(t * star.speed + star.phase);
            ctx.globalAlpha = 0.25 + 0.75 * twinkle;
            ctx.fillRect(star.x, star.y, star.size, star.size);
        }
        ctx.globalAlpha = 1;
    }

    return { layer: "sky", resize, draw };
}
