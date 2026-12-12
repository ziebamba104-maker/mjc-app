const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function readSource(file) {
    return fs.readFileSync(path.join(__dirname, file), "utf8");
}

test("les alertes globales affichent le lien du groupe WhatsApp", () => {
    const app = readSource("app.js");
    const styles = readSource("styles.css");

    assert.match(app, /const WHATSAPP_GROUP_URL = "https:\/\/chat\.whatsapp\.com\/[^"]+"/);
    assert.match(app, /function renderWhatsAppGroupLink\(\)[\s\S]*?target="_blank" rel="noopener noreferrer"/);
    assert.match(app, /\$\{alarm\.global \? renderWhatsAppGroupLink\(\) : ""\}/);
    assert.match(app, /\$\{renderWhatsAppGroupLink\(\)\}/);
    assert.match(styles, /\.global-group-link\s*\{[^}]*color:\s*var\(--green\)/);
});
