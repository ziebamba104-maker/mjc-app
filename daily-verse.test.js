const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { references, selectDailyVerse } = require("./daily-verse");

function readSource(file) {
    return fs.readFileSync(path.join(__dirname, file), "utf8");
}

test("les références du jour sont choisies parmi des passages d’enseignement et d’encouragement", () => {
    const app = readSource("app.js");
    const namesMatch = app.match(/const bibleBookNames = \[([\s\S]*?)\];/);
    const bookNames = [...namesMatch[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
    const bible = JSON.parse(readSource("bible-fr.json").replace(/^\uFEFF/, ""));

    assert.ok(references.length >= 30);
    assert.equal(new Set(references.map(({ book, chapter, verse }) => `${book} ${chapter}:${verse}`)).size, references.length);
    for (const reference of references) {
        const bookIndex = bookNames.indexOf(reference.book);
        assert.notEqual(bookIndex, -1, `Livre introuvable : ${reference.book}`);
        assert.ok(
            bible[bookIndex]?.chapters?.[reference.chapter - 1]?.[reference.verse - 1],
            `Verset introuvable : ${reference.book} ${reference.chapter}:${reference.verse}`
        );
    }
    assert.match(app, /MJCDailyVerse\.selectDailyVerse/);
    assert.doesNotMatch(app, /const verseCount = bibleData\.reduce/);
});

test("le même jour garde son verset et le suivant passe au prochain passage choisi", () => {
    const firstDay = new Date(2026, 0, 1, 12);
    const sameDay = new Date(2026, 0, 1, 23);
    const nextDay = new Date(2026, 0, 2, 12);

    assert.deepEqual(selectDailyVerse(firstDay), selectDailyVerse(sameDay));
    assert.notDeepEqual(selectDailyVerse(firstDay).reference, selectDailyVerse(nextDay).reference);
});
