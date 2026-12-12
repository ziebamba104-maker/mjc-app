const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function readSource(file) {
    return fs.readFileSync(path.join(__dirname, file), "utf8");
}

test("les témoignages sont soumis avec consentement et publiés après validation Leader", () => {
    const app = readSource("app.js");
    const client = readSource("firebase-client.js");
    const html = readSource("index.html");
    const rules = readSource("firestore.rules");
    const firebase = JSON.parse(readSource("firebase.json"));

    assert.match(html, /data-view-link="temoignages"/);
    assert.match(html, /name="publicConsent" type="checkbox" required/);
    assert.match(html, /data-admin-panel="testimonials"/);
    assert.match(app, /submitTestimonial\(content, currentAccount\.username\)/);
    assert.match(app, /moderateTestimonial\(button\.dataset\.testimonialId, action\)/);
    assert.match(client, /listPublishedTestimonials/);
    assert.match(client, /listMyTestimonialSubmissions/);
    assert.match(client, /status: "pending"/);
    assert.match(client, /status: action === "approve" \? "approved" : "rejected"/);
    assert.match(rules, /match \/testimonialSubmissions\/\{testimonialId\}/);
    assert.match(rules, /match \/testimonials\/\{testimonialId\}/);
    assert.equal(firebase.firestore.rules, "firestore.rules");
});
