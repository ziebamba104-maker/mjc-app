import { env, pipeline, TextStreamer } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";
import { loadAssistantPipeline, selectAssistantRuntime } from "./ai-assistant-runtime.mjs";

env.useBrowserCache = true;
env.allowRemoteModels = true;
env.allowLocalModels = false;

let generatorPromise = null;
let generating = false;
let activeRequestId = null;

function postStatus(message, type = "status") {
    self.postMessage({ type, requestId: activeRequestId, message });
}

async function getGenerator() {
    if (!generatorPromise) {
        generatorPromise = (async () => {
            let webGpuAvailable = false;
            if (self.navigator.gpu) {
                try {
                    const adapter = await self.navigator.gpu.requestAdapter();
                    webGpuAvailable = Boolean(adapter);
                } catch (error) {
                    const message = error instanceof Error ? error.message : String(error);
                    postStatus(`WebGPU indisponible (${message}); passage au moteur WebAssembly.`);
                }
            }
            const runtime = selectAssistantRuntime(webGpuAvailable);
            postStatus(`Préparation du moteur local ${runtime.name}…`);
            return loadAssistantPipeline((selectedRuntime) => {
                return pipeline("text-generation", selectedRuntime.modelId, {
                    revision: selectedRuntime.revision,
                    dtype: selectedRuntime.dtype,
                    device: selectedRuntime.device,
                    progress_callback: (progress) => {
                        if (progress.status === "progress" && Number.isFinite(progress.progress)) {
                            const progressPercent = progress.progress <= 1
                                ? progress.progress * 100
                                : progress.progress;
                            const percent = Math.max(0, Math.min(100, Math.round(progressPercent)));
                            postStatus(`Téléchargement du modèle local : ${percent} %`, "progress");
                        } else if (progress.status === "initiate") {
                            postStatus("Téléchargement des fichiers du modèle…");
                        }
                    }
                });
            }, webGpuAvailable, (failedRuntime, fallbackRuntime, error) => {
                const message = error instanceof Error ? error.message : String(error);
                postStatus(
                    `${failedRuntime.name} n’a pas pu démarrer (${message}); passage au moteur ${fallbackRuntime.name}.`
                );
            });
        })().catch((error) => {
            generatorPromise = null;
            throw error;
        });
    }
    return generatorPromise;
}

async function generateResponse(request) {
    if (!Number.isSafeInteger(request.requestId) || !Array.isArray(request.messages)) {
        throw new Error("La demande adressée au modèle est invalide.");
    }
    if (generating) {
        self.postMessage({
            type: "error",
            requestId: request.requestId,
            message: "Une réponse est déjà en cours."
        });
        return;
    }

    generating = true;
    activeRequestId = request.requestId;
    try {
        postStatus("Chargement du modèle sur cet appareil…");
        const generator = await getGenerator();
        postStatus("Réflexion en cours sur cet appareil…");
        const streamer = new TextStreamer(generator.tokenizer, {
            skip_prompt: true,
            skip_special_tokens: true,
            callback_function: (text) => self.postMessage({
                type: "token",
                requestId: activeRequestId,
                text
            })
        });
        const result = await generator(request.messages, {
            max_new_tokens: 40,
            do_sample: false,
            repetition_penalty: 1.12,
            streamer
        });
        const generated = result?.[0]?.generated_text;
        const answer = Array.isArray(generated)
            ? generated.at(-1)?.content
            : generated;
        if (typeof answer !== "string" || !answer.trim()) {
            throw new Error("Le modèle n’a pas produit de réponse exploitable.");
        }
        self.postMessage({ type: "answer", requestId: request.requestId, answer });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const deviceLost = /device is lost|mapAsync|failed to download data/i.test(errorMessage);
        if (deviceLost) generatorPromise = null;
        self.postMessage({
            type: "error",
            requestId: request.requestId,
            message: deviceLost
                ? "L’appareil a interrompu le calcul WebGPU. Ferme les autres applications puis réessaie sur un appareil compatible."
                : errorMessage
        });
    } finally {
        generating = false;
        activeRequestId = null;
    }
}

async function preloadModel() {
    try {
        postStatus("Préparation du modèle local…");
        await getGenerator();
        self.postMessage({ type: "ready" });
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        self.postMessage({ type: "preload-error", message: errorMessage });
    }
}

self.addEventListener("message", (event) => {
    if (event.data?.type === "preload") void preloadModel();
    if (event.data?.type === "generate") void generateResponse(event.data);
});
