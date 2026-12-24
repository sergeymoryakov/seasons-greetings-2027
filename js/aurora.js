// Northern lights: a few wavy "curtains" made of thin vertical rays.
// Each ray is a pre-drawn gradient strip (bright green at the bottom,
// fading to violet and then to nothing at the top), stretched and faded
// as the curtain waves. Drawing a ready-made strip is much faster than
// building a new gradient for every ray on every frame.

/** Builds one 1-pixel-wide gradient strip on a small off-screen canvas. */
function makeRay(bottom, middle) {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgb(120 60 200 / 0)");
    g.addColorStop(0.45, middle);
    g.addColorStop(0.88, bottom);
    g.addColorStop(1, "rgb(180 255 210 / 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1, 256);
    return canvas;
}

// Curtain settings. Positions and heights are fractions of the screen height.
const CURTAINS = [
    { base: 0.6, amp: 0.05, height: 0.36, speed: 0.07, phase: 0.0, alpha: 0.55, bottom: "rgb(90 255 160 / 0.9)", middle: "rgb(60 200 170 / 0.35)" },
    { base: 0.52, amp: 0.06, height: 0.32, speed: 0.05, phase: 2.1, alpha: 0.4, bottom: "rgb(120 255 190 / 0.8)", middle: "rgb(150 90 220 / 0.3)" },
    { base: 0.66, amp: 0.04, height: 0.24, speed: 0.09, phase: 4.3, alpha: 0.3, bottom: "rgb(70 220 200 / 0.8)", middle: "rgb(90 120 230 / 0.25)" },
];

export function createAurora() {
    let width = 0;
    let height = 0;
    const curtains = CURTAINS.map((c) => ({ ...c, ray: makeRay(c.bottom, c.middle) }));

    function resize(view) {
        ({ width, height } = view);
    }

    function draw(ctx, t) {
        const step = Math.max(2, width / 450); // ray width in CSS pixels
        ctx.save();
        ctx.globalCompositeOperation = "lighter"; // overlapping light adds up, like real aurora

        for (const c of curtains) {
            for (let x = 0; x < width; x += step) {
                const nx = x / width; // 0 … 1 across the screen
                const wave =
                    Math.sin(nx * 5 + t * c.speed * 6 + c.phase) +
                    0.5 * Math.sin(nx * 13 - t * c.speed * 9 + c.phase * 2);
                const y = height * (c.base + c.amp * wave);

                // Brightness: slow fade along the curtain × fast shimmer of rays
                const envelope = Math.max(0, Math.sin(nx * 3.2 + t * 0.04 + c.phase));
                // Two different frequencies make the rays look less regular
                const shimmer =
                    0.6 + 0.4 * Math.sin(nx * 90 + t * 1.6 + c.phase) * Math.sin(nx * 37 - t * 0.9);
                const alpha = c.alpha * envelope * shimmer;
                if (alpha < 0.01) continue;

                const rayHeight = height * c.height * (0.75 + 0.25 * shimmer);
                ctx.globalAlpha = alpha;
                ctx.drawImage(c.ray, x, y - rayHeight, step + 0.5, rayHeight);
            }
        }
        ctx.restore();
    }

    return { layer: "sky", resize, draw };
}
