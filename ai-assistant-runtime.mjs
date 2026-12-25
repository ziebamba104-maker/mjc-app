export function selectAssistantRuntime(webGpuAvailable) {
    if (webGpuAvailable) {
        return {
            modelId: "onnx-community/Qwen3-0.6B-DQ-ONNX",
            revision: "5be3319ebc6661c3324182fab915a95d6b40c183",
            device: "webgpu",
            dtype: "q4f16",
            name: "WebGPU"
        };
    }

    return {
        modelId: "onnx-community/Qwen3-0.6B-ONNX-OPT",
        revision: "4799e655597b49210adb5c1ebe5b9d3bd04005a0",
        device: "wasm",
        dtype: "q4",
        name: "WebAssembly"
    };
}

export async function loadAssistantPipeline(createPipeline, webGpuAvailable, onFallback) {
    const runtime = selectAssistantRuntime(webGpuAvailable);
    try {
        return await createPipeline(runtime);
    } catch (primaryError) {
        if (runtime.device !== "webgpu") throw primaryError;

        const fallbackRuntime = selectAssistantRuntime(false);
        onFallback?.(runtime, fallbackRuntime, primaryError);
        try {
            return await createPipeline(fallbackRuntime);
        } catch (fallbackError) {
            const primaryMessage = primaryError instanceof Error
                ? primaryError.message
                : String(primaryError);
            const fallbackMessage = fallbackError instanceof Error
                ? fallbackError.message
                : String(fallbackError);
            throw new Error(
                `Échec de WebGPU : ${primaryMessage}. Échec de WebAssembly : ${fallbackMessage}.`
            );
        }
    }
}
