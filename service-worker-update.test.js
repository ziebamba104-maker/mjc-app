const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function readSource(file) {
    return fs.readFileSync(path.join(__dirname, file), "utf8");
}

test("vérifie les mises à jour toutes les dix minutes et recharge seulement lors d’un changement", () => {
    const html = readSource("index.html");

    assert.match(html, /const updateCheckIntervalMs = 10 \* 60 \* 1000/);
    assert.match(html, /registration\.update\(\)\.catch/);
    assert.match(html, /window\.setInterval\(checkForUpdates, updateCheckIntervalMs\)/);
    assert.match(html, /document\.visibilityState !== "visible"/);
    assert.match(html, /window\.location\.reload\(\)/);
    assert.match(html, /if \(!hadController\)/);
});
