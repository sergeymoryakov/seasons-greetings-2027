// Countdown to midnight in Helsinki. Finland is on EET (UTC+2) in winter,
// so the offset can be written straight into the date.

export const NEW_YEAR = new Date("2027-01-01T00:00:00+02:00");
const CELEBRATE_FOR_MS = 60 * 60 * 1000; // automatic fireworks for the first hour

const pad = (n) => String(n).padStart(2, "0");

/** Text for the countdown line. Kept separate from the page so it can be tested. */
export function describeCountdown(msLeft) {
    if (msLeft <= 0) return "Happy New Year 2027!";
    const totalSeconds = Math.floor(msLeft / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const dayText = days > 0 ? `${days} ${days === 1 ? "day" : "days"} ` : "";
    return `New Year in Helsinki: ${dayText}${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Updates `element` every second. Calls onCelebrate(true) during the first
 * hour of the New Year and onCelebrate(false) otherwise.
 */
export function startCountdown(element, onCelebrate) {
    function tick() {
        const msLeft = NEW_YEAR.getTime() - Date.now();
        element.textContent = describeCountdown(msLeft);
        onCelebrate(msLeft <= 0 && msLeft > -CELEBRATE_FOR_MS);
    }
    tick();
    setInterval(tick, 1000);
}
