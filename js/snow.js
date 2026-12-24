// One layer of falling snow. main.js uses three layers: small, slow flakes
// behind the forest and bigger, faster ones in front, which gives depth.

/**
 * @param {object} options
 * @param {"sky"|"snow"} options.layer  canvas to draw on
 * @param {number} options.density      flakes per 10 000 px² of screen
 * @param {number} options.maxFlakes    upper limit, keeps big screens fast
 * @param {[number, number]} options.radius  min / max flake radius (px)
 * @param {[number, number]} options.speed   min / max fall speed (px per second)
 * @param {number} options.opacity
 */
export function createSnow({ layer, density, maxFlakes, radius, speed, opacity }) {
    let width = 0;
    let height = 0;
    let flakes = [];
    const fillStyle = `rgb(255 255 255 / ${opacity})`;

    const between = ([min, max]) => min + Math.random() * (max - min);

    function newFlake() {
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            r: between(radius),
            vy: between(speed),
            swayAmp: 8 + Math.random() * 18, // px per second sideways
            swayFreq: 0.5 + Math.random(),
            phase: Math.random() * Math.PI * 2,
        };
    }

    function resize(view) {
        ({ width, height } = view);
        const count = Math.min(Math.round(((width * height) / 10000) * density), maxFlakes);
        flakes = Array.from({ length: count }, newFlake);
    }

    function update(dt, t, wind) {
        for (const f of flakes) {
            // Faster (nearer) flakes are pushed harder by the wind
            const drift = wind * f.vy * 0.8 + Math.cos(t * f.swayFreq + f.phase) * f.swayAmp;
            f.x += drift * dt;
            f.y += f.vy * dt;

            // Wrap around the edges instead of creating new flakes
            if (f.y > height + f.r) {
                f.y = -f.r;
                f.x = Math.random() * width;
            }
            if (f.x > width + f.r) f.x = -f.r;
            else if (f.x < -f.r) f.x = width + f.r;
        }
    }

    function draw(ctx) {
        // One path for the whole layer is much faster than one per flake
        ctx.fillStyle = fillStyle;
        ctx.beginPath();
        for (const f of flakes) {
            ctx.moveTo(f.x + f.r, f.y);
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        }
        ctx.fill();
    }

    return { layer, resize, update, draw };
}
