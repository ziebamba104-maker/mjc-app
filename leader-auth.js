const crypto = require("node:crypto");

const LEADER_USERNAME = "MJC";
const LEADER_PASSWORD_SALT = "mjc-leader-local-v1";
const LEADER_PASSWORD_HASH = "4e9e4b2f0ab470b3d571099b297f49b1dcd87b6735165df171b15fb4840e88075411199e0aa045b28a4482ed64989f1b0d3b6421e3b6680c158ba64111d20a74";

function normalizeUsername(username) {
    return String(username || "").trim().toLocaleUpperCase();
}

function hashPassword(password, salt) {
    return crypto.scryptSync(String(password), String(salt), 64).toString("hex");
}

function verifyLeaderCredentials(username, password) {
    if (normalizeUsername(username) !== LEADER_USERNAME) return false;
    const candidate = Buffer.from(hashPassword(password, LEADER_PASSWORD_SALT), "hex");
    const expected = Buffer.from(LEADER_PASSWORD_HASH, "hex");
    return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

module.exports = {
    LEADER_USERNAME,
    verifyLeaderCredentials
};
