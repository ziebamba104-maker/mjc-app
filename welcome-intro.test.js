const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "welcome-intro.js"), "utf8");

function createIntro(reduceMotion = false) {
    const timers = [];
    const classes = [];
    const attributes = {};
    const intro = {
        hidden: false,
        classList: { add: (name) => classes.push(name) },
        setAttribute: (name, value) => { attributes[name] = value; }
    };
    const window = {
        setTimeout: (callback, delay) => {
            const timer = { callback, delay, cleared: false };
            timers.push(timer);
            return timer;
        },
        clearTimeout: (timer) => { timer.cleared = true; }
    };
    const document = {
        querySelector: (selector) => {
            assert.equal(selector, "#welcome-intro");
            return intro;
        }
    };

    vm.runInNewContext(source, { document, window });
    return { attributes, classes, intro, timers };
}

test("le message de bienvenue se ferme automatiquement après trois secondes", () => {
    const state = createIntro();
    const autoDismissTimer = state.timers[0];

    assert.equal(autoDismissTimer.delay + 350, 3000);
    autoDismissTimer.callback();
    assert.deepEqual(state.classes, ["is-hidden"]);
    assert.equal(state.attributes["aria-hidden"], "true");
    assert.equal(state.intro.hidden, false);
    assert.equal(state.timers[1].delay, 350);

    state.timers[1].callback();
    assert.equal(state.intro.hidden, true);
});

test("l’animation de bienvenue ne se ferme pas plusieurs fois", () => {
    const state = createIntro();

    state.timers[0].callback();
    state.timers[0].callback();
    assert.deepEqual(state.classes, ["is-hidden"]);
    assert.equal(state.timers.length, 2);
});
