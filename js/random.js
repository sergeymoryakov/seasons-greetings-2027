// Seeded random numbers ("mulberry32"). The same seed always gives the same
// sequence, so stars and trees stay in place when the window is resized.

export function createRandom(seed) {
    let state = seed >>> 0;
    return function random() {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296; // 0 … <1
    };
}
