// Hills, two rows of snowy pines, a snow field and a cabin with a warm window.
// Nothing here moves, so main.js draws it only when the window size changes.

import { createRandom } from "./random.js";

const COLORS = {
    hills: "#10233b",
    hillsSnow: "#2f4c70",
    backTrees: "#0c1b2e",
    backSnow: "rgb(190 210 235 / 0.35)",
    frontTrees: "#06101d",
    frontSnow: "rgb(225 235 250 / 0.9)",
    groundTop: "#4a6a8e",
    groundBottom: "#9ab3cf",
    wall: "#2a1810",
    roof: "#140c08",
    roofSnow: "#dfe8f4",
    window: "#ffc861",
};

/** A pine made of four stacked triangles, with lighter snowy tips. */
function drawPine(ctx, x, baseY, height, treeColor, snowColor) {
    const halfWidth = height * 0.24;
    ctx.fillStyle = treeColor;
    ctx.fillRect(x - height * 0.025, baseY - height * 0.1, height * 0.05, height * 0.1); // trunk

    for (let i = 0; i < 4; i++) {
        const bottom = baseY - height * (0.08 + i * 0.22);
        const top = i === 3 ? baseY - height : bottom - height * 0.36;
        const hw = halfWidth * (1 - i * 0.2);

        ctx.fillStyle = treeColor;
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x + hw, bottom);
        ctx.lineTo(x - hw, bottom);
        ctx.closePath();
        ctx.fill();

        // Snow on the upper part of each tier
        const snowDepth = (bottom - top) * 0.4;
        ctx.fillStyle = snowColor;
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x + hw * 0.4, top + snowDepth);
        ctx.lineTo(x, top + snowDepth * 0.75);
        ctx.lineTo(x - hw * 0.4, top + snowDepth);
        ctx.closePath();
        ctx.fill();
    }
}

/** A ridge line made of a few overlapping sine waves. */
function ridgeY(x, width, base, amplitude, seed) {
    const n = x / width;
    return (
        base +
        amplitude * (Math.sin(n * 7 + seed) * 0.6 + Math.sin(n * 17 + seed * 2) * 0.3 + Math.sin(n * 3 + seed * 3))
    );
}

function fillBelow(ctx, width, height, yAt, fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 8; x += 8) ctx.lineTo(x, yAt(x));
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
}

function drawCabin(ctx, x, groundY, size) {
    const w = size;
    const h = size * 0.62;
    const top = groundY - h;

    // Chimney, walls, roof
    ctx.fillStyle = COLORS.roof;
    ctx.fillRect(x + w * 0.64, top - h * 0.8, w * 0.12, h * 0.6);
    ctx.fillStyle = COLORS.wall;
    ctx.fillRect(x, top, w, h);
    ctx.fillStyle = COLORS.roof;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.12, top + 2);
    ctx.lineTo(x + w / 2, top - h * 0.7);
    ctx.lineTo(x + w * 1.12, top + 2);
    ctx.closePath();
    ctx.fill();

    // Thick snow on the roof
    ctx.fillStyle = COLORS.roofSnow;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.15, top + 1);
    ctx.lineTo(x + w / 2, top - h * 0.76);
    ctx.lineTo(x + w * 1.15, top + 1);
    ctx.lineTo(x + w * 1.07, top + h * 0.07);
    ctx.lineTo(x + w / 2, top - h * 0.58);
    ctx.lineTo(x - w * 0.07, top + h * 0.07);
    ctx.closePath();
    ctx.fill();

    // Door
    ctx.fillStyle = COLORS.roof;
    ctx.fillRect(x + w * 0.62, top + h * 0.38, w * 0.18, h * 0.62);

    // Window with a cross-shaped frame
    const wx = x + w * 0.16;
    const wy = top + h * 0.3;
    const ww = w * 0.28;
    const wh = h * 0.34;
    ctx.fillStyle = COLORS.window;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = COLORS.wall;
    ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    ctx.fillRect(wx, wy + wh / 2 - 1, ww, 2);

    // Warm light spilling from the window onto the snow
    const glow = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 0, wx + ww / 2, wy + wh / 2, size * 1.3);
    glow.addColorStop(0, "rgb(255 190 100 / 0.32)");
    glow.addColorStop(1, "rgb(255 190 100 / 0)");
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = glow;
    ctx.fillRect(wx - size * 1.3, wy - size * 1.3, size * 2.6, size * 2.6);
    ctx.restore();
}

export function createLandscape() {
    let width = 0;
    let height = 0;

    function resize(view) {
        ({ width, height } = view);
    }

    function draw(ctx) {
        const random = createRandom(1224); // same forest on every visit
        // Scale trees by the smaller side, so phones in portrait don't get giant trees
        const s = Math.min(height, width * 1.1);

        const hillY = (x) => ridgeY(x, width, height * 0.72, height * 0.015, 1);
        const groundY = (x) => ridgeY(x, width, height * 0.82, height * 0.008, 4);

        // 1. Distant hills with a row of small trees on top
        // Gradient: dark forest at the top, misty snow slope lower down
        const hills = ctx.createLinearGradient(0, height * 0.7, 0, height * 0.84);
        hills.addColorStop(0, COLORS.hills);
        hills.addColorStop(1, COLORS.hillsSnow);
        fillBelow(ctx, width, height, hillY, hills);
        for (let x = -10; x < width + 10; x += s * (0.018 + random() * 0.03)) {
            const treeHeight = s * (0.04 + random() * 0.05);
            drawPine(ctx, x, hillY(x) + 4, treeHeight, COLORS.backTrees, COLORS.backSnow);
        }

        // 2. Snow field
        const ground = ctx.createLinearGradient(0, height * 0.8, 0, height);
        ground.addColorStop(0, COLORS.groundTop);
        ground.addColorStop(1, COLORS.groundBottom);
        fillBelow(ctx, width, height, groundY, ground);

        // 3. Cabin in the open area right of centre
        const cabinSize = s * 0.075;
        const cabinX = width * 0.62;
        drawCabin(ctx, cabinX, groundY(cabinX + cabinSize / 2) + cabinSize * 0.08, cabinSize);

        // 4. Big front pines at the left and right edges, framing the scene
        const groves = [
            [-0.02, 0.36],
            [0.82, 1.02],
        ];
        for (const [from, to] of groves) {
            for (let x = width * from; x < width * to; x += s * (0.035 + random() * 0.05)) {
                const treeHeight = s * (0.12 + random() * 0.14);
                drawPine(ctx, x, groundY(x) + s * (0.005 + random() * 0.03), treeHeight, COLORS.frontTrees, COLORS.frontSnow);
            }
        }
    }

    return { layer: "land", resize, draw };
}
