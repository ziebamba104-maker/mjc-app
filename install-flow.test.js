const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function readSource(file) {
    return fs.readFileSync(path.join(__dirname, file), "utf8");
}

test("le bouton utilise l’installation native disponible et guide les autres navigateurs", () => {
    const app = readSource("app.js");
    const html = readSource("index.html");
    const manifest = JSON.parse(readSource("manifest.webmanifest"));

    assert.match(app, /window\.addEventListener\("beforeinstallprompt"/);
    assert.match(app, /await installPrompt\.prompt\(\)/);
    assert.match(app, /isIosDevice[\s\S]*?Partager[\s\S]*?Sur l’écran d’accueil[\s\S]*?Ajouter/);
    assert.match(app, /isAndroidDevice[\s\S]*?Installer l’application[\s\S]*?Ajouter à l’écran d’accueil/);
    assert.match(html, /id="install-help-dialog"/);
    assert.match(html, /id="install-help-steps"/);
    assert.match(app, /window\.addEventListener\("appinstalled"/);
    assert.equal(manifest.display, "standalone");
    assert.ok(manifest.icons.some((icon) => icon.sizes === "192x192"));
});
