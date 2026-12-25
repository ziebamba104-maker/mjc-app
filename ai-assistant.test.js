const test = require("node:test");
const assert = require("node:assert/strict");
const {
    createAssistantStreamFilter,
    findRelevantBibleVerses,
    normalizeAssistantText
} = require("./ai-assistant.js");

test("normalise les accents et la ponctuation pour la recherche biblique", () => {
    assert.equal(normalizeAssistantText("L’espérance, même dans l’épreuve !"), "l esperance meme dans l epreuve");
});

test("retrouve les passages pertinents avec leurs références françaises", () => {
    const books = [{
        name: "John",
        chapters: [[
            "Dieu est amour.",
            "Que la paix soit avec vous.",
            "L’espérance ne déçoit pas."
        ]]
    }];
    const names = ["Jean"];

    assert.deepEqual(
        findRelevantBibleVerses("parle-moi de l'espérance", books, names),
        [{ reference: "Jean 1:3", text: "L’espérance ne déçoit pas." }]
    );
});

test("ignore les mots de liaison et renvoie aucun passage sans mot-clé biblique", () => {
    const books = [{ name: "John", chapters: [["La paix soit avec vous."]] }];

    assert.deepEqual(findRelevantBibleVerses("que dit la Bible", books, ["Jean"]), []);
});

test("ne laisse pas les mots de la question remplacer le thème recherché", () => {
    const books = [{
        name: "John",
        chapters: [[
            "Mais il dit: Les cieux sont beaux.",
            "La paix de Dieu gardera vos cœurs."
        ]]
    }];

    assert.deepEqual(
        findRelevantBibleVerses("Que dit la Bible sur la paix ?", books, ["Jean"]),
        [{ reference: "Jean 1:2", text: "La paix de Dieu gardera vos cœurs." }]
    );
});

test("écarte les versets qui ne correspondent qu'à un mot général de la question", () => {
    const books = [{
        name: "John",
        chapters: [[
            "Dieu est amour.",
            "Dieu a vaincu le mal."
        ]]
    }];

    assert.deepEqual(
        findRelevantBibleVerses("Pourquoi Dieu permet-il le mal ?", books, ["Jean"]),
        [{ reference: "Jean 1:2", text: "Dieu a vaincu le mal." }]
    );
});

test("affiche progressivement le texte sans exposer les balises de réflexion", () => {
    const filter = createAssistantStreamFilter();
    const output = [
        filter("Réponse<thi"),
        filter("nk>raisonnement"),
        filter("</think> utile.")
    ].join("");

    assert.equal(output, "Réponse utile.");
});

test("choisit un modèle WebAssembly compatible quand WebGPU est absent", async () => {
    const { loadAssistantPipeline, selectAssistantRuntime } = await import("./ai-assistant-runtime.mjs");
    const runtime = selectAssistantRuntime(false);
    const webGpuRuntime = selectAssistantRuntime(true);

    assert.equal(runtime.device, "wasm");
    assert.equal(runtime.dtype, "q4");
    assert.equal(runtime.modelId, "onnx-community/Qwen3-0.6B-ONNX-OPT");
    assert.equal(webGpuRuntime.device, "webgpu");
    assert.equal(webGpuRuntime.dtype, "q4f16");

    const attempts = [];
    const fallbackMessages = [];
    const result = await loadAssistantPipeline(async (selectedRuntime) => {
        attempts.push(selectedRuntime.device);
        if (selectedRuntime.device === "webgpu") throw new Error("GPU non pris en charge");
        return "moteur prêt";
    }, true, (failedRuntime, fallbackRuntime, error) => {
        fallbackMessages.push(`${failedRuntime.name} vers ${fallbackRuntime.name}: ${error.message}`);
    });

    assert.deepEqual(attempts, ["webgpu", "wasm"]);
    assert.equal(result, "moteur prêt");
    assert.deepEqual(fallbackMessages, ["WebGPU vers WebAssembly: GPU non pris en charge"]);
});

test("affiche les erreurs des deux moteurs si le secours échoue", async () => {
    const { loadAssistantPipeline } = await import("./ai-assistant-runtime.mjs");
    await assert.rejects(
        loadAssistantPipeline(async (runtime) => {
            throw new Error(`${runtime.name} indisponible`);
        }, true),
        /Échec de WebGPU : WebGPU indisponible\. Échec de WebAssembly : WebAssembly indisponible\./
    );
});
