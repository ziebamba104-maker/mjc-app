const test = require("node:test");
const assert = require("node:assert/strict");
const { verifyLeaderCredentials } = require("./leader-auth");

test("accepte le compte Leader avec la casse normalisée", () => {
    assert.equal(verifyLeaderCredentials("mjc", "LEADER"), true);
    assert.equal(verifyLeaderCredentials(" MJC ", "LEADER"), true);
});

test("refuse un nom d’utilisateur ou mot de passe incorrect", () => {
    assert.equal(verifyLeaderCredentials("autre", "LEADER"), false);
    assert.equal(verifyLeaderCredentials("MJC", "incorrect"), false);
});
