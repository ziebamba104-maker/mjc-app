const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function readSource(file) {
    return fs.readFileSync(path.join(__dirname, file), "utf8");
}

test("le profil propose une palette persistée localement et lisible en mode sombre", () => {
    const html = readSource("index.html");
    const app = readSource("app.js");
    const styles = readSource("styles.css");
    const colors = ["green", "blue", "violet", "amber", "rose"];

    for (const color of colors) {
        assert.match(html, new RegExp(`name="accentColor" value="${color}"`));
        assert.match(styles, new RegExp(`:root\\[data-theme="dark"\\]\\[data-accent="${color}"\\]`));
    }
    assert.match(app, /accentColor: "mjc-accent-color"/);
    assert.match(app, /writeStorage\(STORAGE_KEYS\.accentColor, color\)/);
    assert.match(app, /document\.documentElement\.dataset\.accent = selected/);
});
