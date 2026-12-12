(function (root, factory) {
    const api = factory();
    root.MJCDailyVerse = api;
    if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis === "undefined" ? this : globalThis, function () {
    const references = Object.freeze([
        ["Psaumes", 23, 1],
        ["Psaumes", 27, 1],
        ["Psaumes", 34, 18],
        ["Psaumes", 37, 5],
        ["Psaumes", 46, 2],
        ["Psaumes", 55, 22],
        ["Psaumes", 62, 5],
        ["Psaumes", 91, 2],
        ["Psaumes", 121, 2],
        ["Proverbes", 3, 5],
        ["Proverbes", 3, 6],
        ["Proverbes", 16, 3],
        ["Ésaïe", 40, 31],
        ["Ésaïe", 41, 10],
        ["Ésaïe", 43, 2],
        ["Lamentations", 3, 22],
        ["Lamentations", 3, 23],
        ["Deutéronome", 31, 8],
        ["Josué", 1, 9],
        ["Matthieu", 5, 16],
        ["Matthieu", 6, 33],
        ["Matthieu", 11, 28],
        ["Jean", 14, 27],
        ["Jean", 15, 5],
        ["Romains", 8, 28],
        ["Romains", 12, 12],
        ["2 Corinthiens", 12, 9],
        ["Philippiens", 4, 6],
        ["Philippiens", 4, 7],
        ["Philippiens", 4, 13],
        ["Colossiens", 3, 23],
        ["2 Timothée", 1, 7],
        ["Hébreux", 4, 16],
        ["Jacques", 1, 5],
        ["1 Pierre", 5, 7],
        ["1 Jean", 4, 18],
        ["Apocalypse", 21, 4]
    ].map(([book, chapter, verse]) => Object.freeze({ book, chapter, verse })));

    function getDayOfYear(date) {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
            throw new TypeError("A valid date is required.");
        }
        return Math.floor(
            (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
                Date.UTC(date.getFullYear(), 0, 0)) / 86400000
        );
    }

    function selectDailyVerse(date = new Date()) {
        const dayOfYear = getDayOfYear(date);
        return {
            dayOfYear,
            reference: references[dayOfYear % references.length]
        };
    }

    return { references, selectDailyVerse };
});
