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

test("la connexion Google ouvre le tableau Leader immédiatement", () => {
    const app = readSource("app.js");
    const firebase = readSource("firebase-client.js");
    const rules = readSource("firestore.rules");

    assert.match(firebase, /signInWithPopup\(auth, provider\)/);
    assert.match(firebase, /saveLeaderAuth\(result\.user, email\)/);
    assert.match(firebase, /"ziebamba104@gmail\.com"/);
    assert.match(firebase, /"mouvementdesjeunesenchristmjc@gmail\.com"/);
    assert.match(firebase, /"gekoniasa@gmail\.com"/);
    assert.match(rules, /request\.auth\.token\.email == "gekoniasa@gmail\.com"/);
    assert.match(app, /result\?\.status === "signed-in"[\s\S]*?await completeLeaderLogin\(status\)/);
    assert.match(app, /result\?\.status === "unauthorized"[\s\S]*?Ce compte Google n’est pas autorisé/);
    assert.match(app, /showView\("admin"\)/);
});

test("une session Leader sauvegardée ouvre directement l’espace sans afficher la connexion", () => {
    const app = readSource("app.js");
    const firebase = readSource("firebase-client.js");
    const restore = app.slice(
        app.indexOf("async function restoreLeaderSession"),
        app.indexOf("async function getActiveLeaderSession")
    );

    assert.match(firebase, /refreshToken: user\.refreshToken/);
    assert.match(firebase, /localStorage\.setItem\(leaderStorageKey, JSON\.stringify\(authData\)\)/);
    assert.match(app, /async function openLeaderAccess\(\)[\s\S]*?leaderSession = await getActiveLeaderSession\(\);[\s\S]*?await completeLeaderLogin\(status\)/);
    assert.match(app, /leader-access-button"\)\.addEventListener\("click", openLeaderAccess\)/);
    assert.doesNotMatch(restore, /leader-login-dialog"\)\.hidden = false/);
});

test("le choix d’avatar attend le profil et conserve un avatar local non synchronisé", () => {
    const app = readSource("app.js");

    assert.match(app, /let appInitialization = Promise\.resolve\(\)/);
    assert.match(app, /localAvatarUpdatedAt > remoteAvatarUpdatedAt/);
    assert.match(app, /await appInitialization;[\s\S]{0,120}if \(!currentAccount\)/);
    assert.match(app, /withUpdatedAvatar\(currentAccount, createIconAvatar/);
});
