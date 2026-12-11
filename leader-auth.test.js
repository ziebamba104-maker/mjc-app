const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function readSource(file) {
    return fs.readFileSync(path.join(__dirname, file), "utf8");
}

test("l’accès Leader ne propose que la connexion Google", () => {
    const html = readSource("index.html");
    const app = readSource("app.js");
    const firebase = readSource("firebase-client.js");
    const preload = readSource("preload.js");
    const main = readSource("main.js");

    assert.match(html, /id="leader-google-login-button"/);
    assert.doesNotMatch(html, /leader-(?:username|password|password-setup)/);
    assert.doesNotMatch(app, /handleLeaderLogin|handleLeaderPasswordSetup|leaderLogin\(/);
    assert.doesNotMatch(firebase, /signInWithPassword|leaderPasswordSetup|beginLeaderPasswordSetup/);
    assert.match(firebase, /providerId: "google\.com"/);
    assert.match(firebase, /stored\?\.providerId !== "google\.com"/);
    assert.doesNotMatch(preload, /leader:login|leader:get-session/);
    assert.doesNotMatch(main, /leader:login|leader:get-session|verifyLeaderCredentials/);
});

test("le retour Google ouvre directement le tableau Leader", () => {
    const app = readSource("app.js");
    const firebase = readSource("firebase-client.js");

    assert.match(firebase, /signInWithRedirect\(auth, provider\)/);
    assert.match(firebase, /saveLeaderAuth\(result\.user, email\)/);
    assert.match(app, /googleRedirectResult\?\.status === "signed-in"[\s\S]*?await completeLeaderLogin\(status\)/);
    assert.match(app, /showView\("admin"\)/);
});
