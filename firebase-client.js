(function () {
    const config = window.MJC_CONFIG?.firebase;
    const authStorageKey = "mjc-firebase-auth";
    const leaderStorageKey = "mjc-firebase-leader-auth";
    const leaderGoogleRedirectKey = "mjc-leader-google-redirect-pending";
    const configured = Boolean(config?.apiKey && config?.projectId);
    const leaderEmails = new Set([
        "ziebamba104@gmail.com",
        "mouvementdesjeunesenchristmjc@gmail.com",
        "gekoniasa@gmail.com"
    ]);
    const authUrl = "https://identitytoolkit.googleapis.com/v1";
    const tokenUrl = "https://securetoken.googleapis.com/v1";
    const documentsUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config?.projectId || "")}/databases/(default)/documents`;
    let uid = null;
    let googleAuthClientPromise = null;

    function readStored(key) {
        try {
            return JSON.parse(localStorage.getItem(key));
        } catch {
            return null;
        }
    }

    async function request(url, options = {}) {
        const response = await fetch(url, options);
        const body = await response.json().catch(() => ({}));
        if (!response.ok) {
            const message = body.error?.message || `Firebase a répondu avec le statut ${response.status}.`;
            throw new Error(message);
        }
        return body;
    }

    async function refreshAuth(key) {
        const stored = readStored(key);
        if (!stored?.refreshToken) return null;
        const token = await request(`${tokenUrl}/token?key=${encodeURIComponent(config.apiKey)}`, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                grant_type: "refresh_token",
                refresh_token: stored.refreshToken
            })
        });
        const next = {
            idToken: token.id_token,
            refreshToken: token.refresh_token,
            localId: token.user_id,
            email: stored.email || null,
            providerId: stored.providerId,
            expiresAt: Date.now() + Number(token.expires_in) * 1000
        };
        localStorage.setItem(key, JSON.stringify(next));
        return next;
    }

    async function getAuth(key, forceRefresh = false) {
        const stored = readStored(key);
        if (!forceRefresh && stored?.idToken && stored.expiresAt > Date.now() + 60000) return stored;
        return refreshAuth(key);
    }

    async function loadGoogleAuthClient() {
        if (!googleAuthClientPromise) {
            googleAuthClientPromise = Promise.all([
                import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js"),
                import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js")
            ]).then(([appSdk, authSdk]) => {
                const app = appSdk.getApps().find((item) => item.options.projectId === config.projectId) ||
                    appSdk.initializeApp(config);
                return { auth: authSdk.getAuth(app), authSdk };
            });
        }
        return googleAuthClientPromise;
    }

    async function authenticateAnonymously() {
        let auth = await getAuth(authStorageKey);
        if (!auth) {
            const result = await request(`${authUrl}/accounts:signUp?key=${encodeURIComponent(config.apiKey)}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ returnSecureToken: true })
            });
            auth = {
                idToken: result.idToken,
                refreshToken: result.refreshToken,
                localId: result.localId,
                expiresAt: Date.now() + Number(result.expiresIn) * 1000
            };
            localStorage.setItem(authStorageKey, JSON.stringify(auth));
        }
        uid = auth.localId;
        return auth;
    }

    async function firestore(path, auth, method = "GET", data) {
        const separator = path.includes("?") ? "&" : "?";
        const response = await fetch(
            `${documentsUrl}/${path}${separator}key=${encodeURIComponent(config.apiKey)}`,
            {
                method,
                headers: {
                    Authorization: `Bearer ${auth.idToken}`,
                    ...(data ? { "Content-Type": "application/json" } : {})
                },
                ...(data ? { body: JSON.stringify(data) } : {})
            }
        );
        if (response.status === 404 && method === "GET") return null;
        const body = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(body.error?.message || `Firestore a répondu avec le statut ${response.status}.`);
        }
        return body;
    }

    async function queryCollectionByOwner(collectionId, auth, ownerUid) {
        const response = await fetch(
            `${documentsUrl}:runQuery?key=${encodeURIComponent(config.apiKey)}`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${auth.idToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    structuredQuery: {
                        from: [{ collectionId }],
                        where: {
                            fieldFilter: {
                                field: { fieldPath: "ownerUid" },
                                op: "EQUAL",
                                value: { stringValue: ownerUid }
                            }
                        }
                    }
                })
            }
        );
        const body = await response.json().catch(() => []);
        if (!response.ok) {
            throw new Error(body.error?.message || `Firestore a répondu avec le statut ${response.status}.`);
        }
        return (Array.isArray(body) ? body : [])
            .map((result) => parsePayload(result.document))
            .filter(Boolean);
    }

    function parsePayload(document) {
        const payload = document?.fields?.payload?.stringValue;
        if (!payload) return null;
        try {
            return JSON.parse(payload);
        } catch {
            throw new Error("Un document Firebase contient des données illisibles.");
        }
    }

    function toDocument(payload, ownerUid) {
        return {
            fields: {
                ownerUid: { stringValue: ownerUid },
                payload: { stringValue: JSON.stringify(payload) }
            }
        };
    }

    function toTestimonialDocument(testimonial) {
        return {
            fields: {
                ownerUid: { stringValue: testimonial.ownerUid },
                authorUid: { stringValue: testimonial.authorUid },
                status: { stringValue: testimonial.status },
                content: { stringValue: testimonial.content },
                username: { stringValue: testimonial.username },
                payload: { stringValue: JSON.stringify(testimonial) }
            }
        };
    }

    async function initialize() {
        if (!configured) return false;
        const auth = await authenticateAnonymously();
        return Boolean(auth.idToken);
    }

    async function readCurrentMember() {
        if (!configured || !uid) return null;
        const auth = await getAuth(authStorageKey);
        return parsePayload(await firestore(`members/${encodeURIComponent(uid)}`, auth));
    }

    async function saveMember(member) {
        if (!configured || !uid) return false;
        const auth = await getAuth(authStorageKey);
        const record = { ...member, id: uid };
        await firestore(`members/${encodeURIComponent(uid)}`, auth, "PATCH", toDocument(record, uid));
        const weeklyScore = (record.quizResults || [])
            .filter((result) => result.weekKey === getWeekKey())
            .reduce((total, result) => total + Number(result.score || 0), 0);
        await firestore(`scores/${encodeURIComponent(uid)}`, auth, "PATCH", {
            fields: {
                ownerUid: { stringValue: uid },
                name: { stringValue: record.profile?.name || "Membre" },
                username: { stringValue: record.profile?.username || "" },
                score: { integerValue: String(weeklyScore) },
                updatedAt: { timestampValue: new Date().toISOString() }
            }
        });
        return true;
    }

    function getWeekKey() {
        const monday = new Date();
        monday.setHours(0, 0, 0, 0);
        monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
        return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}`;
    }

    async function listMembers() {
        const auth = await getAuth(leaderStorageKey);
        if (!auth) throw new Error("Reconnectez-vous en tant que Leader.");
        const response = await firestore("members?pageSize=1000", auth);
        return (response?.documents || []).map(parsePayload).filter(Boolean);
    }

    async function deleteMember(memberId) {
        const auth = await getAuth(leaderStorageKey);
        if (!auth) throw new Error("Reconnectez-vous en tant que Leader.");
        await firestore(`members/${encodeURIComponent(memberId)}`, auth, "DELETE");
        await firestore(`scores/${encodeURIComponent(memberId)}`, auth, "DELETE");
    }

    async function listGlobalAlerts() {
        if (!configured || !uid) return [];
        const auth = await getAuth(authStorageKey);
        const response = await firestore("globalAlerts?pageSize=1000", auth);
        return (response?.documents || []).map(parsePayload).filter(Boolean);
    }

    async function saveGlobalAlert(alert) {
        const auth = await getAuth(leaderStorageKey);
        if (!auth) throw new Error("Reconnectez-vous en tant que Leader.");
        await firestore(`globalAlerts/${encodeURIComponent(alert.id)}`, auth, "PATCH", toDocument(alert, auth.localId));
    }

    async function deleteGlobalAlert(alertId) {
        const auth = await getAuth(leaderStorageKey);
        if (!auth) throw new Error("Reconnectez-vous en tant que Leader.");
        await firestore(`globalAlerts/${encodeURIComponent(alertId)}`, auth, "DELETE");
    }

    async function listPublishedTestimonials() {
        if (!configured || !uid) return [];
        const auth = await getAuth(authStorageKey);
        const response = await firestore("testimonials?pageSize=1000", auth);
        return (response?.documents || []).map(parsePayload).filter(Boolean);
    }

    async function listMyTestimonialSubmissions() {
        if (!configured || !uid) return [];
        const auth = await getAuth(authStorageKey);
        return queryCollectionByOwner("testimonialSubmissions", auth, uid);
    }

    async function listTestimonialSubmissions() {
        const auth = await getAuth(leaderStorageKey);
        if (!auth) throw new Error("Reconnectez-vous en tant que Leader.");
        const response = await firestore("testimonialSubmissions?pageSize=1000", auth);
        return (response?.documents || []).map(parsePayload).filter(Boolean);
    }

    async function submitTestimonial(content, username) {
        if (!configured || !uid) throw new Error("La connexion Firebase est indisponible.");
        const auth = await getAuth(authStorageKey);
        const id = globalThis.crypto?.randomUUID?.() ||
            `testimony-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        const testimonial = {
            id,
            ownerUid: uid,
            authorUid: uid,
            username,
            content,
            status: "pending",
            createdAt: new Date().toISOString()
        };
        await firestore(`testimonialSubmissions/${encodeURIComponent(id)}`, auth, "PATCH", toTestimonialDocument(testimonial));
        return testimonial;
    }

    async function moderateTestimonial(testimonialId, action) {
        if (action !== "approve" && action !== "reject") {
            throw new Error("Action de modération invalide.");
        }
        const auth = await getAuth(leaderStorageKey);
        if (!auth) throw new Error("Reconnectez-vous en tant que Leader.");
        const document = await firestore(`testimonialSubmissions/${encodeURIComponent(testimonialId)}`, auth);
        const testimonial = parsePayload(document);
        if (!testimonial || testimonial.status !== "pending") {
            throw new Error("Ce témoignage n’est plus en attente de validation.");
        }
        const reviewed = {
            ...testimonial,
            status: action === "approve" ? "approved" : "rejected",
            reviewedAt: new Date().toISOString()
        };
        if (action === "approve") {
            await firestore(`testimonials/${encodeURIComponent(testimonialId)}`, auth, "PATCH", toTestimonialDocument(reviewed));
        }
        await firestore(
            `testimonialSubmissions/${encodeURIComponent(testimonialId)}`,
            auth,
            "PATCH",
            toTestimonialDocument(reviewed)
        );
        return reviewed;
    }

    async function deleteMyTestimonial(testimonialId) {
        if (!configured || !uid) throw new Error("La connexion Firebase est indisponible.");
        const auth = await getAuth(authStorageKey);
        const document = await firestore(`testimonialSubmissions/${encodeURIComponent(testimonialId)}`, auth);
        const testimonial = parsePayload(document);
        if (!testimonial || testimonial.ownerUid !== uid) {
            throw new Error("Ce témoignage est introuvable.");
        }
        if (testimonial.status === "approved") {
            await firestore(`testimonials/${encodeURIComponent(testimonialId)}`, auth, "DELETE");
        }
        await firestore(`testimonialSubmissions/${encodeURIComponent(testimonialId)}`, auth, "DELETE");
    }

    async function saveLeaderAuth(user, email) {
        const authData = {
            idToken: await user.getIdToken(true),
            refreshToken: user.refreshToken,
            localId: user.uid,
            email,
            providerId: "google.com",
            expiresAt: Date.now() + 55 * 60 * 1000
        };
        localStorage.setItem(leaderStorageKey, JSON.stringify(authData));
    }

    async function beginGooglePopup() {
        if (!configured) return null;
        const { auth, authSdk } = await loadGoogleAuthClient();
        const provider = new authSdk.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        localStorage.removeItem(leaderStorageKey);
        const result = await authSdk.signInWithPopup(auth, provider);
        const email = String(result.user.email || "").trim().toLowerCase();
        if (!leaderEmails.has(email) || !result.user.emailVerified) {
            localStorage.removeItem(leaderStorageKey);
            await authSdk.signOut(auth);
            return { status: "unauthorized" };
        }
        await saveLeaderAuth(result.user, email);
        return { status: "signed-in" };
    }

    async function leaderGoogleLogin() {
        return beginGooglePopup();
    }

    async function completeLeaderGoogleRedirect() {
        if (!configured) return null;
        const { auth, authSdk } = await loadGoogleAuthClient();
        const redirectPending = sessionStorage.getItem(leaderGoogleRedirectKey) === "true";
        let result;
        try {
            result = await authSdk.getRedirectResult(auth);
        } catch (error) {
            sessionStorage.removeItem(leaderGoogleRedirectKey);
            throw error;
        }
        sessionStorage.removeItem(leaderGoogleRedirectKey);
        if (!result) {
            return redirectPending
                ? { status: "error", message: "Google n’a pas confirmé la connexion. Réessaie." }
                : null;
        }

        const email = String(result.user.email || "").trim().toLowerCase();
        if (!leaderEmails.has(email) || !result.user.emailVerified) {
            localStorage.removeItem(leaderStorageKey);
            await authSdk.signOut(auth);
            return { status: "unauthorized" };
        }
        await saveLeaderAuth(result.user, email);
        return { status: "signed-in" };
    }

    async function getLeaderSession() {
        if (!configured) return null;
        const stored = readStored(leaderStorageKey);
        if (stored?.providerId !== "google.com") {
            localStorage.removeItem(leaderStorageKey);
            return null;
        }
        const auth = await getAuth(leaderStorageKey);
        return auth?.idToken && auth.providerId === "google.com"
            ? { role: "leader", username: auth.email }
            : null;
    }

    async function leaderLogout() {
        localStorage.removeItem(leaderStorageKey);
        if (configured) {
            const { auth, authSdk } = await loadGoogleAuthClient();
            await authSdk.signOut(auth);
        }
        return true;
    }

    window.mjcCloud = {
        configured,
        initialize,
        readCurrentMember,
        saveMember,
        listMembers,
        deleteMember,
        listGlobalAlerts,
        saveGlobalAlert,
        deleteGlobalAlert,
        listPublishedTestimonials,
        listMyTestimonialSubmissions,
        listTestimonialSubmissions,
        submitTestimonial,
        moderateTestimonial,
        deleteMyTestimonial,
        getUid: () => uid,
        leaderGoogleLogin,
        completeLeaderGoogleRedirect,
        getLeaderSession,
        leaderLogout
    };

    if (configured) {
        loadGoogleAuthClient().catch((error) => {
            console.error("Impossible de préparer la connexion Google :", error);
        });
    }
})();
