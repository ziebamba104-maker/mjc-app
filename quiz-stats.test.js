const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateStreak } = require("./quiz-stats");

test("compte les jours consécutifs jusqu’à aujourd’hui sans compter les doublons", () => {
    const results = [
        { playerId: "p1", dayKey: "2026-12-10" },
        { playerId: "p1", dayKey: "2026-12-11" },
        { playerId: "p1", dayKey: "2026-12-11" },
        { playerId: "p1", dayKey: "2026-12-12" }
    ];

    assert.equal(calculateStreak(results, "p1", new Date(2026, 11, 12, 12)), 3);
});

test("garde la série de la veille si le quiz du jour n’est pas encore terminé", () => {
    assert.equal(
        calculateStreak([{ playerId: "p1", dayKey: "2026-12-11" }], "p1", new Date(2026, 11, 12, 12)),
        1
    );
});

test("interrompt la série après une journée manquée et ignore les autres joueurs", () => {
    const results = [
        { playerId: "p1", dayKey: "2026-12-12" },
        { playerId: "p1", dayKey: "2026-12-10" },
        { playerId: "p2", dayKey: "2026-12-11" }
    ];

    assert.equal(calculateStreak(results, "p1", new Date(2026, 11, 12, 12)), 1);
});

test("reconstruit la date à partir des anciens résultats qui n’ont pas de dayKey", () => {
    assert.equal(
        calculateStreak(
            [{ playerId: "p1", createdAt: new Date(2026, 11, 12, 10).toISOString() }],
            "p1",
            new Date(2026, 11, 12, 12)
        ),
        1
    );
});
