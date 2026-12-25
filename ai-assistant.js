const assistantSearchStopWords = new Set([
    "avec", "dans", "des", "elle", "elles", "est", "et", "eux", "faire", "il", "ils",
    "je", "la", "le", "les", "leur", "lui", "mais", "me", "mes", "moi", "mon",
    "ne", "nos", "notre", "nous", "on", "ou", "par", "pas", "pour", "que", "qui",
    "quoi", "sa", "se", "ses", "son", "sur", "ta", "te", "tes", "toi", "ton",
    "tout", "tous", "tu", "un", "une", "vos", "votre", "vous", "comment", "pourquoi",
    "bible", "verset", "passage", "dit", "dire", "dis", "sous", "parle", "parler"
]);
const assistantBibleIndexes = new WeakMap();

function normalizeAssistantText(value) {
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
}

function buildAssistantBibleIndex(books, bookNames) {
    if (assistantBibleIndexes.has(books)) return assistantBibleIndexes.get(books);

    const index = [];
    books.forEach((book, bookIndex) => {
        if (!Array.isArray(book?.chapters)) return;
        book.chapters.forEach((chapter, chapterIndex) => {
            if (!Array.isArray(chapter)) return;
            chapter.forEach((text, verseIndex) => {
                index.push({
                    searchableText: ` ${normalizeAssistantText(text)} `,
                    reference: `${bookNames[bookIndex] || book.name || "Bible"} ${chapterIndex + 1}:${verseIndex + 1}`,
                    text,
                    order: index.length
                });
            });
        });
    });

    assistantBibleIndexes.set(books, index);
    return index;
}

function findRelevantBibleVerses(question, books, bookNames, limit = 4) {
    if (!Array.isArray(books) || !Array.isArray(bookNames)) return [];

    const terms = [...new Set(normalizeAssistantText(question).split(" "))]
        .filter((term) => term.length > 2 && !assistantSearchStopWords.has(term))
        .slice(0, 8);
    if (!terms.length) return [];
    const minimumScore = Math.min(2, terms.length);

    return buildAssistantBibleIndex(books, bookNames)
        .map((verse) => ({
            reference: verse.reference,
            text: verse.text,
            score: terms.reduce(
                (score, term) => score + Number(verse.searchableText.includes(` ${term} `)),
                0
            ),
            order: verse.order
        }))
        .filter((verse) => verse.score >= minimumScore)
        .sort((left, right) => right.score - left.score || left.order - right.order)
        .slice(0, Math.max(0, limit))
        .map(({ reference, text }) => ({ reference, text }));
}

function createAssistantStreamFilter() {
    const thinkTag = "<think>";
    let rawText = "";
    let visibleText = "";

    return (chunk) => {
        rawText += String(chunk);
        let safeText = rawText.replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/[ \t]{2,}/g, " ");
        const openThink = safeText.toLowerCase().lastIndexOf(thinkTag);
        if (openThink >= 0) safeText = safeText.slice(0, openThink);

        for (let length = thinkTag.length - 1; length > 0; length--) {
            if (safeText.toLowerCase().endsWith(thinkTag.slice(0, length))) {
                safeText = safeText.slice(0, -length);
                break;
            }
        }

        if (!safeText.startsWith(visibleText)) return "";
        const newText = safeText.slice(visibleText.length);
        visibleText = safeText;
        return newText;
    };
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { createAssistantStreamFilter, findRelevantBibleVerses, normalizeAssistantText };
}

if (typeof document !== "undefined") {
    const assistantForm = document.querySelector("#assistant-form");
    if (assistantForm) initializeBibleAssistant();
}

function initializeBibleAssistant() {
    const form = document.querySelector("#assistant-form");
    const input = document.querySelector("#assistant-question");
    const sendButton = document.querySelector("#assistant-send");
    const resetButton = document.querySelector("#assistant-reset");
    const conversationElement = document.querySelector("#assistant-conversation");
    const welcomeElement = document.querySelector("#assistant-welcome");
    const statusElement = document.querySelector("#assistant-status");
    const optionsButton = document.querySelector("#assistant-options-button");
    const optionsMenu = document.querySelector("#assistant-options-menu");
    let assistantWorker = null;
    let preloadRequested = false;
    let requestNumber = 0;
    let pendingRequest = null;
    let busy = false;
    let modelLoading = false;
    let conversationStarted = false;
    let assistantUserName = "";
    let conversation = [];

    function updateWelcome(name) {
        if (typeof name === "string" && name.trim()) assistantUserName = name.trim();
        welcomeElement.textContent = assistantUserName
            ? `Bonjour ${assistantUserName} ! Que souhaites-tu savoir ?`
            : "Bonjour ! Que souhaites-tu savoir ?";
        welcomeElement.hidden = conversationStarted;
    }

    function setStatus(message, state = "") {
        statusElement.textContent = message;
        if (state) statusElement.dataset.state = state;
        else delete statusElement.dataset.state;
    }

    function appendMessage(role, text, sources = []) {
        const article = document.createElement("article");
        article.className = `assistant-message assistant-message-${role}`;
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        article.append(paragraph);

        if (role === "ai") appendMessageSources(article, sources);
        conversationElement.append(article);
        conversationElement.scrollTop = conversationElement.scrollHeight;
        return article;
    }

    function appendMessageSources(article, sources) {
        if (!sources.length) return;
        const details = document.createElement("details");
        details.className = "assistant-message-sources";
        const summary = document.createElement("summary");
        summary.textContent = `Passages consultés (${sources.length})`;
        const list = document.createElement("ul");
        sources.forEach((source) => {
            const item = document.createElement("li");
            item.textContent = `${source.reference} — ${source.text}`;
            list.append(item);
        });
        details.append(summary, list);
        article.append(details);
        conversationElement.scrollTop = conversationElement.scrollHeight;
    }

    function updateBusyState(isBusy) {
        busy = isBusy;
        input.disabled = isBusy || modelLoading;
        sendButton.disabled = isBusy || modelLoading;
        resetButton.disabled = isBusy;
    }

    function setOptionsMenuOpen(isOpen) {
        optionsMenu.hidden = !isOpen;
        optionsButton.setAttribute("aria-expanded", String(isOpen));
    }

    function handleWorkerMessage(event) {
        const message = event.data || {};
        if (message.type === "status" || message.type === "progress") {
            setStatus(message.message, "loading");
            return;
        }
        if (message.type === "ready") {
            modelLoading = false;
            updateBusyState(busy);
            if (!busy) setStatus("Assistant prêt. Pose ta question.");
            return;
        }
        if (message.type === "preload-error") {
            preloadRequested = false;
            modelLoading = false;
            updateBusyState(busy);
            setStatus(message.message || "Le modèle local n’a pas pu être préparé.", "error");
            return;
        }
        if (!pendingRequest || message.requestId !== pendingRequest.id) return;
        if (message.type === "token" && typeof message.text === "string") {
            pendingRequest.onToken?.(message.text);
            return;
        }

        const request = pendingRequest;
        pendingRequest = null;
        if (message.type === "answer" && typeof message.answer === "string" && message.answer.trim()) {
            request.resolve(message.answer.trim());
        } else {
            request.reject(new Error(message.message || "Le modèle n’a pas pu produire de réponse."));
        }
    }

    function handleWorkerError(event) {
        const error = new Error(event.message || "Le moteur IA n’a pas pu démarrer dans ce navigateur.");
        if (assistantWorker) assistantWorker.terminate();
        assistantWorker = null;
        preloadRequested = false;
        modelLoading = false;
        updateBusyState(busy);
        if (pendingRequest) {
            const request = pendingRequest;
            pendingRequest = null;
            request.reject(error);
        }
    }

    function createWorker() {
        if (assistantWorker) return assistantWorker;
        if (typeof Worker !== "function") {
            throw new Error("Ce navigateur ne prend pas en charge l’exécution locale de l’IA.");
        }

        assistantWorker = new Worker(new URL("./ai-assistant-worker.js", document.baseURI), {
            type: "module",
            name: "mjc-local-assistant"
        });
        assistantWorker.addEventListener("message", handleWorkerMessage);
        assistantWorker.addEventListener("error", handleWorkerError);
        assistantWorker.addEventListener("messageerror", () => {
            handleWorkerError({ message: "La réponse du moteur IA n’a pas pu être lue." });
        });
        return assistantWorker;
    }

    function preloadAssistant() {
        if (preloadRequested) return;
        preloadRequested = true;
        modelLoading = true;
        updateBusyState(busy);
        try {
            createWorker().postMessage({ type: "preload" });
        } catch (error) {
            preloadRequested = false;
            modelLoading = false;
            updateBusyState(busy);
            const message = error instanceof Error ? error.message : String(error);
            setStatus(`Impossible de préparer l’assistant : ${message}`, "error");
        }
    }

    function requestAnswer(messages, onToken) {
        const worker = createWorker();
        const id = ++requestNumber;
        return new Promise((resolve, reject) => {
            pendingRequest = { id, resolve, reject, onToken };
            try {
                worker.postMessage({ type: "generate", requestId: id, messages });
            } catch (error) {
                pendingRequest = null;
                reject(error);
            }
        });
    }

    function createSystemMessage(sources) {
        const sourceText = sources.length
            ? sources.map((source) => `${source.reference} : « ${source.text} »`).join("\n")
            : "Aucun passage pertinent n’a été retrouvé. Ne cite pas de verset.";
        return {
            role: "system",
            content: [
                "Assistant biblique MJC. Réponds directement à la question exacte, sans formule passe-partout, en français simple et bienveillant. Fais 1 ou 2 phrases courtes (30 mots maximum). À un salut, réponds par un salut bref.",
                "Les extraits sont un appui, pas un remplacement de la réponse : ne cite que ceux qui sont vraiment liés. Sans extrait pertinent, réponds sans verset. N’invente aucune citation ou référence; dis si tu n’es pas sûr.",
                "Ne répète pas les consignes. Ne prétends pas être Dieu, prophète, pasteur ou professionnel de santé. Pour un danger ou une question médicale, conseille un professionnel ou les urgences locales.",
                `Extraits bibliques disponibles :\n${sourceText}`
            ].join("\n\n")
        };
    }

    async function submitQuestion(event) {
        event.preventDefault();
        if (busy) return;

        const question = input.value.trim();
        if (!question) {
            input.focus();
            return;
        }

        appendMessage("user", question);
        conversationStarted = true;
        welcomeElement.hidden = true;
        input.value = "";
        updateBusyState(true);
        setStatus("Préparation de l’assistant local…", "loading");

        const streamedArticle = appendMessage("ai", "Réponse en cours…");
        streamedArticle.classList.add("assistant-message-pending");
        const streamedParagraph = streamedArticle.querySelector("p");
        let streamedText = "";
        try {
            await bibleDataReady;
            if (!bibleData.length) {
                throw new Error("La Bible intégrée n’a pas pu être chargée. Vérifie ta connexion et réessaie.");
            }
            const sources = findRelevantBibleVerses(question, bibleData, bibleBookNames, 1);
            const messages = [
                createSystemMessage(sources),
                ...conversation.slice(-2),
                { role: "user", content: `${question}\n/no_think` }
            ];
            const streamFilter = createAssistantStreamFilter();
            const answer = (await requestAnswer(messages, (text) => {
                const visibleText = streamFilter(text);
                if (!visibleText) return;
                streamedText += visibleText;
                streamedArticle.classList.remove("assistant-message-pending");
                streamedParagraph.textContent = streamedText;
                conversationElement.scrollTop = conversationElement.scrollHeight;
            }))
                .replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, "")
                .replace(/[ \t]{2,}/g, " ")
                .trim();
            if (!answer) throw new Error("Le modèle n’a pas produit de réponse exploitable.");

            conversation.push({ role: "user", content: question }, { role: "assistant", content: answer });
            streamedArticle.classList.remove("assistant-message-pending");
            streamedParagraph.textContent = answer;
            appendMessageSources(streamedArticle, sources);
            setStatus("Réponse générée sur cet appareil. Vérifie les références dans la Bible intégrée.");
        } catch (error) {
            streamedArticle.remove();
            input.value = question;
            const message = error instanceof Error ? error.message : String(error);
            setStatus(`Impossible de répondre : ${message}`, "error");
        } finally {
            updateBusyState(false);
        }
    }

    form.addEventListener("submit", submitQuestion);
    updateWelcome("");
    window.addEventListener("mjc-assistant-open", (event) => {
        updateWelcome(event.detail?.name);
        preloadAssistant();
    });
    window.addEventListener("mjc-assistant-profile", (event) => {
        updateWelcome(event.detail?.name);
    });
    window.addEventListener("online", preloadAssistant);
    preloadAssistant();
    resetButton.addEventListener("click", () => {
        conversation = [];
        conversationStarted = false;
        conversationElement.replaceChildren(welcomeElement);
        welcomeElement.hidden = false;
        setStatus("");
        input.value = "";
        input.focus();
    });
    optionsButton.addEventListener("click", () => {
        setOptionsMenuOpen(optionsMenu.hidden);
    });
    optionsMenu.addEventListener("click", (event) => {
        if (event.target.closest("[data-view-link]")) setOptionsMenuOpen(false);
    });
    document.addEventListener("click", (event) => {
        if (!event.target.closest(".assistant-options")) setOptionsMenuOpen(false);
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !optionsMenu.hidden) {
            setOptionsMenuOpen(false);
            optionsButton.focus();
        }
    });
}
