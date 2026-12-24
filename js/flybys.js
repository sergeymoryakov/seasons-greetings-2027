// Things that cross the sky now and then: an airliner at cruise altitude
// (mostly its lights and a faint contrail) and, every third time, Santa's sleigh.

const FIRST_FLYBY_AFTER = 6; // seconds
const PAUSE_BETWEEN = [14, 30]; // seconds, random within this range

const between = ([min, max]) => min + Math.random() * (max - min);
const lerp = (a, b, p) => a + (b - a) * p;

export function createFlybys() {
    let width = 0;
    let height = 0;
    let s = 0; // scale: the smaller screen side
    let active = null;
    let timer = FIRST_FLYBY_AFTER;
    let count = 0;

    function resize(view) {
        ({ width, height } = view);
        s = Math.min(height, width * 1.1);
        active = null; // positions depend on the screen size
    }

    function makePlane() {
        const dir = Math.random() < 0.5 ? 1 : -1; // +1 = flying right
        const y0 = height * (0.04 + Math.random() * 0.12);
        return {
            kind: "plane",
            dir,
            x0: dir > 0 ? -60 : width + 60,
            x1: dir > 0 ? width + 60 : -60,
            y0,
            y1: y0 + height * (Math.random() - 0.5) * 0.06,
            duration: between([22, 30]), // slow: it is far away
            progress: 0,
        };
    }

    function makeSleigh() {
        return {
            kind: "sleigh",
            x0: -s * 0.3,
            x1: width + s * 0.1,
            y: height * 0.45,
            duration: 14,
            progress: 0,
            sparkles: [],
        };
    }

    function update(dt, t) {
        if (dt === 0) return;
        if (active) {
            active.progress += dt / active.duration;
            if (active.kind === "sleigh") updateSparkles(active, dt, t);
            if (active.progress >= 1) active = null;
            return;
        }
        timer -= dt;
        if (timer <= 0) {
            count += 1;
            active = count % 3 === 2 ? makeSleigh() : makePlane();
            timer = between(PAUSE_BETWEEN);
        }
    }

    function draw(ctx, t) {
        if (!active) return;
        if (active.kind === "plane") drawPlane(ctx, t, active);
        else drawSleigh(ctx, t, active);
    }

    // ---------- Airliner ----------

    function drawPlane(ctx, t, plane) {
        const x = lerp(plane.x0, plane.x1, plane.progress);
        const y = lerp(plane.y0, plane.y1, plane.progress);
        const size = Math.max(12, s * 0.024); // fuselage length in px
        const dir = plane.dir;

        // Contrail: a thin line behind the plane, fading out
        const angle = Math.atan2(plane.y1 - plane.y0, plane.x1 - plane.x0);
        const trail = s * 0.4;
        const tx = x - Math.cos(angle) * trail;
        const ty = y - Math.sin(angle) * trail;
        const contrail = ctx.createLinearGradient(x, y, tx, ty);
        contrail.addColorStop(0, "rgb(200 215 235 / 0)");
        contrail.addColorStop(0.08, "rgb(200 215 235 / 0.22)");
        contrail.addColorStop(1, "rgb(200 215 235 / 0)");
        ctx.strokeStyle = contrail;
        ctx.lineWidth = Math.max(1.5, size * 0.12);
        ctx.beginPath();
        ctx.moveTo(x - size * 0.4 * dir, y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        // Faint silhouette, seen almost from the side
        const tail = x - size * 0.5 * dir;
        const farTip = { x: x - size * 0.12 * dir, y: y - size * 0.16 };
        const nearTip = { x: x - size * 0.12 * dir, y: y + size * 0.22 };
        ctx.strokeStyle = "rgb(150 170 200 / 0.4)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + size * 0.5 * dir, y); // nose
        ctx.lineTo(tail, y);
        ctx.moveTo(x + size * 0.05 * dir, y);
        ctx.lineTo(farTip.x, farTip.y);
        ctx.moveTo(x + size * 0.05 * dir, y);
        ctx.lineTo(nearTip.x, nearTip.y);
        ctx.moveTo(tail, y);
        ctx.lineTo(tail - size * 0.05 * dir, y - size * 0.18); // fin
        ctx.stroke();

        // Navigation lights: red on the LEFT wingtip, green on the RIGHT.
        // Seen from the ground (looking north): a plane flying right (east)
        // has its left wing pointing away from us, so red appears higher.
        // Flying left (west), the left wing points towards us: red is lower.
        const redTip = dir > 0 ? farTip : nearTip;
        const greenTip = dir > 0 ? nearTip : farTip;
        drawLight(ctx, redTip.x, redTip.y, "255 60 60", 1.6);
        drawLight(ctx, greenTip.x, greenTip.y, "60 255 120", 1.6);

        // White strobes on both wingtips: double flash every 1.3 s
        const strobe = t % 1.3;
        if (strobe < 0.05 || (strobe > 0.15 && strobe < 0.2)) {
            drawLight(ctx, farTip.x, farTip.y, "255 255 255", 2.2);
            drawLight(ctx, nearTip.x, nearTip.y, "255 255 255", 2.2);
        }
        // Red anti-collision beacon on the fuselage, about once a second
        if (t % 1 < 0.12) drawLight(ctx, x, y - 1.5, "255 40 40", 1.8);
    }

    /** A small light with a soft halo. */
    function drawLight(ctx, x, y, rgb, radius) {
        ctx.fillStyle = `rgb(${rgb} / 0.25)`;
        ctx.beginPath();
        ctx.arc(x, y, radius * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgb(${rgb})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }

    // ---------- Santa's sleigh ----------

    function sleighPosition(sleigh, t) {
        const p = sleigh.progress;
        return {
            x: lerp(sleigh.x0, sleigh.x1, p),
            // Gentle climb and dip, plus a small bob
            y: sleigh.y - Math.sin(p * Math.PI) * height * 0.06 + Math.sin(t * 3) * s * 0.004,
        };
    }

    function updateSparkles(sleigh, dt, t) {
        const { x, y } = sleighPosition(sleigh, t);
        for (let i = 0; i < 3; i++) {
            sleigh.sparkles.push({
                x: x + Math.random() * s * 0.01,
                y: y - Math.random() * s * 0.02,
                vx: (Math.random() - 0.5) * 30,
                vy: 5 + Math.random() * 25,
                life: 1 + Math.random() * 0.6,
                age: 0,
            });
        }
        for (const sp of sleigh.sparkles) {
            sp.age += dt;
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;
        }
        sleigh.sparkles = sleigh.sparkles.filter((sp) => sp.age < sp.life);
    }

    function drawSleigh(ctx, t, sleigh) {
        const { x, y } = sleighPosition(sleigh, t);

        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const sp of sleigh.sparkles) {
            ctx.globalAlpha = 1 - sp.age / sp.life;
            ctx.fillStyle = Math.random() < 0.3 ? "#fff" : "#ffd98a";
            ctx.fillRect(sp.x, sp.y, 1.6, 1.6);
        }
        ctx.restore();

        // Sleigh and reindeer as one golden silhouette, drawn in units of size/100
        const u = (s * 0.2) / 100;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(u, u);
        ctx.fillStyle = "#ffd98a";
        ctx.strokeStyle = "#ffd98a";
        ctx.lineCap = "round";
        ctx.shadowColor = "rgb(255 210 120 / 0.8)";
        ctx.shadowBlur = 12;

        // Sleigh body with a curled back, runner and struts
        ctx.beginPath();
        ctx.moveTo(2, -6);
        ctx.lineTo(24, -6);
        ctx.lineTo(28, -15);
        ctx.lineTo(6, -14);
        ctx.quadraticCurveTo(0, -14, 0, -22);
        ctx.lineTo(-3, -22);
        ctx.quadraticCurveTo(-4, -8, 2, -6);
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.lineTo(26, 0);
        ctx.quadraticCurveTo(32, 0, 31, -6);
        ctx.moveTo(6, 0);
        ctx.lineTo(6, -6);
        ctx.moveTo(20, 0);
        ctx.lineTo(20, -6);
        ctx.stroke();

        // Santa, his hat and the sack of presents
        ctx.beginPath();
        ctx.arc(4, -18, 5, 0, Math.PI * 2); // sack
        ctx.ellipse(13, -18, 5.5, 6, 0, 0, Math.PI * 2); // body
        ctx.moveTo(16.5, -26);
        ctx.arc(13, -26, 3.5, 0, Math.PI * 2); // head
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(10, -28);
        ctx.lineTo(16, -28);
        ctx.lineTo(8, -35); // hat tip, blown backwards
        ctx.fill();

        // Three reindeer, legs galloping
        const deer = [44, 64, 84];
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(28, -12);
        ctx.lineTo(deer[deer.length - 1] + 6, -18); // reins
        ctx.stroke();
        deer.forEach((cx, i) => drawReindeer(ctx, cx, Math.sin(t * 12 + i * 1.3)));

        ctx.restore();
    }

    function drawReindeer(ctx, cx, gallop) {
        ctx.beginPath();
        ctx.ellipse(cx, -14, 8, 4, 0, 0, Math.PI * 2); // body
        ctx.moveTo(cx + 12.5, -22);
        ctx.arc(cx + 10, -22, 2.5, 0, Math.PI * 2); // head
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + 6, -16);
        ctx.lineTo(cx + 9, -21); // neck
        ctx.moveTo(cx + 9, -24);
        ctx.lineTo(cx + 7, -30); // antlers
        ctx.moveTo(cx + 7.8, -27.5);
        ctx.lineTo(cx + 4.5, -29);
        ctx.moveTo(cx + 11, -24);
        ctx.lineTo(cx + 12.5, -30);
        ctx.moveTo(cx + 5, -11);
        ctx.lineTo(cx + 5 + gallop * 4, -3); // front legs
        ctx.moveTo(cx + 3, -11);
        ctx.lineTo(cx + 3 - gallop * 2, -3);
        ctx.moveTo(cx - 5, -11);
        ctx.lineTo(cx - 5 - gallop * 4, -3); // back legs
        ctx.moveTo(cx - 3, -11);
        ctx.lineTo(cx - 3 + gallop * 2, -3);
        ctx.moveTo(cx - 8, -15);
        ctx.lineTo(cx - 10, -17); // tail
        ctx.stroke();
    }

    return { layer: "sky", resize, update, draw };
}
