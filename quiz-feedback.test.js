const test = require("node:test");
const assert = require("node:assert/strict");
const { getFeedback } = require("./quiz-feedback");

test("les retours sont stables pour un même résultat et un même joueur", () => {
    const result = { id: "daily-1", correct: 9, score: 420 };
    const player = { id: "player-1", name: "Awa" };

    assert.deepEqual(getFeedback(result, player), getFeedback(result, player));
});

test("le personnage biblique correspond au niveau du résultat", () => {
    assert.equal(getFeedback({ correct: 10, score: 500 }, { id: "a", name: "Awa" }).tier, "excellent");
    assert.equal(getFeedback({ correct: 6, score: 300 }, { id: "b", name: "Koffi" }).tier, "good");
    assert.equal(getFeedback({ correct: 2, score: 100 }, { id: "c", name: "Aya" }).tier, "progress");
    assert.equal(getFeedback({ correct: 0, score: 0 }, { id: "d", name: "Yao" }).tier, "rebound");
});

test("un rapport peut générer des retours distincts pour chaque joueur", () => {
    const usedMessages = new Set();
    const usedCharacters = new Set();
    const messages = Array.from({ length: 20 }, (_, index) =>
        getFeedback(
            { id: `result-${index}`, correct: 7, score: 300 },
            { id: `player-${index}`, name: `Joueur ${index}` },
            usedMessages,
            usedCharacters
        ).joke
    );

    assert.equal(new Set(messages).size, messages.length);
});

test("un joueur sans résultat n’est pas présenté comme ayant obtenu zéro réponse", () => {
    const feedback = getFeedback(null, { id: "player-1", name: "Awa" });

    assert.doesNotMatch(feedback.joke, /0\/10/);
    assert.match(feedback.joke, /quiz|manche|points/i);
});
