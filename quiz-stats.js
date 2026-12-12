(function (root, factory) {
    const api = factory();
    root.MJCQuizStats = api;
    if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis === "undefined" ? this : globalThis, function () {
    function formatDay(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    function resultDay(result) {
        if (typeof result.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(result.dayKey)) {
            const parsedDay = new Date(`${result.dayKey}T12:00:00`);
            if (!Number.isNaN(parsedDay.getTime()) && formatDay(parsedDay) === result.dayKey) {
                return result.dayKey;
            }
        }
        if (!result.createdAt) return null;
        const createdAt = new Date(result.createdAt);
        return Number.isNaN(createdAt.getTime()) ? null : formatDay(createdAt);
    }

    function calculateStreak(results, playerId, today) {
        if (!Array.isArray(results)) throw new TypeError("Quiz results must be an array.");
        if (playerId === undefined || playerId === null) throw new TypeError("A player ID is required.");

        const days = new Set(
            results
                .filter((result) => result && result.playerId === playerId)
                .map(resultDay)
                .filter(Boolean)
        );
        if (!days.size) return 0;

        const cursor = new Date(today || new Date());
        if (Number.isNaN(cursor.getTime())) throw new TypeError("The reference date must be valid.");
        cursor.setHours(0, 0, 0, 0);
        if (!days.has(formatDay(cursor))) cursor.setDate(cursor.getDate() - 1);

        let streak = 0;
        while (days.has(formatDay(cursor))) {
            streak += 1;
            cursor.setDate(cursor.getDate() - 1);
        }
        return streak;
    }

    return { calculateStreak };
});
