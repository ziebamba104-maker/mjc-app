const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function readSource(file) {
    return fs.readFileSync(path.join(__dirname, file), "utf8");
}

test("les rappels locaux utilisent les permissions, le son et le badge sans backend", () => {
    const app = readSource("app.js");
    const html = readSource("index.html");
    const serviceWorker = readSource("sw.js");

    assert.match(html, /id="prayer-notification-toggle"/);
    assert.match(app, /Notification\.requestPermission\(\)/);
    assert.match(app, /registration\.showNotification\("Temps de prière"/);
    assert.match(app, /AudioContext/);
    assert.match(app, /navigator\.setAppBadge\(nextCount\)/);
    assert.match(app, /setInterval\(checkPrayerNotifications, 15000\)/);
    assert.match(serviceWorker, /addEventListener\("notificationclick"/);
});
