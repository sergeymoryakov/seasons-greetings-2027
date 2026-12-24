// Personal greetings: ?to=Anna&from=Sergey in the link changes the card text,
// and the "Create your card" dialog builds such a link.
// Names are only ever set with textContent (never as HTML), so a link
// cannot inject code into the page.

const MAX_LENGTH = 40;

/** Trims, collapses spaces and shortens a name from the link. */
export function cleanName(value) {
    return (value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_LENGTH);
}

export function readGreeting(search) {
    const params = new URLSearchParams(search);
    return { to: cleanName(params.get("to")), from: cleanName(params.get("from")) };
}

/** The page address with ?to= and ?from= (empty names are left out). */
export function buildLink(pageUrl, { to, from }) {
    const url = new URL(pageUrl);
    url.search = "";
    url.hash = "";
    if (cleanName(to)) url.searchParams.set("to", cleanName(to));
    if (cleanName(from)) url.searchParams.set("from", cleanName(from));
    return url.toString();
}

/** Shows "Dear …," and the sender's name on the card. */
export function applyGreeting({ to, from }, { dear, signature }) {
    if (to) {
        dear.textContent = `Dear ${to},`;
        dear.hidden = false;
        document.title = `Season's Greetings, ${to}`;
    }
    if (from) signature.textContent = `Warm wishes, ${from}`;
}

/** Wires up the "Create your card" dialog. */
export function setupCardDialog({ openButton, dialog, pageUrl }) {
    const form = dialog.querySelector("form");
    const toInput = form.elements.to;
    const fromInput = form.elements.from;
    const output = form.elements.link;
    const copyButton = dialog.querySelector("#copy-link");
    const shareButton = dialog.querySelector("#share-link");
    const previewLink = dialog.querySelector("#preview-link");
    const status = dialog.querySelector("#copy-status");

    function refresh() {
        const link = buildLink(pageUrl, { to: toInput.value, from: fromInput.value });
        output.value = link;
        previewLink.href = link;
        status.textContent = "";
    }

    openButton.addEventListener("click", () => {
        refresh();
        dialog.showModal(); // native dialog: traps focus, Esc closes it
    });
    form.addEventListener("input", refresh);
    form.addEventListener("submit", (e) => e.preventDefault()); // Enter shouldn't reload
    dialog.querySelector("#close-dialog").addEventListener("click", () => dialog.close());

    copyButton.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(output.value);
            status.textContent = "Link copied. Paste it into a message or email.";
        } catch {
            // Older browsers or no permission: select the text for manual copying
            output.select();
            status.textContent = "Press Ctrl+C (⌘C on a Mac) to copy the selected link.";
        }
    });

    // Phones and some browsers offer the system share sheet
    if (navigator.share) {
        shareButton.hidden = false;
        shareButton.addEventListener("click", () => {
            navigator.share({ title: "Season's Greetings", url: output.value }).catch(() => {});
        });
    }
}
