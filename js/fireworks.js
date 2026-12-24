// Fireworks: rockets rise from behind the forest and burst into sparks
// that slow down (air drag), fall (gravity) and fade out.

const COLORS = ["255 90 90", "255 200 80", "120 220 255", "190 130 255", "120 255 170", "255 255 255"];
const MAX_SPARKS = 2000; // keeps slower devices smooth

const between = (min, max) => min + Math.random() * (max - min);

export function createFireworks() {
    let width = 0;
    let height = 0;
    let gravity = 0;
    let rockets = [];
    let sparks = [];
    let showLeft = 0; // seconds left of a show started with play()
    let auto = false; // true during the New Year celebration
    let nextLaunch = 0;

    function resize(view) {
        ({ width, height } = view);
        gravity = Math.min(height, width * 1.1) * 0.35; // px per s², scales with the screen
    }

    /** Starts (or extends) a show of the given length in seconds. */
    function play(seconds) {
        showLeft = Math.max(showLeft, seconds);
        nextLaunch = 0;
    }

    function setAuto(on) {
        auto = on;
    }

    function launch() {
        const x = width * between(0.12, 0.88);
        const y = height * 0.76; // behind the hills
        const burstY = height * between(0.12, 0.42);
        rockets.push({
            x,
            y,
            vx: between(-20, 20),
            // Speed that reaches burstY exactly at the top of the climb: v = √(2·g·h)
            vy: -Math.sqrt(2 * gravity * (y - burstY)),
        });
    }

    function explode(rocket) {
        const count = Math.round(between(60, 100));
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        const speed = gravity * between(0.6, 0.95);
        for (let i = 0; i < count && sparks.length < MAX_SPARKS; i++) {
            const angle = (i / count) * Math.PI * 2 + Math.random() * 0.1;
            const v = speed * between(0.6, 1);
            sparks.push({
                x: rocket.x,
                y: rocket.y,
                vx: Math.cos(angle) * v,
                vy: Math.sin(angle) * v,
                age: 0,
                life: between(1.2, 2),
                color,
            });
        }
    }

    function update(dt) {
        if (dt === 0) return;

        if (showLeft > 0 || auto) {
            showLeft = Math.max(0, showLeft - dt);
            nextLaunch -= dt;
            if (nextLaunch <= 0) {
                launch();
                nextLaunch = between(0.25, 0.85);
            }
        }

        for (const r of rockets) {
            r.vy += gravity * dt;
            r.x += r.vx * dt;
            r.y += r.vy * dt;
            if (r.vy >= 0) {
                explode(r); // top of the climb
                r.done = true;
            }
        }
        rockets = rockets.filter((r) => !r.done);

        const drag = Math.max(0, 1 - 1.3 * dt);
        for (const p of sparks) {
            p.vx *= drag;
            p.vy = p.vy * drag + gravity * 0.3 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.age += dt;
        }
        sparks = sparks.filter((p) => p.age < p.life);
    }

    function draw(ctx) {
        if (rockets.length === 0 && sparks.length === 0) return;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";

        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgb(255 210 150 / 0.9)";
        for (const r of rockets) {
            ctx.beginPath();
            ctx.moveTo(r.x, r.y);
            ctx.lineTo(r.x - r.vx * 0.05, r.y - r.vy * 0.05);
            ctx.stroke();
        }

        // Each spark is a short streak along its motion, fading with age
        ctx.lineWidth = 2.2;
        for (const p of sparks) {
            const alpha = 1 - p.age / p.life;
            ctx.strokeStyle = `rgb(${p.color} / ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
        }
        ctx.restore();
    }

    return { layer: "sky", resize, update, draw, play, setAuto };
}
