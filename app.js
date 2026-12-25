const STORAGE_KEYS = {
    favorites: "mjc-favorites",
    prayers: "mjc-prayers",
    alarms: "mjc-alarms",
    quizPlayers: "mjc-quiz-players",
    quizResults: "mjc-quiz-results",
    activePlayer: "mjc-active-player",
    members: "mjc-members",
    globalAlerts: "mjc-global-alerts",
    accentColor: "mjc-accent-color",
    prayerNotificationsEnabled: "mjc-prayer-notifications-enabled",
    firedPrayerNotifications: "mjc-fired-prayer-notifications",
    notificationBadgeCount: "mjc-notification-badge-count"
};
const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/LVWiGtC6jXFJNIGUs4fxtk";
const ACCENT_COLORS = ["green", "blue", "violet", "amber", "rose"];
const ACCENT_COLOR_NAMES = {
    green: "Vert forêt",
    blue: "Bleu océan",
    violet: "Violet",
    amber: "Ambre",
    rose: "Rose"
};

if (!window.mjcDesktop) {
    const MOBILE_PROFILE_KEY = "mjc-mobile-profile";
    window.mjcDesktop = {
        copyText: async (text) => navigator.clipboard.writeText(String(text)),
        getProfileAccount: async () => {
            try {
                return JSON.parse(localStorage.getItem(MOBILE_PROFILE_KEY));
            } catch {
                return null;
            }
        },
        saveProfileAccount: async (account) => {
            localStorage.setItem(MOBILE_PROFILE_KEY, JSON.stringify(account));
            return true;
        },
        updateProfileAccount: async (account) => {
            localStorage.setItem(MOBILE_PROFILE_KEY, JSON.stringify(account));
            return true;
        },
        deleteProfileAccount: async () => {
            localStorage.removeItem(MOBILE_PROFILE_KEY);
            return true;
        },
        syncAlarms: () => {},
        syncWeeklyReport: () => {},
        openWhatsAppGroup: async () => {
            window.location.assign(WHATSAPP_GROUP_URL);
            return true;
        }
    };
}

function createIconAvatar(iconName) {
    const icons = {
        cross: '<path d="M28 8h8v16h16v8H36v24h-8V32H12v-8h16Z"/>',
        dove: '<path d="M10 32c13-1 19-8 23-18 2 10 7 14 16 16-7 1-11 5-13 11-5-5-11-8-26-9Z"/><circle cx="34" cy="27" r="2"/>',
        book: '<path d="M8 12h20a8 8 0 0 1 8 8v34a8 8 0 0 0-8-8H8Zm48 0H36a8 8 0 0 0-8 8v34a8 8 0 0 1 8-8h20Z"/>',
        heart: '<path d="M32 56 10 34C-1 23 7 8 20 8c6 0 10 3 12 8 2-5 6-8 12-8 13 0 21 15 10 26Z"/>',
        sun: '<circle cx="32" cy="32" r="12"/><path d="M32 4v10M32 50v10M4 32h10M50 32h10M12 12l7 7M45 45l7 7M52 12l-7 7M19 45l-7 7"/>',
        leaf: '<path d="M56 8C18 10 10 34 10 34c-4 13 7 24 20 20 22-7 26-46 26-46ZM16 52c8-14 18-23 34-34"/>'
    };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#16815b"/><g fill="none" stroke="#f7dfaa" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${icons[iconName] || icons.cross}</g></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function withUpdatedAvatar(account, avatar) {
    return { ...account, avatar, avatarUpdatedAt: Date.now() };
}

const dailyVerses = [
    { text: "Je puis tout par celui qui me fortifie.", reference: "Philippiens 4:13", topic: "Force" },
    { text: "L'Éternel est mon berger : je ne manquerai de rien.", reference: "Psaumes 23:1", topic: "Foi" },
    { text: "Car je connais les projets que j'ai formés sur vous, projets de paix et non de malheur.", reference: "Jérémie 29:11", topic: "Espoir" },
    { text: "La paix de Dieu, qui surpasse toute intelligence, gardera vos cœurs et vos pensées.", reference: "Philippiens 4:7", topic: "Paix" },
    { text: "Que tout ce que vous faites se fasse avec amour.", reference: "1 Corinthiens 16:14", topic: "Foi" },
    { text: "Le Seigneur est ma lumière et mon salut : de qui aurais-je crainte ?", reference: "Psaumes 27:1", topic: "Force" },
    { text: "Espère en l'Éternel ! Fortifie-toi et que ton cœur s'affermisse !", reference: "Psaumes 27:14", topic: "Espoir" },
    { text: "Ne vous inquiétez de rien, mais en toutes choses faites connaître vos besoins à Dieu.", reference: "Philippiens 4:6", topic: "Paix" },
    { text: "Soyez forts et courageux, ne vous effrayez point : l'Éternel ton Dieu est avec toi.", reference: "Josué 1:9", topic: "Force" }
];

const bibleBookNames = [
    "Genèse", "Exode", "Lévitique", "Nombres", "Deutéronome", "Josué", "Juges", "Ruth",
    "1 Samuel", "2 Samuel", "1 Rois", "2 Rois", "1 Chroniques", "2 Chroniques", "Esdras",
    "Néhémie", "Esther", "Job", "Psaumes", "Proverbes", "Ecclésiaste", "Cantique des Cantiques",
    "Ésaïe", "Jérémie", "Lamentations", "Ézéchiel", "Daniel", "Osée", "Joël", "Amos",
    "Abdias", "Jonas", "Michée", "Nahum", "Habacuc", "Sophonie", "Aggée", "Zacharie", "Malachie",
    "Matthieu", "Marc", "Luc", "Jean", "Actes", "Romains", "1 Corinthiens", "2 Corinthiens",
    "Galates", "Éphésiens", "Philippiens", "Colossiens", "1 Thessaloniciens", "2 Thessaloniciens",
    "1 Timothée", "2 Timothée", "Tite", "Philémon", "Hébreux", "Jacques", "1 Pierre",
    "2 Pierre", "1 Jean", "2 Jean", "3 Jean", "Jude", "Apocalypse"
];

let bibleData = [];
let resolveBibleDataReady;
const bibleDataReady = new Promise((resolve) => { resolveBibleDataReady = resolve; });
let bibleDataPromise = null;
let currentBibleBook = 0;
let currentBibleChapter = 0;
let visibleBibleRecords = [];

const dayNames = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const shortDayNames = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
const quizQuestions = [
    { difficulty: "Facile", question: "Qui a construit l’arche sur l’ordre de Dieu ?", options: ["Moïse", "Noé", "David", "Élie"], answer: 1, verse: "Genèse 6:14" },
    { difficulty: "Facile", question: "Dans quelle ville Jésus est-il né ?", options: ["Nazareth", "Jérusalem", "Bethléem", "Capernaüm"], answer: 2, verse: "Luc 2:4-7" },
    { difficulty: "Facile", question: "Quel disciple a marché sur l’eau avec Jésus ?", options: ["Jean", "Pierre", "Jacques", "Thomas"], answer: 1, verse: "Matthieu 14:29" },
    { difficulty: "Facile", question: "Quel roi a vaincu Goliath ?", options: ["Salomon", "Saül", "David", "Josias"], answer: 2, verse: "1 Samuel 17:50" },
    { difficulty: "Facile", question: "Quel livre commence par « Au commencement » ?", options: ["Exode", "Genèse", "Psaumes", "Jean"], answer: 1, verse: "Genèse 1:1" },
    { difficulty: "Moyen", question: "Combien de livres contient l’Ancien Testament dans la Bible chrétienne ?", options: ["39", "27", "66", "12"], answer: 0, verse: "Organisation canonique de l’Ancien Testament" },
    { difficulty: "Moyen", question: "Qui a interprété les rêves de Pharaon ?", options: ["Daniel", "Joseph", "Moïse", "Samuel"], answer: 1, verse: "Genèse 41:15-16" },
    { difficulty: "Moyen", question: "Quel prophète a été avalé par un grand poisson ?", options: ["Jonas", "Ésaïe", "Ézéchiel", "Amos"], answer: 0, verse: "Jonas 1:17" },
    { difficulty: "Moyen", question: "À quel mont Dieu a-t-il donné la Loi à Moïse ?", options: ["Sinai", "Olivet", "Horeb", "Carmel"], answer: 0, verse: "Exode 19:20" },
    { difficulty: "Moyen", question: "Qui était le père de Jean-Baptiste ?", options: ["Joseph", "Zacharie", "Élisée", "Nathanaël"], answer: 1, verse: "Luc 1:13" },
    { difficulty: "Difficile", question: "Quel roi a demandé à Dieu la sagesse avant toute autre chose ?", options: ["David", "Josaphat", "Salomon", "Ézéchias"], answer: 2, verse: "1 Rois 3:5-12" },
    { difficulty: "Difficile", question: "Quelle ville est appelée « la ville de David » ?", options: ["Bethléem", "Jérusalem", "Samarie", "Nazareth"], answer: 1, verse: "Luc 2:4" },
    { difficulty: "Difficile", question: "Quel livre rapporte la vision des quatre êtres vivants ?", options: ["Daniel", "Ézéchiel", "Zacharie", "Apocalypse"], answer: 1, verse: "Ézéchiel 1:5" },
    { difficulty: "Difficile", question: "Qui a écrit la lettre aux Romains ?", options: ["Pierre", "Paul", "Jacques", "Luc"], answer: 1, verse: "Romains 1:1" },
    { difficulty: "Difficile", question: "Quel apôtre était collecteur d’impôts avant de suivre Jésus ?", options: ["Matthieu", "Philippe", "Barthélemy", "Simon"], answer: 0, verse: "Matthieu 9:9" },
    { difficulty: "Expert", question: "Dans quel chapitre Job dit-il : « Je sais que mon Rédempteur est vivant » ?", options: ["Job 19", "Job 23", "Job 42", "Job 14"], answer: 0, verse: "Job 19:25" },
    { difficulty: "Expert", question: "Quel prophète a reçu la vision des vallées d’ossements secs ?", options: ["Ézéchiel", "Daniel", "Osée", "Zacharie"], answer: 0, verse: "Ézéchiel 37:1-10" },
    { difficulty: "Expert", question: "Quel roi de Juda a supprimé les hauts lieux et rétabli la Pâque ?", options: ["Josias", "Ézéchias", "Jotham", "Joas"], answer: 0, verse: "2 Rois 23:4-23" },
    { difficulty: "Expert", question: "Quel mot grec est traduit par « amour fidèle » dans l’Ancien Testament ?", options: ["Agapè", "Hésed", "Philia", "Eirène"], answer: 1, verse: "Psaumes 136" },
    { difficulty: "Expert", question: "Dans quel livre trouve-t-on la phrase « Dieu est amour » ?", options: ["Jean 3", "1 Jean 4", "Romains 8", "1 Corinthiens 13"], answer: 1, verse: "1 Jean 4:8" }
];
let toastTimer;
let quizTimer;
let quizState = null;
let currentAccount = null;
let profileEditing = false;
let profileOriginalAccount = null;
let avatarSourceImage = null;
let appInitialized = false;
let appInitialization = Promise.resolve();
let leaderSession = null;
let sharedMembers = [];
let sharedGlobalAlerts = [];
let cloudSyncWarningShown = false;
let prayerNotificationTimer = null;
let notificationAudioContext = null;

async function ensureProfileAccount() {
    let remoteMember = null;
    if (window.mjcCloud?.configured) {
        try {
            remoteMember = await window.mjcCloud.readCurrentMember();
        } catch (error) {
            console.error("Impossible de charger le profil Firebase :", error);
            showToast("Synchronisation indisponible : profil local conservé.");
        }
    }
    const localAccount = await window.mjcDesktop.getProfileAccount();
    const remoteProfile = remoteMember?.profile;
    let account = remoteProfile || localAccount;
    if (remoteProfile && localAccount) {
        const remoteAvatarUpdatedAt = Number(remoteProfile.avatarUpdatedAt || 0);
        const localAvatarUpdatedAt = Number(localAccount.avatarUpdatedAt || 0);
        const localAvatarIsNewer = localAvatarUpdatedAt > remoteAvatarUpdatedAt ||
            (!localAvatarUpdatedAt && !remoteAvatarUpdatedAt && localAccount.avatar && !remoteProfile.avatar);
        if (localAvatarIsNewer) {
            account = {
                ...remoteProfile,
                avatar: localAccount.avatar,
                avatarUpdatedAt: localAvatarUpdatedAt || Date.now()
            };
        }
    }
    if (!account) {
        account = {
            id: crypto.randomUUID ? crypto.randomUUID() : `profile-${Date.now()}`,
            name: "Utilisateur",
            username: "utilisateur",
            email: "",
            createdAt: new Date().toISOString(),
            settings: {
                theme: "light",
                privacy: "private",
                notifyPrayers: true,
                notifyQuiz: true,
                notifyWeekly: true
            }
        };
    }
    const previousId = account.id;
    const cloudUid = window.mjcCloud?.getUid();
    if (cloudUid && account.id !== cloudUid) {
        account = { ...account, id: cloudUid };
        const results = getQuizResults().map((result) =>
            result.playerId === previousId ? { ...result, playerId: cloudUid } : result
        );
        writeStorage(STORAGE_KEYS.quizResults, results);
        writeStorage(STORAGE_KEYS.quizPlayers, getQuizPlayers().map((player) =>
            player.id === previousId ? { ...player, id: cloudUid } : player
        ));
    }
    await window.mjcDesktop.saveProfileAccount(account);
    currentAccount = account;
    syncCurrentMember();
    window.dispatchEvent(new CustomEvent("mjc-assistant-profile", {
        detail: { name: currentAccount.name }
    }));
}

function saveGlobalAlerts(alerts) {
    const existing = getGlobalAlerts();
    writeStorage(STORAGE_KEYS.globalAlerts, alerts);
    sharedGlobalAlerts = alerts.filter((alert) => alert.global);
    window.mjcDesktop?.syncAlarms(getVisibleAlarms());
    renderAlarms();
    if (!window.mjcCloud?.configured) return Promise.resolve();
    const nextIds = new Set(sharedGlobalAlerts.map((alert) => alert.id));
    const removed = existing.filter((alert) => alert.global && !nextIds.has(alert.id));
    return Promise.all([
        ...sharedGlobalAlerts.map((alert) => window.mjcCloud.saveGlobalAlert(alert)),
        ...removed.map((alert) => window.mjcCloud.deleteGlobalAlert(alert.id))
    ]).catch((error) => {
        console.error("Impossible de synchroniser les alertes globales :", error);
        throw error;
    });
}

function getMembers() {
    return readStorage(STORAGE_KEYS.members, []);
}

function saveMembers(members) {
    writeStorage(STORAGE_KEYS.members, members);
}

function getMemberQuizResults(memberId) {
    return getQuizResults().filter((result) =>
        result.playerId === memberId || result.memberId === memberId
    );
}

function syncCurrentMember() {
    if (!currentAccount) return;
    const activePlayerId = getActivePlayerId();
    const members = getMembers();
    const member = {
        id: currentAccount.id,
        profile: currentAccount,
        prayers: getPrayers(),
        alarms: getAlarms(),
        favorites: getFavorites(),
        quizResults: getMemberQuizResults(currentAccount.id).concat(
            getMemberQuizResults(activePlayerId).filter((result) =>
                !getMemberQuizResults(currentAccount.id).some((item) => item.id === result.id)
            )
        ),
        updatedAt: new Date().toISOString()
    };
    const nextMembers = members.filter((item) => item.id !== member.id);
    saveMembers([...nextMembers, member]);
    if (window.mjcCloud?.configured) {
        window.mjcCloud.saveMember(member).then(() => {
            sharedMembers = [...sharedMembers.filter((item) => item.id !== window.mjcCloud.getUid()), {
                ...member,
                id: window.mjcCloud.getUid()
            }];
        }).catch((error) => {
            console.error("Impossible de synchroniser le membre :", error);
            if (!cloudSyncWarningShown) {
                cloudSyncWarningShown = true;
                showToast("Les données restent sur ce téléphone : synchronisation impossible.");
            }
        });
    }
}

function getDashboardMembers() {
    const storedMembers = getMembers();
    const players = getQuizPlayers();
    const combined = [...storedMembers, ...sharedMembers];
    const memberIds = new Set();
    const uniqueMembers = combined.filter((member) => {
        if (memberIds.has(member.id)) return false;
        memberIds.add(member.id);
        return true;
    });

    players.forEach((player) => {
        if (uniqueMembers.some((member) => member.id === player.id)) return;
        uniqueMembers.push({
            id: player.id,
            profile: {
                id: player.id,
                name: player.name,
                username: player.name.toLocaleLowerCase().replace(/[^a-z0-9._-]/g, ""),
                createdAt: player.createdAt
            },
            prayers: [],
            alarms: [],
            favorites: [],
            quizResults: getMemberQuizResults(player.id),
            updatedAt: player.createdAt
        });
    });

    return uniqueMembers;
}

function getMemberWeekScore(member) {
    const weekKey = getWeekKey();
    return (member.quizResults || [])
        .filter((result) => result.weekKey === weekKey)
        .reduce((total, result) => total + result.score, 0);
}

function renderAdminDashboard() {
    const members = getDashboardMembers();
    const allPrayers = members.flatMap((member) => member.prayers || []);
    const allAlarms = members.flatMap((member) => member.alarms || []);
    const allResults = members.flatMap((member) => member.quizResults || []);
    const weekKey = getWeekKey();
    const weekResults = allResults.filter((result) => result.weekKey === weekKey);
    const weekScore = weekResults.reduce((total, result) => total + result.score, 0);

    document.querySelector("#admin-member-count").textContent = members.length;
    document.querySelector("#admin-prayer-count").textContent = allPrayers.length;
    document.querySelector("#admin-alarm-count").textContent = allAlarms.length;
    document.querySelector("#admin-score-count").textContent = weekScore;
    document.querySelector("#admin-week-label").textContent =
        new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" }).format(getWeekStart());

    const recent = [...members].sort((a, b) =>
        new Date(b.updatedAt || b.profile.createdAt) - new Date(a.updatedAt || a.profile.createdAt)
    ).slice(0, 5);
    document.querySelector("#admin-recent-members").innerHTML = recent.length
        ? recent.map((member) => adminMemberRow(member, "Voir")).join("")
        : '<p class="empty">Aucun membre enregistré.</p>';

    const ranking = [...members].sort((a, b) => getMemberWeekScore(b) - getMemberWeekScore(a));
    document.querySelector("#admin-top-results").innerHTML = ranking.slice(0, 5).map((member, index) =>
        adminRankingRow(member, index)
    ).join("") || '<p class="empty">Aucun résultat cette semaine.</p>';

    renderAdminMembers();
    renderAdminRanking(ranking);
    renderAdminActivity(members);
}

function adminMemberRow(member, actionLabel) {
    const profile = member.profile || {};
    return `
        <article class="admin-member-row">
            <span>${escapeHtml(initialsFromName(profile.name))}</span>
            <div><strong>${escapeHtml(profile.name || "Membre")}</strong><small>${escapeHtml(profile.email || profile.username || "Sans e-mail")}</small></div>
            <button type="button" data-admin-member="${escapeHtml(member.id)}">${actionLabel}</button>
        </article>
    `;
}

function adminRankingRow(member, index) {
    return `
        <article class="admin-ranking-row">
            <span>${index + 1}</span>
            <div><strong>${escapeHtml(member.profile?.name || "Membre")}</strong><small>${(member.quizResults || []).length} session(s)</small></div>
            <strong>${getMemberWeekScore(member)} pts</strong>
        </article>
    `;
}

function renderAdminMembers(query = "") {
    const normalized = query.toLocaleLowerCase();
    const members = getDashboardMembers().filter((member) => {
        const profile = member.profile || {};
        return `${profile.name} ${profile.username} ${profile.email} ${profile.city} ${profile.country}`
            .toLocaleLowerCase().includes(normalized);
    });
    document.querySelector("#admin-member-list").innerHTML = members.length
        ? members.map((member) => `
            <article class="admin-member-row">
                <span>${escapeHtml(initialsFromName(member.profile?.name))}</span>
                <div><strong>${escapeHtml(member.profile?.name || "Membre")}</strong><small>${escapeHtml(member.profile?.email || member.profile?.username || "Sans e-mail")}</small></div>
                <div class="admin-row-actions">
                    <button type="button" data-admin-member="${escapeHtml(member.id)}">Détails</button>
                    <button class="danger-text" type="button" data-delete-member="${escapeHtml(member.id)}">Supprimer</button>
                </div>
            </article>
        `).join("")
        : '<p class="empty">Aucun membre trouvé.</p>';
}

async function deleteMember(memberId) {
    leaderSession = await getActiveLeaderSession();
    if (leaderSession?.role !== "leader") {
        showToast("Reconnectez-vous en tant que Leader.");
        return;
    }
    if (memberId === currentAccount?.id) {
        showToast("Vous ne pouvez pas supprimer le profil actuel depuis ce tableau.");
        return;
    }

    if (window.mjcCloud?.configured) {
        try {
            await window.mjcCloud.deleteMember(memberId);
            sharedMembers = sharedMembers.filter((member) => member.id !== memberId);
        } catch (error) {
            console.error("Impossible de supprimer le membre Firebase :", error);
            showToast("Suppression impossible : " + error.message);
            return;
        }
    }
    saveMembers(getMembers().filter((member) => member.id !== memberId));
    writeStorage(STORAGE_KEYS.quizPlayers, getQuizPlayers().filter((player) => player.id !== memberId));
    writeStorage(STORAGE_KEYS.quizResults, getQuizResults().filter((result) =>
        result.playerId !== memberId && result.memberId !== memberId
    ));
    renderAdminDashboard();
    showToast("Membre supprimé.");
}

async function createGlobalAlert(event) {
    event.preventDefault();
    leaderSession = await getActiveLeaderSession();
    if (leaderSession?.role !== "leader") {
        showToast("Reconnectez-vous en tant que Leader.");
        return;
    }
    const form = event.currentTarget;
    const data = new FormData(form);
    const days = data.getAll("days").map(Number);
    const status = document.querySelector("#global-alert-status");
    if (!days.length) {
        status.textContent = "Choisis au moins un jour.";
        return;
    }

    const alert = {
        id: crypto.randomUUID ? crypto.randomUUID() : `global-${Date.now()}`,
        title: data.get("title").trim(),
        time: data.get("time"),
        days,
        enabled: true,
        global: true,
        createdAt: new Date().toISOString()
    };
    saveGlobalAlerts([alert, ...getGlobalAlerts()])
        .then(() => {
            status.textContent = "Alerte globale publiée pour tous les membres.";
            renderAdminDashboard();
            showToast("Alerte globale publiée.");
        })
        .catch((error) => {
            status.textContent = "Impossible de publier l’alerte : " + error.message;
        });
    form.reset();
    document.querySelector("#global-alert-time").value = "07:00";
}

function renderAdminRanking(ranking) {
    document.querySelector("#admin-ranking").innerHTML = ranking.length
        ? ranking.map((member, index) => adminRankingRow(member, index)).join("")
        : '<p class="empty">Aucun résultat disponible.</p>';
}

function renderAdminActivity(members) {
    const prayers = members.flatMap((member) =>
        (member.prayers || []).map((prayer) => ({ ...prayer, member: member.profile?.name || "Membre" }))
    ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const alarms = members.flatMap((member) =>
        (member.alarms || []).map((alarm) => ({ ...alarm, member: member.profile?.name || "Membre" }))
    );

    document.querySelector("#admin-prayer-list").innerHTML = prayers.length
        ? prayers.slice(0, 12).map((prayer) => `
            <article class="admin-list-row">
                <span>♡</span>
                <div><strong>${escapeHtml(prayer.title)}</strong><small>${escapeHtml(prayer.member)} · ${escapeHtml(formatDate(prayer.createdAt))}</small></div>
                <span>${escapeHtml(prayer.message.slice(0, 45))}${prayer.message.length > 45 ? "…" : ""}</span>
            </article>
        `).join("")
        : '<p class="empty">Aucune prière enregistrée.</p>';
    document.querySelector("#admin-alarm-list").innerHTML = alarms.length
        ? alarms.slice(0, 12).map((alarm) => `
            <article class="admin-list-row">
                <span>◷</span>
                <div><strong>${escapeHtml(alarm.title)}</strong><small>${escapeHtml(alarm.member)} · ${escapeHtml(alarmDaysText(alarm.days))}</small></div>
                <strong>${escapeHtml(alarm.time)}</strong>
            </article>
        `).join("")
        : '<p class="empty">Aucune alerte configurée.</p>';
    renderGlobalAlerts();
}

function renderGlobalAlerts() {
    const alerts = getGlobalAlerts();
    document.querySelector("#global-alert-list").innerHTML = alerts.length
        ? alerts.map((alert) => `
            <article class="global-alert-row">
                <div>
                    <strong>${escapeHtml(alert.title)}</strong>
                    <small>${escapeHtml(alert.time)} · ${escapeHtml(alarmDaysText(alert.days))}</small>
                    ${renderWhatsAppGroupLink()}
                </div>
                <button type="button" data-delete-global-alert="${escapeHtml(alert.id)}">Supprimer</button>
            </article>
        `).join("")
        : '<p class="empty">Aucune alerte globale.</p>';
}

async function restoreLeaderSession() {
    try {
        leaderSession = await getActiveLeaderSession();
    } catch (error) {
        console.error("Impossible de restaurer la session Leader :", error);
        return;
    }
    if (leaderSession?.role === "leader") {
        if (window.mjcCloud?.configured) {
            try {
                sharedMembers = await window.mjcCloud.listMembers();
                sharedGlobalAlerts = await window.mjcCloud.listGlobalAlerts();
                renderAlarms();
            } catch (error) {
                console.error("Impossible de charger les données Leader :", error);
                showToast("Données Leader inaccessibles : " + error.message);
            }
        }
        showView("admin");
        renderAdminDashboard();
    }
}

async function getActiveLeaderSession() {
    return await window.mjcCloud?.getLeaderSession() || null;
}

async function openLeaderAccess() {
    closeNavigationMoreMenu();
    const dialog = document.querySelector("#leader-login-dialog");
    const status = document.querySelector("#leader-login-status");
    status.textContent = "";

    try {
        await appInitialization;
        leaderSession = await getActiveLeaderSession();
        if (leaderSession?.role === "leader") {
            await completeLeaderLogin(status);
            if (dialog.hidden) return;
        }
    } catch (error) {
        status.textContent = getLeaderGoogleErrorMessage(error);
    }

    dialog.hidden = false;
    document.querySelector("#leader-google-login-button").focus();
}

function getLeaderGoogleErrorMessage(error) {
    if (error.code === "auth/popup-closed-by-user") {
        return "Connexion Google annulée.";
    }
    if (error.code === "auth/redirect-cancelled-by-user") {
        return "Connexion Google annulée.";
    }
    if (error.code === "auth/popup-blocked") {
        return "Le navigateur a bloqué la fenêtre Google. Autorise les fenêtres pop-up puis réessaie.";
    }
    if (error.code === "auth/unauthorized-domain") {
        return "Ce domaine n’est pas autorisé dans les paramètres Firebase.";
    }
    if (error.code === "auth/operation-not-allowed") {
        return "La connexion Google n’est pas activée dans Firebase.";
    }
    if (error.code === "auth/network-request-failed") {
        return "Connexion réseau impossible. Vérifie Internet puis réessaie.";
    }
    return error.message || "La connexion Google a échoué. Réessaie.";
}

async function handleLeaderGoogleLogin(event) {
    const status = document.querySelector("#leader-login-status");
    const button = event.currentTarget;
    status.textContent = "";
    if (!window.mjcCloud?.configured) {
        status.textContent = "La connexion Google est indisponible : Firebase n’est pas configuré.";
        return;
    }
    button.disabled = true;
    status.textContent = "Connexion Google en cours…";
    try {
        const result = await window.mjcCloud.leaderGoogleLogin();
        if (result?.status === "signed-in") {
            await completeLeaderLogin(status);
        } else if (result?.status === "unauthorized") {
            status.textContent = "Ce compte Google n’est pas autorisé pour l’accès Leader.";
        } else {
            status.textContent = "La connexion Google n’a pas pu démarrer. Réessaie.";
        }
    } catch (error) {
        status.textContent = getLeaderGoogleErrorMessage(error);
    } finally {
        button.disabled = false;
    }
}

async function completeLeaderLogin(status) {
    leaderSession = await getActiveLeaderSession();
    if (leaderSession?.role !== "leader") {
        status.textContent = "Google n’a pas confirmé une session Leader. Réessaie.";
        return false;
    }
    if (window.mjcCloud?.configured) {
        try {
            sharedMembers = await window.mjcCloud.listMembers();
            sharedGlobalAlerts = await window.mjcCloud.listGlobalAlerts();
        } catch (error) {
            status.textContent = "Connexion réussie, mais chargement des données impossible : " + error.message;
            return false;
        }
    }
    document.querySelector("#leader-login-dialog").hidden = true;
    showView("admin");
    renderAdminDashboard();
    showToast("Espace Leader ouvert.");
    return true;
}

async function logoutLeader() {
    try {
        await window.mjcCloud?.leaderLogout();
    } catch (error) {
        showToast("Déconnexion Google impossible : " + error.message);
        return;
    }
    leaderSession = null;
    showView("accueil");
    showToast("Espace Leader fermé.");
}

function exportAdminData() {
    const data = {
        exportedAt: new Date().toISOString(),
        members: getDashboardMembers(),
        weeklyRanking: getDashboardMembers()
            .sort((a, b) => getMemberWeekScore(b) - getMemberWeekScore(a))
            .map((member) => ({
                name: member.profile?.name,
                username: member.profile?.username,
                score: getMemberWeekScore(member)
            }))
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `mjc-donnees-${getDayKey()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    showToast("Données exportées.");
}

function showAdminMember(memberId) {
    const member = getDashboardMembers().find((item) => item.id === memberId);
    if (!member) return;
    const profile = member.profile || {};
    const detail = document.querySelector("#admin-member-detail");
    if (!detail) return;
    setAdminTab("members");
    const prayers = member.prayers || [];
    const alarms = member.alarms || [];
    const results = [...(member.quizResults || [])].sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );
    detail.innerHTML = `
        <strong>${escapeHtml(profile.name || "Membre")} · @${escapeHtml(profile.username || "utilisateur")}</strong>
        <p><b>E-mail :</b> ${escapeHtml(profile.email || "Non renseigné")}</p>
        <p><b>Téléphone :</b> ${escapeHtml(profile.phone || "Non renseigné")}</p>
        <p><b>Date de naissance :</b> ${escapeHtml(profile.birthDate || "Non renseignée")} · <b>Genre :</b> ${escapeHtml(profile.gender || "Non renseigné")}</p>
        <p><b>Ville / pays :</b> ${escapeHtml(profile.city || "Non renseignée")}, ${escapeHtml(profile.country || "Non renseigné")}</p>
        <p><b>Langue :</b> ${escapeHtml(profile.language || "Non renseignée")} · <b>Inscription :</b> ${escapeHtml(formatDate(profile.createdAt))}</p>
        <p><b>Biographie :</b> ${escapeHtml(profile.bio || "Aucune biographie.")}</p>
        <p><b>Activité :</b> ${prayers.length} prières · ${alarms.length} alertes personnelles · ${(member.favorites || []).length} favoris · ${getMemberWeekScore(member)} points cette semaine</p>
        <h4>Prières enregistrées</h4>
        ${prayers.length ? prayers.map((prayer) => `<p>${escapeHtml(prayer.title)} — ${escapeHtml(prayer.message)} <small>(${escapeHtml(formatDate(prayer.createdAt))})</small></p>`).join("") : "<p>Aucune prière.</p>"}
        <h4>Alertes personnelles</h4>
        ${alarms.length ? alarms.map((alarm) => `<p>${escapeHtml(alarm.title)} · ${escapeHtml(alarm.time)} · ${escapeHtml(alarmDaysText(alarm.days || []))}</p>`).join("") : "<p>Aucune alerte personnelle.</p>"}
        <h4>Résultats du quiz</h4>
        ${results.length ? results.map((result) => `<p>${escapeHtml(result.dayKey || "")} · ${escapeHtml(result.score)} pts · ${escapeHtml(result.correct)}/5 réponses justes</p>`).join("") : "<p>Aucun résultat.</p>"}
    `;
    detail.hidden = false;
    detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function setAdminTab(tabName) {
    document.querySelectorAll("[data-admin-tab]").forEach((tab) => {
        tab.classList.toggle("active", tab.dataset.adminTab === tabName);
    });
    document.querySelectorAll("[data-admin-panel]").forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.adminPanel === tabName);
    });
    if (tabName === "testimonials") void loadPendingTestimonials();
}

function readStorage(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function renderAccentColorOptions(color) {
    const selected = ACCENT_COLORS.includes(color) ? color : "green";
    document.documentElement.dataset.accent = selected;
    document.querySelectorAll("#accent-color-options input[name='accentColor']").forEach((input) => {
        input.checked = input.value === selected;
        input.closest(".accent-choice").classList.toggle("is-selected", input.checked);
    });
    return selected;
}

function applyAccentColor() {
    return renderAccentColorOptions(readStorage(STORAGE_KEYS.accentColor, "green"));
}

function saveAccentColor(event) {
    const color = event.target.value;
    const status = document.querySelector("#accent-color-status");
    if (!ACCENT_COLORS.includes(color)) {
        status.textContent = "Cette couleur n’est pas disponible.";
        applyAccentColor();
        return;
    }

    try {
        writeStorage(STORAGE_KEYS.accentColor, color);
        renderAccentColorOptions(color);
        status.textContent = `${ACCENT_COLOR_NAMES[color]} enregistrée sur ce téléphone.`;
    } catch (error) {
        renderAccentColorOptions(readStorage(STORAGE_KEYS.accentColor, "green"));
        status.textContent = `Impossible d’enregistrer la couleur : ${error.message}`;
    }
}

    function getProfileDefaults(account) {
        return {
            name: account.name || "",
            username: account.username || account.name?.toLocaleLowerCase().replace(/[^a-z0-9._-]/g, "") || "",
            bio: account.bio || "",
            email: account.email || "",
            phone: account.phone || "",
            birthDate: account.birthDate || "",
            gender: account.gender || "",
            country: account.country || "",
            city: account.city || "",
            language: account.language || "fr",
            createdAt: account.createdAt || "",
            theme: account.settings?.theme || "light",
            privacy: account.settings?.privacy || "private",
            notifyPrayers: account.settings?.notifyPrayers ?? true,
            notifyQuiz: account.settings?.notifyQuiz ?? true,
            notifyWeekly: account.settings?.notifyWeekly ?? true,
            avatar: account.avatar || ""
        };
    }

    function initialsFromName(name) {
        return String(name || "Utilisateur")
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toLocaleUpperCase())
            .join("");
    }

    function setProfileAvatar(avatar, name) {
        const initials = initialsFromName(name);
        const avatarElements = [
            document.querySelector("#profile-avatar"),
            document.querySelector("#profile-shortcut-avatar")
        ];
        avatarElements.forEach((element) => {
            element.hidden = !avatar;
            if (avatar) element.src = avatar;
        });
        document.querySelector("#profile-avatar-placeholder").hidden = Boolean(avatar);
        document.querySelector("#profile-avatar-placeholder").textContent = initials;
        document.querySelector("#profile-shortcut-initials").hidden = Boolean(avatar);
        document.querySelector("#profile-shortcut-initials").textContent = initials;
    }

    function renderProfile() {
        if (!currentAccount) return;
        const profile = getProfileDefaults(currentAccount);
        const form = document.querySelector("#profile-form");
        Object.entries(profile).forEach(([key, value]) => {
            const field = form.elements[key];
            if (!field || key === "avatar" || key === "emailVerified") return;
            if (field.type === "checkbox") field.checked = Boolean(value);
            else field.value = value;
        });
        form.elements.createdAt.value = formatDate(profile.createdAt);
        document.querySelector("#bio-count").textContent = profile.bio.length;
        document.querySelector("#profile-heading").textContent = profile.name;
        document.querySelector("#profile-username-label").textContent = `@${profile.username}`;
        document.querySelector("#profile-created-label").textContent =
            `Inscrit le ${formatDate(profile.createdAt)}`;
        setProfileAvatar(profile.avatar, profile.name);
    }

    function setProfileEditing(editing) {
        profileEditing = editing;
        const form = document.querySelector("#profile-form");
        form.querySelectorAll("input, textarea, select").forEach((field) => {
            field.disabled = !editing || field.name === "createdAt";
        });
        document.querySelector("#profile-edit-button").hidden = editing;
        document.querySelector("#profile-actions").hidden = !editing;
        if (editing) {
            profileOriginalAccount = structuredClone(currentAccount);
            form.elements.name.focus();
        }
    }

    function validateProfileForm(form) {
        const name = form.elements.name.value.trim();
        const username = form.elements.username.value.trim();
        const email = form.elements.email.value.trim();
        if (name.length < 2 || name.length > 60) throw new Error("Le nom doit contenir entre 2 et 60 caractères.");
        if (!/^[A-Za-z0-9._-]{3,30}$/.test(username)) {
            throw new Error("Le nom d’utilisateur doit contenir 3 à 30 lettres, chiffres, points, tirets ou underscores.");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Adresse e-mail invalide.");
        if (form.elements.bio.value.length > 240) throw new Error("La biographie ne peut pas dépasser 240 caractères.");
        if (form.elements.phone.value && !/^[+0-9 ().-]{6,25}$/.test(form.elements.phone.value)) {
            throw new Error("Numéro de téléphone invalide.");
        }
    }

    async function saveProfile(event) {
        event.preventDefault();
        const status = document.querySelector("#profile-status");
        const form = event.currentTarget;
        try {
            validateProfileForm(form);
            const updatedAccount = {
                ...currentAccount,
                name: form.elements.name.value,
                username: form.elements.username.value,
                bio: form.elements.bio.value,
                email: form.elements.email.value.trim().toLocaleLowerCase(),
                phone: form.elements.phone.value,
                birthDate: form.elements.birthDate.value,
                gender: form.elements.gender.value,
                country: form.elements.country.value,
                city: form.elements.city.value,
                language: form.elements.language.value,
                settings: {
                    theme: form.elements.theme.value,
                    privacy: form.elements.privacy.value,
                    notifyPrayers: form.elements.notifyPrayers.checked,
                    notifyQuiz: form.elements.notifyQuiz.checked,
                    notifyWeekly: form.elements.notifyWeekly.checked
                }
            };
            status.textContent = "Enregistrement...";
            await window.mjcDesktop.updateProfileAccount(updatedAccount);
            currentAccount = updatedAccount;
            syncCurrentMember();
            applyAccountPreferences();
            renderProfile();
            renderQuizPlayers();
            setProfileEditing(false);
            status.textContent = "Profil enregistré.";
            showToast("Profil enregistré.");
        } catch (error) {
            status.textContent = error.message;
        }
    }

    function applyAccountPreferences() {
        const preferences = currentAccount?.settings || {};
        document.documentElement.dataset.theme = preferences.theme || "light";
        document.documentElement.lang = currentAccount?.language || "fr";
        renderPrayerNotificationStatus();
    }

    function drawAvatarPreview() {
        if (!avatarSourceImage) return;
        const canvas = document.querySelector("#avatar-canvas");
        const context = canvas.getContext("2d");
        const zoom = Number(document.querySelector("#avatar-zoom").value);
        const scale = Math.max(canvas.width / avatarSourceImage.width, canvas.height / avatarSourceImage.height) * zoom;
        const width = avatarSourceImage.width * scale;
        const height = avatarSourceImage.height * scale;
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(avatarSourceImage, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    }

    function loadAvatarFile(file) {
        if (!file) return;
        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
            showToast("Format d’image non pris en charge.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showToast("La photo doit faire moins de 5 Mo.");
            return;
        }
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => {
            avatarSourceImage = image;
            document.querySelector("#avatar-editor").hidden = false;
            document.querySelector("#avatar-zoom").value = "1";
            drawAvatarPreview();
            URL.revokeObjectURL(url);
        };
        image.onerror = () => {
            URL.revokeObjectURL(url);
            showToast("Impossible de lire cette image.");
        };
        image.src = url;
    }

    async function saveAvatar() {
        await appInitialization;
        if (!currentAccount) return;
        const canvas = document.querySelector("#avatar-canvas");
        const avatar = canvas.toDataURL("image/jpeg", 0.88);
        const updatedAccount = withUpdatedAvatar(currentAccount, avatar);
        await window.mjcDesktop.updateProfileAccount(updatedAccount);
        currentAccount = updatedAccount;
        document.querySelector("#avatar-editor").hidden = true;
        renderProfile();
        showToast("Photo de profil enregistrée.");
    }

    async function removeAvatar() {
        await appInitialization;
        if (!currentAccount) return;
        const updatedAccount = withUpdatedAvatar(currentAccount, "");
        await window.mjcDesktop.updateProfileAccount(updatedAccount);
        currentAccount = updatedAccount;
        document.querySelector("#avatar-editor").hidden = true;
        renderProfile();
        showToast("Photo de profil supprimée.");
    }

function writeStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getFavorites() {
    return readStorage(STORAGE_KEYS.favorites, []);
}

function getPrayers() {
    return readStorage(STORAGE_KEYS.prayers, []);
}

function getAlarms() {
    return readStorage(STORAGE_KEYS.alarms, []);
}

function getGlobalAlerts() {
    const localAlerts = readStorage(STORAGE_KEYS.globalAlerts, []);
    const ids = new Set(localAlerts.map((alert) => alert.id));
    return [...localAlerts, ...sharedGlobalAlerts.filter((alert) => !ids.has(alert.id))];
}

function getVisibleAlarms() {
    return [...getGlobalAlerts(), ...getAlarms()];
}

function saveAlarms(alarms) {
    writeStorage(STORAGE_KEYS.alarms, alarms);
    window.mjcDesktop?.syncAlarms(alarms);
    renderAlarms();
    syncCurrentMember();
}

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = String(value ?? "");
    return element.innerHTML;
}

function renderWhatsAppGroupLink() {
    return `<a class="global-group-link" href="${escapeHtml(WHATSAPP_GROUP_URL)}" target="_blank" rel="noopener noreferrer">Rejoindre le groupe WhatsApp</a>`;
}

function showToast(message) {
    clearTimeout(toastTimer);
    const toast = document.querySelector("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
}

function verseKey(verse) {
    return `${verse.reference}-${verse.text}`;
}

function isFavorite(verse) {
    return getFavorites().includes(verseKey(verse));
}

function toggleFavorite(verse) {
    const favorites = getFavorites();
    const key = verseKey(verse);
    const nextFavorites = favorites.includes(key)
        ? favorites.filter((item) => item !== key)
        : [...favorites, key];

    writeStorage(STORAGE_KEYS.favorites, nextFavorites);
    renderBibleCurrentView();
    renderFavorites();
    updateDailyFavorite();
    syncCurrentMember();
    showToast(nextFavorites.includes(key) ? "Verset ajouté aux favoris." : "Verset retiré des favoris.");
}

function verseCard(verse) {
    const favorite = isFavorite(verse);
    return `
        <article class="verse-card">
            <p>« ${escapeHtml(verse.text)} »</p>
            <footer>
                <span>${escapeHtml(verse.reference)}</span>
                <button type="button" data-favorite="${escapeHtml(verseKey(verse))}" aria-pressed="${favorite}">
                    ${favorite ? "★ Favori" : "☆ Ajouter"}
                </button>
            </footer>
        </article>
    `;
}

function bibleVerseKey(bookName, chapter, verseNumber, text) {
    return `${bookName} ${chapter}:${verseNumber}-${text}`;
}

function bibleVerseRecord(bookIndex, chapterIndex, verseIndex, text) {
    return {
        bookIndex,
        chapterIndex,
        verseIndex,
        bookName: bibleBookNames[bookIndex],
        chapter: chapterIndex + 1,
        verse: verseIndex + 1,
        text,
        reference: `${bibleBookNames[bookIndex]} ${chapterIndex + 1}:${verseIndex + 1}`
    };
}

function renderBibleVerses(records) {
    visibleBibleRecords = records;
    const list = document.querySelector("#verse-list");
    list.innerHTML = records.map((record) => {
        const key = bibleVerseKey(record.bookName, record.chapter, record.verse, record.text);
        const favorite = getFavorites().includes(key);
        return `
            <article class="bible-verse">
                <span class="bible-verse-number">${record.verse}</span>
                <p>${escapeHtml(record.text)}</p>
                <div class="bible-verse-actions">
                    <span>${escapeHtml(record.reference)}</span>
                    <button type="button" data-bible-copy="${escapeHtml(key)}" aria-label="Copier ${escapeHtml(record.reference)}">Copier</button>
                    <button type="button" data-bible-favorite="${escapeHtml(key)}" aria-pressed="${favorite}">
                        ${favorite ? "★ Favori" : "☆ Ajouter"}
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

function renderBibleChapter() {
    if (!bibleData.length) return;
    const chapter = bibleData[currentBibleBook].chapters[currentBibleChapter];
    const records = chapter.map((text, index) =>
        bibleVerseRecord(currentBibleBook, currentBibleChapter, index, text)
    );
    document.querySelector("#bible-status").textContent =
        `${bibleBookNames[currentBibleBook]} ${currentBibleChapter + 1} · ${records.length} versets`;
    renderBibleVerses(records);
}

function renderBibleCurrentView() {
    const query = document.querySelector("#bible-search")?.value.trim();
    if (query) {
        searchBible(query);
    } else {
        renderBibleChapter();
    }
}

function searchBible(query) {
    if (!bibleData.length) return;
    const normalized = query.toLocaleLowerCase();
    const matches = [];

    for (let bookIndex = 0; bookIndex < bibleData.length && matches.length < 300; bookIndex += 1) {
        bibleData[bookIndex].chapters.forEach((chapter, chapterIndex) => {
            chapter.forEach((text, verseIndex) => {
                if (matches.length < 300 && text.toLocaleLowerCase().includes(normalized)) {
                    matches.push(bibleVerseRecord(bookIndex, chapterIndex, verseIndex, text));
                }
            });
        });
    }

    document.querySelector("#bible-status").textContent =
        `${matches.length}${matches.length === 300 ? "+" : ""} résultat${matches.length > 1 ? "s" : ""} pour « ${query} »`;
    renderBibleVerses(matches);
}

function populateBibleControls() {
    const bookSelect = document.querySelector("#bible-book");
    const chapterSelect = document.querySelector("#bible-chapter");
    bookSelect.innerHTML = bibleBookNames.map((name, index) =>
        `<option value="${index}">${escapeHtml(name)}</option>`
    ).join("");
    chapterSelect.innerHTML = bibleData[0].chapters.map((_, index) =>
        `<option value="${index}">Chapitre ${index + 1}</option>`
    ).join("");
}

function loadBibleData() {
    if (!bibleDataPromise) {
        bibleDataPromise = fetch("bible-fr.json")
            .then((response) => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.json();
            })
            .then((books) => {
                if (!Array.isArray(books) || books.length !== bibleBookNames.length) {
                    throw new Error("La Bible chargée ne contient pas les 66 livres.");
                }
                bibleData = books;
                return books;
            })
            .catch((error) => {
                console.error("Impossible de charger la Bible :", error);
                document.querySelector("#bible-status").textContent =
                    "La Bible n’a pas pu être chargée. Relancez l’application.";
                return [];
            })
            .finally(() => resolveBibleDataReady());
    }
    return bibleDataPromise;
}

async function loadBible() {
    const books = await loadBibleData();
    if (!books.length) return;
    populateBibleControls();
    renderBibleChapter();
    renderFavorites();
    renderDailyVerse();
}

function renderFavorites() {
    const favoriteKeys = getFavorites();
    const favorites = dailyVerses.filter((verse) => favoriteKeys.includes(verseKey(verse)));
    if (bibleData.length) {
        bibleData.forEach((book, bookIndex) => {
            book.chapters.forEach((chapter, chapterIndex) => {
                chapter.forEach((text, verseIndex) => {
                    const record = bibleVerseRecord(bookIndex, chapterIndex, verseIndex, text);
                    const key = bibleVerseKey(record.bookName, record.chapter, record.verse, record.text);
                    if (favoriteKeys.includes(key)) favorites.push(record);
                });
            });
        });
    }
    document.querySelector("#favorite-count").textContent =
        `${favorites.length} favori${favorites.length > 1 ? "s" : ""}`;
    document.querySelector("#home-favorite-count").textContent = favorites.length;
    document.querySelector("#favorite-list").innerHTML = favorites.length
        ? favorites.map((favorite) => favorite.bookName ? `
            <article class="bible-verse favorite-bible-verse">
                <span class="bible-verse-number">${favorite.verse}</span>
                <p>${escapeHtml(favorite.text)}</p>
                <div class="bible-verse-actions">
                    <span>${escapeHtml(favorite.reference)}</span>
                    <button type="button" data-bible-copy="${escapeHtml(bibleVerseKey(favorite.bookName, favorite.chapter, favorite.verse, favorite.text))}">Copier</button>
                    <button type="button" data-bible-favorite="${escapeHtml(bibleVerseKey(favorite.bookName, favorite.chapter, favorite.verse, favorite.text))}">Retirer</button>
                </div>
            </article>
        ` : verseCard(favorite)).join("")
        : '<p class="empty">Tes versets favoris apparaîtront ici.</p>';
}

function getDailyVerse() {
    const selection = window.MJCDailyVerse.selectDailyVerse();
    if (bibleData.length) {
        const { book, chapter, verse } = selection.reference;
        const bookIndex = bibleBookNames.indexOf(book);
        const chapterIndex = chapter - 1;
        const verseIndex = verse - 1;
        const text = bibleData[bookIndex]?.chapters?.[chapterIndex]?.[verseIndex];
        if (typeof text === "string" && text.trim()) {
            return bibleVerseRecord(bookIndex, chapterIndex, verseIndex, text);
        }
    }

    return dailyVerses[selection.dayOfYear % dailyVerses.length];
}

function updateDailyFavorite() {
    const button = document.querySelector("#favorite-daily");
    const favorite = isFavorite(getDailyVerse());
    button.textContent = favorite ? "★ Dans tes favoris" : "♡ Ajouter aux favoris";
    button.setAttribute("aria-pressed", String(favorite));
}

function renderDailyVerse() {
    const verse = getDailyVerse();
    document.querySelector("#daily-verse").textContent = `« ${verse.text} »`;
    document.querySelector("#daily-reference").textContent = verse.reference;
    updateDailyFavorite();
}

function formatDate(value) {
    return new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date(value));
}

function renderPrayers() {
    const prayers = getPrayers();
    document.querySelector("#prayer-count").textContent =
        `${prayers.length} prière${prayers.length > 1 ? "s" : ""}`;
    document.querySelector("#home-prayer-count").textContent = prayers.length;
    document.querySelector("#prayer-list").innerHTML = prayers.length
        ? prayers.map((prayer) => `
            <article class="prayer-card">
                <div>
                    <h3>${escapeHtml(prayer.title)}</h3>
                    <p>${escapeHtml(prayer.message)}</p>
                </div>
                <footer>
                    <span>${escapeHtml(formatDate(prayer.createdAt))}</span>
                    <button type="button" data-delete-prayer="${escapeHtml(prayer.id)}">Supprimer</button>
                </footer>
            </article>
        `).join("")
        : '<p class="empty">Aucune prière enregistrée pour le moment.</p>';
}

function alarmOccurrence(alarm, from = new Date()) {
    const [hours, minutes] = alarm.time.split(":").map(Number);
    const candidates = [];

    for (let offset = 0; offset <= 7; offset += 1) {
        const date = new Date(from);
        date.setDate(from.getDate() + offset);
        date.setHours(hours, minutes, 0, 0);
        if (alarm.days.includes(date.getDay()) && date.getTime() >= from.getTime()) {
            candidates.push(date);
        }
    }

    return candidates.sort((a, b) => a - b)[0] || null;
}

function alarmDaysText(days) {
    if (days.length === 7) return "Tous les jours";
    if (days.length === 5 && [1, 2, 3, 4, 5].every((day) => days.includes(day))) return "Du lundi au vendredi";
    return days.map((day) => shortDayNames[day]).join(", ");
}

function renderAlarms() {
    const alarms = getVisibleAlarms();
    const active = alarms.filter((alarm) => alarm.enabled);
    document.querySelector("#alarm-count").textContent =
        `${alarms.length} alerte${alarms.length > 1 ? "s" : ""}`;
    document.querySelector("#alarm-nav-count").textContent = active.length;
    document.querySelector("#active-alarm-count").textContent = active.length;

    const next = active
        .map((alarm) => ({ alarm, date: alarmOccurrence(alarm) }))
        .filter((item) => item.date)
        .sort((a, b) => a.date - b.date)[0];

    document.querySelector("#next-alarm").innerHTML = next
        ? `
            <div class="next-alarm">
                <div class="alarm-time">${escapeHtml(next.alarm.time)}</div>
                <div><strong>${escapeHtml(next.alarm.title)}</strong><span>${escapeHtml(dayNames[next.date.getDay()])} · ${escapeHtml(alarmDaysText(next.alarm.days))}</span></div>
            </div>
        `
        : '<p class="empty">Aucune alerte programmée.</p>';

    document.querySelector("#alarm-list").innerHTML = alarms.length
        ? alarms.map((alarm) => `
            <article class="alarm-card ${alarm.enabled ? "" : "disabled"} ${alarm.global ? "global-alarm" : ""}">
                <div class="alarm-time">${escapeHtml(alarm.time)}</div>
                <div class="alarm-info">
                    <strong>${escapeHtml(alarm.title)}</strong>
                    <span>${alarm.global ? "Alerte globale · " : ""}${escapeHtml(alarmDaysText(alarm.days))}</span>
                    ${alarm.global ? renderWhatsAppGroupLink() : ""}
                </div>
                ${alarm.global ? '<b class="global-badge">Tous</b>' : `
                    <label class="switch" aria-label="Activer ou désactiver ${escapeHtml(alarm.title)}">
                        <input type="checkbox" data-toggle-alarm="${escapeHtml(alarm.id)}" ${alarm.enabled ? "checked" : ""}>
                        <span></span>
                    </label>
                    <button class="delete-button" type="button" data-delete-alarm="${escapeHtml(alarm.id)}" aria-label="Supprimer l’alerte">×</button>
                `}
            </article>
        `).join("")
        : '<p class="empty">Crée ta première alerte de prière.</p>';

    renderWeekCalendar(alarms);
}

function renderWeekCalendar(alarms) {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    monday.setHours(0, 0, 0, 0);

    document.querySelector("#week-label").textContent =
        new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(today);

    document.querySelector("#week-calendar").innerHTML = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + index);
        const dayAlarms = alarms.filter((alarm) => alarm.enabled && alarm.days.includes(date.getDay()));
        return `
            <article class="${date.toDateString() === today.toDateString() ? "today" : ""}">
                <span>${shortDayNames[date.getDay()]}</span>
                <strong>${date.getDate()}</strong>
                ${dayAlarms.map((alarm) => `<small>${escapeHtml(alarm.time)} ${escapeHtml(alarm.title)}</small>`).join("") || "<small class=\"free\">Libre</small>"}
            </article>
        `;
    }).join("");
}

function getQuizPlayers() {
    const players = readStorage(STORAGE_KEYS.quizPlayers, []);
    if (currentAccount) {
        const profilePlayer = {
            id: currentAccount.id,
            name: currentAccount.name,
            createdAt: currentAccount.createdAt
        };
        const nextPlayers = players.filter((player) => player.id !== currentAccount.id);
        return [profilePlayer, ...nextPlayers];
    }
    if (players.length) return players;
    const defaultPlayer = { id: "player-moi", name: "Moi", createdAt: new Date().toISOString() };
    writeStorage(STORAGE_KEYS.quizPlayers, [defaultPlayer]);
    return [defaultPlayer];
}

function getQuizResults() {
    return readStorage(STORAGE_KEYS.quizResults, []);
}

function getActivePlayerId() {
    return currentAccount?.id || "player-moi";
}

function getDayKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getWeekStart(date = new Date()) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    return start;
}

function getWeekKey(date = new Date()) {
    return getDayKey(getWeekStart(date));
}

function getDailyQuizQuestions() {
    const today = new Date();
    const dayNumber = Math.floor(
        (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) - Date.UTC(today.getFullYear(), 0, 0)) / 86400000
    );
    const levels = [
        { difficulty: "Facile", count: 3 },
        { difficulty: "Moyen", count: 3 },
        { difficulty: "Difficile", count: 2 },
        { difficulty: "Expert", count: 2 }
    ];

    return levels.flatMap(({ difficulty, count }) => {
        const pool = quizQuestions.filter((question) => question.difficulty === difficulty);
        const offset = dayNumber % pool.length;
        return Array.from({ length: count }, (_, index) => pool[(offset + index) % pool.length]);
    });
}

function getQuizQuestionDuration(question) {
    return {
        Facile: 20,
        Moyen: 25,
        Difficile: 30,
        Expert: 35
    }[question.difficulty];
}

function getPlayerResult(playerId, dayKey = getDayKey()) {
    return getQuizResults().find((result) => result.playerId === playerId && result.dayKey === dayKey);
}

function getPlayerWeekScore(playerId) {
    const weekKey = getWeekKey();
    return getQuizResults()
        .filter((result) => result.playerId === playerId && result.weekKey === weekKey)
        .reduce((total, result) => total + result.score, 0);
}

function getPlayerStreak(playerId) {
    return window.MJCQuizStats.calculateStreak(getQuizResults(), playerId);
}

function renderQuizPlayers() {
    const profile = currentAccount || { name: "Utilisateur", username: "utilisateur" };
    const avatar = document.querySelector("#quiz-profile-avatar");
    const initials = document.querySelector("#quiz-profile-initials");
    avatar.hidden = !profile.avatar;
    if (profile.avatar) avatar.src = profile.avatar;
    initials.hidden = Boolean(profile.avatar);
    initials.textContent = initialsFromName(profile.name);
    document.querySelector("#quiz-profile-name").textContent = profile.name;
    document.querySelector("#quiz-profile-username").textContent = `@${profile.username || "utilisateur"}`;
    updateQuizPlayerSummary();
}

function updateQuizPlayerSummary() {
    const playerId = getActivePlayerId();
    document.querySelector("#quiz-total-score").textContent = getPlayerWeekScore(playerId);
    document.querySelector("#quiz-streak").textContent = getPlayerStreak(playerId);
    document.querySelector("#quiz-nav-score").textContent = getPlayerWeekScore(playerId);
    renderQuizState();
    syncCurrentMember();
}

function renderQuizState() {
    const playerId = getActivePlayerId();
    const result = getPlayerResult(playerId);
    const start = document.querySelector("#quiz-start");
    const game = document.querySelector("#quiz-game");
    const resultView = document.querySelector("#quiz-result");

    if (quizState) return;
    game.hidden = true;
    resultView.hidden = !result;
    start.hidden = Boolean(result);

    if (result) {
        const feedback = window.MJCQuizFeedback.getFeedback(result, currentAccount || { name: "Utilisateur", id: playerId });
        document.querySelector("#quiz-result-title").textContent =
            result.correct >= 8 ? "Excellent travail !" : result.correct >= 5 ? "Bien joué !" : "Continue à apprendre !";
        document.querySelector("#quiz-result-score").textContent = `${result.score} points`;
        document.querySelector("#quiz-result-character").textContent =
            `Ton personnage biblique : ${feedback.character.name} (${feedback.character.reference})`;
        document.querySelector("#quiz-result-message").textContent = feedback.joke;
    }
}

function startQuiz() {
    const playerId = getActivePlayerId();
    const savedResult = getPlayerResult(playerId);
    if (savedResult) {
        renderQuizState();
        return;
    }

    quizState = {
        questions: getDailyQuizQuestions(),
        index: 0,
        correct: 0,
        score: 0,
        answers: [],
        remaining: 0
    };
    document.querySelector("#quiz-start").hidden = true;
    document.querySelector("#quiz-result").hidden = true;
    document.querySelector("#quiz-game").hidden = false;
    renderQuizQuestion();
}

function renderQuizQuestion() {
    clearInterval(quizTimer);
    const question = quizState.questions[quizState.index];
    const duration = getQuizQuestionDuration(question);
    quizState.remaining = duration;

    document.querySelector("#quiz-progress").textContent =
        `Question ${quizState.index + 1} / ${quizState.questions.length}`;
    document.querySelector("#quiz-difficulty").textContent = question.difficulty;
    document.querySelector("#quiz-difficulty").dataset.level = question.difficulty.toLowerCase();
    document.querySelector("#quiz-question").textContent = question.question;
    document.querySelector("#quiz-feedback").textContent = "";
    document.querySelector("#quiz-options").innerHTML = question.options.map((option, index) => `
        <button type="button" data-answer="${index}">
            <span>${String.fromCharCode(65 + index)}</span>
            ${escapeHtml(option)}
        </button>
    `).join("");
    updateQuizTimer();
    quizTimer = setInterval(() => {
        quizState.remaining -= 1;
        updateQuizTimer();
        if (quizState.remaining <= 0) answerQuiz(null);
    }, 1000);
}

function updateQuizTimer() {
    const duration = getQuizQuestionDuration(quizState.questions[quizState.index]);
    document.querySelector("#quiz-timer").textContent = `${quizState.remaining} s`;
    document.querySelector("#quiz-timer-bar").style.width = `${(quizState.remaining / duration) * 100}%`;
}

function answerQuiz(selectedIndex) {
    if (!quizState || quizState.locked) return;
    quizState.locked = true;
    clearInterval(quizTimer);

    const question = quizState.questions[quizState.index];
    const correct = selectedIndex === question.answer;
    const earned = correct ? 100 + (quizState.remaining * 5) + (quizState.index * 25) : 0;
    quizState.correct += correct ? 1 : 0;
    quizState.score += earned;
    quizState.answers.push({ selectedIndex, correct, verse: question.verse });

    document.querySelectorAll("[data-answer]").forEach((button) => {
        button.disabled = true;
        const answer = Number(button.dataset.answer);
        button.classList.toggle("correct", answer === question.answer);
        button.classList.toggle("wrong", answer === selectedIndex && !correct);
    });
    document.querySelector("#quiz-feedback").textContent =
        correct ? `Bonne réponse ! +${earned} points · ${question.verse}` : `Réponse : ${question.options[question.answer]} · ${question.verse}`;

    setTimeout(() => {
        quizState.index += 1;
        quizState.locked = false;
        if (quizState.index < quizState.questions.length) {
            renderQuizQuestion();
        } else {
            finishQuiz();
        }
    }, 1500);
}

function finishQuiz() {
    const result = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        playerId: getActivePlayerId(),
        dayKey: getDayKey(),
        weekKey: getWeekKey(),
        score: quizState.score,
        correct: quizState.correct,
        answers: quizState.answers,
        createdAt: new Date().toISOString()
    };
    writeStorage(STORAGE_KEYS.quizResults, [...getQuizResults(), result]);
    quizState = null;
    updateQuizPlayerSummary();
    renderQuizState();
}

function getWeeklyReport() {
    const weekKey = getWeekKey();
    const usedMessages = new Set();
    const usedCharacters = new Set();
    const ranked = getDashboardMembers()
        .map((member) => {
            const name = member.profile?.name || "Membre";
            const results = (member.quizResults || [])
                .filter((result) => result.weekKey === weekKey)
                .sort((a, b) => b.score - a.score);
            const bestResult = results[0] || null;
            const feedback = window.MJCQuizFeedback.getFeedback(
                bestResult,
                { id: member.id, name },
                usedMessages,
                usedCharacters
            );
            return {
                ...member,
                name,
                score: getMemberWeekScore(member),
                bestResult,
                feedback
            };
        })
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

    const winner = ranked[0];
    const lines = [
        "🏆 *Classement biblique MJC — semaine du " + new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long" }).format(getWeekStart()) + "*",
        ""
    ];
    ranked.forEach((player, index) => {
        lines.push(`${index + 1}. ${player.name} — ${player.score} pts`);
        lines.push(`   Personnage : ${player.feedback.character.name} (${player.feedback.character.reference})`);
        lines.push(`   😄 ${player.feedback.joke}`);
        lines.push("");
    });
    if (winner && winner.score > 0) {
        const verse = winner.bestResult?.answers?.find((answer) => answer.correct)?.verse || "Psaumes 119:105";
        lines.push(`🌟 *Vainqueur : ${winner.name}*`);
        lines.push(`« Ta parole est une lampe à mes pieds et une lumière sur mon sentier. » — ${verse}`);
    }
    return lines.join("\n");
}

function renderLeaderboard() {
    const weekKey = getWeekKey();
    const ranked = getQuizPlayers().map((player) => ({
        ...player,
        score: getPlayerWeekScore(player.id),
        results: getQuizResults().filter((result) => result.playerId === player.id && result.weekKey === weekKey)
    })).sort((a, b) => b.score - a.score);

    const player = ranked.find((item) => item.id === getActivePlayerId()) || ranked[0];
    document.querySelector("#quiz-personal-result").textContent =
        player && player.score > 0
            ? `${player.score} points cette semaine · ${player.results.length} jour${player.results.length > 1 ? "s" : ""} joué${player.results.length > 1 ? "s" : ""}.`
            : "Joue aujourd’hui pour enregistrer ton score.";
    window.mjcDesktop?.syncWeeklyReport(getWeeklyReport());
}

function showView(viewName) {
    document.querySelectorAll(".view").forEach((view) => {
        view.classList.toggle("active", view.id === `view-${viewName}`);
    });
    const assistantMode = viewName === "assistant";
    document.querySelector("#app-shell").classList.toggle("assistant-mode", assistantMode);
    document.body.classList.toggle("assistant-mode", assistantMode);
    if (assistantMode) {
        window.dispatchEvent(new CustomEvent("mjc-assistant-open", {
            detail: { name: currentAccount?.name }
        }));
    }
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = assistantMode ? "#000000" : "#071a16";
    document.querySelectorAll("#primary-navigation [data-view-link]").forEach((link) => {
        link.classList.toggle("active", link.dataset.viewLink === viewName);
        if (link.dataset.viewLink === viewName) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    });
    document.querySelectorAll("#nav-more-menu [data-view-link]").forEach((link) => {
        link.classList.toggle("active", link.dataset.viewLink === viewName);
    });
    document.querySelector("#nav-more-button").classList.toggle(
        "active",
        ["assistant", "prieres", "favoris", "temoignages", "profile"].includes(viewName)
    );
    const titles = {
        accueil: "Bonjour",
        alarmes: "Alertes de prière",
        versets: "Versets bibliques",
        assistant: "Assistant IA biblique",
        quiz: "Quiz biblique",
        prieres: "Mes prières",
        favoris: "Mes favoris",
        temoignages: "Témoignages",
        profile: "Mon profil",
        admin: "Administration"
    };
    document.querySelector("#page-title").textContent = titles[viewName] || "MJC";
    if (viewName === "temoignages") void loadTestimonials();
}

function testimonialDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

function renderPublishedTestimonials(testimonials) {
    const list = document.querySelector("#testimonial-list");
    const published = testimonials
        .filter((item) => item.status === "approved")
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    list.innerHTML = published.length
        ? published.map((item) => `
            <article class="testimonial-card">
                <blockquote>${escapeHtml(item.content)}</blockquote>
                <footer>
                    <span><strong>@${escapeHtml(item.username || "membre")}</strong>${item.createdAt ? ` · ${escapeHtml(testimonialDate(item.createdAt))}` : ""}</span>
                    ${item.authorUid === window.mjcCloud.getUid()
                        ? `<button type="button" data-delete-my-testimonial="${escapeHtml(item.id)}">Supprimer</button>`
                        : ""}
                </footer>
            </article>
        `).join("")
        : '<p class="empty">Aucun témoignage publié pour le moment.</p>';
}

function renderMyTestimonials(testimonials) {
    const list = document.querySelector("#my-testimonial-list");
    const statusLabels = {
        pending: "En attente de validation",
        approved: "Publié",
        rejected: "Non publié"
    };
    list.innerHTML = testimonials.length
        ? testimonials.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((item) => `
            <article class="testimonial-submission">
                <p>${escapeHtml(item.content)}</p>
                <footer>
                    <span>${escapeHtml(statusLabels[item.status] || "Statut inconnu")}</span>
                    <button type="button" data-delete-my-testimonial="${escapeHtml(item.id)}">Supprimer</button>
                </footer>
            </article>
        `).join("")
        : '<p class="empty">Tu n’as pas encore envoyé de témoignage.</p>';
}

async function loadTestimonials() {
    const list = document.querySelector("#testimonial-list");
    const submissions = document.querySelector("#my-testimonial-list");
    if (!window.mjcCloud?.configured) {
        list.innerHTML = '<p class="empty">La connexion est nécessaire pour consulter les témoignages.</p>';
        submissions.innerHTML = '<p class="empty">La connexion est nécessaire pour consulter tes partages.</p>';
        return;
    }

    list.innerHTML = '<p class="empty">Chargement des témoignages...</p>';
    submissions.innerHTML = "";
    try {
        const [published, mine] = await Promise.all([
            window.mjcCloud.listPublishedTestimonials(),
            window.mjcCloud.listMyTestimonialSubmissions()
        ]);
        renderPublishedTestimonials(published);
        renderMyTestimonials(mine);
    } catch (error) {
        console.error("Impossible de charger les témoignages :", error);
        list.innerHTML = `<p class="empty">Chargement impossible : ${escapeHtml(error.message)}</p>`;
        submissions.innerHTML = '<p class="empty">Impossible de charger tes partages.</p>';
    }
}

async function submitTestimonial(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = document.querySelector("#testimonial-form-status");
    const content = form.elements.content.value.trim();
    if (content.length < 20) {
        status.textContent = "Le témoignage doit contenir au moins 20 caractères.";
        return;
    }
    if (!form.elements.publicConsent.checked) {
        status.textContent = "Confirme que tu acceptes la publication de ton témoignage.";
        return;
    }
    if (!window.mjcCloud?.configured || !currentAccount?.username) {
        status.textContent = "Connecte-toi à Internet et vérifie ton profil avant l’envoi.";
        return;
    }

    const submitButton = form.querySelector("button[type='submit']");
    submitButton.disabled = true;
    status.textContent = "Envoi pour validation...";
    try {
        await window.mjcCloud.submitTestimonial(content, currentAccount.username);
        form.reset();
        status.textContent = "Témoignage envoyé. Il sera visible après validation par un Leader.";
        await loadTestimonials();
    } catch (error) {
        console.error("Impossible d’envoyer le témoignage :", error);
        status.textContent = `Envoi impossible : ${error.message}`;
    } finally {
        submitButton.disabled = false;
    }
}

async function loadPendingTestimonials() {
    const list = document.querySelector("#admin-testimonial-queue");
    const status = document.querySelector("#admin-testimonial-status");
    if (!window.mjcCloud?.configured) {
        status.textContent = "La connexion Firebase est nécessaire pour modérer les témoignages.";
        list.innerHTML = "";
        return;
    }
    status.textContent = "Chargement...";
    try {
        const submissions = await window.mjcCloud.listTestimonialSubmissions();
        const pending = submissions.filter((item) => item.status === "pending");
        list.innerHTML = pending.length
            ? pending.map((item) => `
                <article class="testimonial-card">
                    <blockquote>${escapeHtml(item.content)}</blockquote>
                    <footer>
                        <span><strong>@${escapeHtml(item.username || "membre")}</strong>${item.createdAt ? ` · ${escapeHtml(testimonialDate(item.createdAt))}` : ""}</span>
                        <span class="testimonial-review-actions">
                            <button class="button button-primary" type="button" data-testimonial-review="approve" data-testimonial-id="${escapeHtml(item.id)}">Publier</button>
                            <button class="button button-danger" type="button" data-testimonial-review="reject" data-testimonial-id="${escapeHtml(item.id)}">Refuser</button>
                        </span>
                    </footer>
                </article>
            `).join("")
            : '<p class="empty">Aucun témoignage en attente.</p>';
        status.textContent = `${pending.length} témoignage${pending.length === 1 ? "" : "s"} à valider.`;
    } catch (error) {
        console.error("Impossible de charger les témoignages à modérer :", error);
        status.textContent = `Chargement impossible : ${error.message}`;
        list.innerHTML = "";
    }
}

async function handleTestimonialReview(event) {
    const button = event.target.closest("[data-testimonial-review]");
    if (!button) return;
    button.disabled = true;
    try {
        const action = button.dataset.testimonialReview;
        await window.mjcCloud.moderateTestimonial(button.dataset.testimonialId, action);
        await loadPendingTestimonials();
        if (action === "approve") await loadTestimonials();
        showToast(action === "approve" ? "Témoignage publié." : "Témoignage refusé.");
    } catch (error) {
        console.error("Impossible de modérer le témoignage :", error);
        document.querySelector("#admin-testimonial-status").textContent =
            `Action impossible : ${error.message}`;
        button.disabled = false;
    }
}

async function deleteMyTestimonial(testimonialId) {
    try {
        await window.mjcCloud.deleteMyTestimonial(testimonialId);
        await loadTestimonials();
        showToast("Témoignage supprimé.");
    } catch (error) {
        console.error("Impossible de supprimer le témoignage :", error);
        document.querySelector("#testimonial-form-status").textContent =
            `Suppression impossible : ${error.message}`;
    }
}

function closeNavigationMoreMenu() {
    document.querySelector("#nav-more-menu").hidden = true;
    document.querySelector("#nav-more-button").setAttribute("aria-expanded", "false");
}

let lastCalendarDate = new Date().toDateString();

function updateClock() {
    const now = new Date();
    document.querySelector("#live-clock").textContent =
        new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(now);
    document.querySelector("#live-date").textContent =
        new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(now);
    document.querySelector("#today-label").textContent =
        new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(now);
    if (now.toDateString() !== lastCalendarDate) {
        lastCalendarDate = now.toDateString();
        renderAlarms();
    }
}

document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateClock();
});

document.addEventListener("click", (event) => {
    const moreButton = event.target.closest("#nav-more-button");
    if (moreButton) {
        const menu = document.querySelector("#nav-more-menu");
        menu.hidden = !menu.hidden;
        moreButton.setAttribute("aria-expanded", String(!menu.hidden));
        return;
    }

    if (!event.target.closest("#nav-more-menu")) closeNavigationMoreMenu();

    const viewLink = event.target.closest("[data-view-link]");
    if (viewLink) {
        event.preventDefault();
        showView(viewLink.dataset.viewLink);
        closeNavigationMoreMenu();
    }

    const favoriteButton = event.target.closest("[data-favorite]");
    if (favoriteButton) {
        const verse = dailyVerses.find((item) => verseKey(item) === favoriteButton.dataset.favorite);
        if (verse) toggleFavorite(verse);
    }

    const bibleFavoriteButton = event.target.closest("[data-bible-favorite]");
    if (bibleFavoriteButton) {
        const key = bibleFavoriteButton.dataset.bibleFavorite;
        const favorites = getFavorites();
        writeStorage(
            STORAGE_KEYS.favorites,
            favorites.includes(key) ? favorites.filter((item) => item !== key) : [...favorites, key]
        );
        renderBibleCurrentView();
        renderFavorites();
        syncCurrentMember();
        showToast(favorites.includes(key) ? "Verset retiré des favoris." : "Verset ajouté aux favoris.");
    }

    const bibleCopyButton = event.target.closest("[data-bible-copy]");
    if (bibleCopyButton) {
        const record = visibleBibleRecords.find((item) =>
            bibleVerseKey(item.bookName, item.chapter, item.verse, item.text) === bibleCopyButton.dataset.bibleCopy
        ) || findFavoriteBibleRecord(bibleCopyButton.dataset.bibleCopy);
        if (record) copyBibleText(`« ${record.text} » — ${record.reference}`);
    }

    const deletePrayerButton = event.target.closest("[data-delete-prayer]");
    if (deletePrayerButton) {
        savePrayers(getPrayers().filter((prayer) => prayer.id !== deletePrayerButton.dataset.deletePrayer));
        showToast("Prière supprimée.");
    }

    const deleteAlarmButton = event.target.closest("[data-delete-alarm]");
    if (deleteAlarmButton) {
        saveAlarms(getAlarms().filter((alarm) => alarm.id !== deleteAlarmButton.dataset.deleteAlarm));
        showToast("Alerte supprimée.");
    }

    const deleteMemberButton = event.target.closest("[data-delete-member]");
    if (deleteMemberButton) {
        const member = getDashboardMembers().find((item) => item.id === deleteMemberButton.dataset.deleteMember);
        if (member && window.confirm(`Supprimer définitivement ${member.profile?.name || "ce membre"} ?`)) {
            deleteMember(member.id);
        }
    }

    const deleteGlobalAlertButton = event.target.closest("[data-delete-global-alert]");
    if (deleteGlobalAlertButton) {
        saveGlobalAlerts(getGlobalAlerts().filter((alert) =>
            alert.id !== deleteGlobalAlertButton.dataset.deleteGlobalAlert
        )).then(() => {
            renderAdminDashboard();
            showToast("Alerte globale supprimée.");
        }).catch((error) => {
            console.error("Impossible de supprimer l’alerte globale :", error);
            showToast("Suppression impossible : " + error.message);
        });
    }

    const answerButton = event.target.closest("[data-answer]");
    if (answerButton) answerQuiz(Number(answerButton.dataset.answer));

    const adminMemberButton = event.target.closest("[data-admin-member]");
    if (adminMemberButton) showAdminMember(adminMemberButton.dataset.adminMember);
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        const installHelpDialog = document.querySelector("#install-help-dialog");
        if (!installHelpDialog.hidden) {
            closeInstallInstructions();
            return;
        }
        closeNavigationMoreMenu();
        document.querySelector("#nav-more-button").focus();
    }
});

function findFavoriteBibleRecord(key) {
    if (!bibleData.length) return null;
    for (let bookIndex = 0; bookIndex < bibleData.length; bookIndex += 1) {
        const book = bibleData[bookIndex];
        for (let chapterIndex = 0; chapterIndex < book.chapters.length; chapterIndex += 1) {
            const chapter = book.chapters[chapterIndex];
            for (let verseIndex = 0; verseIndex < chapter.length; verseIndex += 1) {
                const record = bibleVerseRecord(bookIndex, chapterIndex, verseIndex, chapter[verseIndex]);
                if (bibleVerseKey(record.bookName, record.chapter, record.verse, record.text) === key) {
                    return record;
                }
            }
        }
    }
    return null;
}

async function copyBibleText(text) {
    try {
        if (window.mjcDesktop?.copyText) {
            await window.mjcDesktop.copyText(text);
        } else {
            await navigator.clipboard.writeText(text);
        }
        showToast("Verset copié dans le presse-papiers.");
    } catch {
        showToast("Impossible de copier ce verset.");
    }
}

document.addEventListener("change", (event) => {
    const toggle = event.target.closest("[data-toggle-alarm]");
    if (!toggle) return;
    const alarms = getAlarms().map((alarm) =>
        alarm.id === toggle.dataset.toggleAlarm ? { ...alarm, enabled: toggle.checked } : alarm
    );
    saveAlarms(alarms);
});

document.querySelector("#bible-book").addEventListener("change", (event) => {
    currentBibleBook = Number(event.target.value);
    currentBibleChapter = 0;
    document.querySelector("#bible-search").value = "";
    document.querySelector("#bible-chapter").innerHTML =
        bibleData[currentBibleBook].chapters.map((_, index) =>
            `<option value="${index}">Chapitre ${index + 1}</option>`
        ).join("");
    renderBibleChapter();
});

document.querySelector("#bible-chapter").addEventListener("change", (event) => {
    currentBibleChapter = Number(event.target.value);
    document.querySelector("#bible-search").value = "";
    renderBibleChapter();
});

document.querySelector("#bible-search").addEventListener("input", (event) => {
    const query = event.target.value.trim();
    if (query) searchBible(query);
    else renderBibleChapter();
});

document.querySelector("#copy-bible-chapter").addEventListener("click", () => {
    if (!visibleBibleRecords.length) return;
    const text = visibleBibleRecords.map((record) =>
        `${record.reference} — ${record.text}`
    ).join("\n");
    copyBibleText(text);
});

document.querySelector("#alarm-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const days = data.getAll("days").map(Number);
    if (!days.length) {
        document.querySelector("#alarm-status").textContent = "Choisis au moins un jour.";
        return;
    }

    const alarm = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        title: data.get("title").trim(),
        time: data.get("time"),
        days,
        enabled: true,
        createdAt: new Date().toISOString()
    };
    saveAlarms([alarm, ...getAlarms()]);
    event.currentTarget.reset();
    document.querySelector("#alarm-time").value = "07:00";
    document.querySelector("#alarm-status").textContent = "Alerte enregistrée.";
    showToast("Alerte de prière programmée.");
});

function savePrayers(prayers) {
    writeStorage(STORAGE_KEYS.prayers, prayers);
    renderPrayers();
    syncCurrentMember();
}

document.querySelector("#prayer-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const prayer = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        title: data.get("title").trim(),
        message: data.get("message").trim(),
        createdAt: new Date().toISOString()
    };
    if (!prayer.title || !prayer.message) return;

    savePrayers([prayer, ...getPrayers()]);
    event.currentTarget.reset();
    document.querySelector("#prayer-status").textContent = "Ta prière a été enregistrée.";
    showToast("Prière enregistrée.");
});

document.querySelector("#favorite-daily").addEventListener("click", () => toggleFavorite(getDailyVerse()));
document.querySelector("#share-daily").addEventListener("click", async () => {
    const verse = getDailyVerse();
    const text = `« ${verse.text} » — ${verse.reference}`;
    try {
        if (window.mjcDesktop?.copyText) {
            await window.mjcDesktop.copyText(text);
        } else {
            await navigator.clipboard.writeText(text);
        }
        showToast("Verset copié dans le presse-papiers.");
    } catch {
        showToast("Le partage n’a pas pu être ouvert.");
    }
});

document.querySelector("#quick-alarm").addEventListener("click", () => {
    showView("alarmes");
    document.querySelector("#alarm-title").focus();
});

document.querySelector("#profile-shortcut").addEventListener("click", () => showView("profile"));
document.querySelector("#profile-edit-button").addEventListener("click", () => setProfileEditing(true));
document.querySelector("#profile-cancel").addEventListener("click", () => {
    currentAccount = profileOriginalAccount || currentAccount;
    renderProfile();
    setProfileEditing(false);
});
document.querySelector("#profile-form").addEventListener("submit", saveProfile);
document.querySelector("#profile-form").addEventListener("input", (event) => {
    if (event.target.name === "bio") {
        document.querySelector("#bio-count").textContent = event.target.value.length;
    }
});
document.querySelector("#profile-form").addEventListener("change", (event) => {
    if (event.target.name === "theme") {
        document.documentElement.dataset.theme = event.target.value;
    }
    if (event.target.name === "language") {
        document.documentElement.lang = event.target.value;
    }
});
document.querySelector("#accent-color-options").addEventListener("change", (event) => {
    if (event.target.name === "accentColor") saveAccentColor(event);
});
document.querySelector("#profile-photo-input").addEventListener("change", (event) => {
    loadAvatarFile(event.target.files[0]);
});
document.querySelector("#avatar-zoom").addEventListener("input", drawAvatarPreview);
document.querySelector("#avatar-save").addEventListener("click", saveAvatar);
document.querySelector("#avatar-remove").addEventListener("click", removeAvatar);
document.querySelector("#avatar-cancel").addEventListener("click", () => {
    document.querySelector("#avatar-editor").hidden = true;
    avatarSourceImage = null;
});
document.querySelector("#profile-avatar-icons-button").addEventListener("click", () => {
    document.querySelector("#avatar-icons").hidden = false;
});
document.querySelector("#avatar-icons-close").addEventListener("click", () => {
    document.querySelector("#avatar-icons").hidden = true;
});
document.querySelectorAll("[data-avatar-icon]").forEach((button) => {
    button.addEventListener("click", async () => {
        await appInitialization;
        if (!currentAccount) {
            showToast("Le profil n’est pas encore chargé. Réessaie.");
            return;
        }
        const updatedAccount = withUpdatedAvatar(currentAccount, createIconAvatar(button.dataset.avatarIcon));
        await window.mjcDesktop.updateProfileAccount(updatedAccount);
        currentAccount = updatedAccount;
        syncCurrentMember();
        renderProfile();
        renderQuizPlayers();
        document.querySelector("#avatar-icons").hidden = true;
        showToast("Avatar enregistré.");
    });
});

document.querySelector("#delete-account-button").addEventListener("click", () => {
    document.querySelector("#delete-account-dialog").hidden = false;
    document.querySelector("#delete-confirmation").focus();
});
document.querySelector("#delete-account-cancel").addEventListener("click", () => {
    document.querySelector("#delete-account-dialog").hidden = true;
    document.querySelector("#delete-confirmation").value = "";
});
document.querySelector("#delete-account-confirm").addEventListener("click", async () => {
    if (document.querySelector("#delete-confirmation").value.trim().toLocaleUpperCase() !== "SUPPRIMER") {
        showToast("Tapez SUPPRIMER pour confirmer.");
        return;
    }
    await window.mjcDesktop.deleteProfileAccount();
    localStorage.clear();
    currentAccount = null;
    window.location.reload();
});

document.querySelector("#start-quiz").addEventListener("click", startQuiz);

document.querySelector("#open-whatsapp-group").addEventListener("click", async () => {
    try {
        await window.mjcDesktop?.openWhatsAppGroup();
        showToast("WhatsApp ouvert.");
    } catch {
        showToast("Impossible d’ouvrir WhatsApp.");
    }
});

async function shareApplication() {
    const publicAppUrl = window.MJC_CONFIG?.publicAppUrl?.trim();
    if (!publicAppUrl) {
        showToast("Le lien public sera ajouté après la publication.");
        return;
    }
    const message =
        "Découvrez MJC — Mouvement des Jeunes en Christ : Bible complète, versets du jour, prières, alertes et quiz biblique.\n\n" +
        `Télécharger l’application : ${publicAppUrl}`;
    try {
        if (navigator.share) {
            await navigator.share({
                title: "MJC — Mouvement des Jeunes en Christ",
                text: message,
                url: publicAppUrl
            });
            showToast("Application partagée.");
            return;
        }
        if (window.mjcDesktop?.copyText) {
            await window.mjcDesktop.copyText(message);
        } else {
            await navigator.clipboard.writeText(message);
        }
        showToast("Message de partage copié.");
    } catch (error) {
        if (error.name !== "AbortError") showToast("Impossible de partager l’application.");
    }
}

document.querySelector("#share-app-nav").addEventListener("click", () => {
    closeNavigationMoreMenu();
    shareApplication();
});
document.querySelector("#share-app-profile").addEventListener("click", shareApplication);
document.querySelector("#leader-access-button").addEventListener("click", openLeaderAccess);
document.querySelector("#leader-login-cancel").addEventListener("click", () => {
    document.querySelector("#leader-login-dialog").hidden = true;
    document.querySelector("#leader-login-status").textContent = "";
});
document.querySelector("#leader-google-login-button").addEventListener("click", handleLeaderGoogleLogin);
document.querySelector("#admin-logout").addEventListener("click", logoutLeader);
document.querySelector("#admin-refresh").addEventListener("click", () => {
    renderAdminDashboard();
    showToast("Données actualisées.");
});
document.querySelector("#admin-export").addEventListener("click", exportAdminData);
document.querySelector("#admin-copy-report").addEventListener("click", async () => {
    try {
        const report = getWeeklyReport();
        if (window.mjcDesktop?.copyText) {
            await window.mjcDesktop.copyText(report);
        } else {
            await navigator.clipboard.writeText(report);
        }
        showToast("Classement, encouragements et vannes copiés.");
    } catch {
        showToast("Impossible de copier le classement.");
    }
});
document.querySelector("#admin-member-search").addEventListener("input", (event) => {
    renderAdminMembers(event.target.value);
});
document.querySelector("#global-alert-form").addEventListener("submit", createGlobalAlert);
document.querySelector("#testimonial-form").addEventListener("submit", submitTestimonial);
document.querySelector("#testimonial-refresh").addEventListener("click", () => void loadTestimonials());
document.querySelector("#view-temoignages").addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-my-testimonial]");
    if (button) void deleteMyTestimonial(button.dataset.deleteMyTestimonial);
});
document.querySelector("#admin-testimonial-refresh").addEventListener("click", () => void loadPendingTestimonials());
document.querySelector("#admin-testimonial-queue").addEventListener("click", handleTestimonialReview);
document.querySelectorAll("[data-admin-tab]").forEach((tab) => {
    tab.addEventListener("click", () => setAdminTab(tab.dataset.adminTab));
});

document.querySelector("#alarm-time").value = "07:00";

const installAppButton = document.querySelector("#install-app-button");
const prayerNotificationButton = document.querySelector("#prayer-notification-toggle");
const prayerNotificationStatus = document.querySelector("#prayer-notification-status");
let deferredInstallPrompt = null;
const isIosDevice = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isAndroidDevice = /android/i.test(navigator.userAgent);
const isSafariBrowser = /safari/i.test(navigator.userAgent) &&
    !/(crios|fxios|edgios|opios)/i.test(navigator.userAgent);
const isStandaloneApp = window.matchMedia("(display-mode: standalone)").matches ||
    navigator.standalone === true;

function renderPrayerNotificationStatus() {
    const enabled = readStorage(STORAGE_KEYS.prayerNotificationsEnabled, false);
    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
        prayerNotificationStatus.textContent = "Les notifications système ne sont pas disponibles dans ce navigateur.";
    } else if (Notification.permission === "denied") {
        prayerNotificationStatus.textContent = "Les notifications sont bloquées. Autorise-les dans les réglages du navigateur.";
    } else if (isIosDevice && !isStandaloneApp) {
        prayerNotificationStatus.textContent = "Sur iPhone, ajoute d’abord MJC à l’écran d’accueil depuis Safari.";
    } else if (enabled && currentAccount?.settings?.notifyPrayers === false) {
        prayerNotificationStatus.textContent = "Active aussi « Notifications de prière » dans les préférences du profil.";
    } else if (enabled) {
        prayerNotificationStatus.textContent = "Rappels activés sur cet appareil. Laisse MJC ouverte pour qu’ils soient vérifiés.";
    } else {
        prayerNotificationStatus.textContent = "Autorise les notifications pour recevoir les rappels quand MJC est ouverte.";
    }
    prayerNotificationButton.textContent = enabled ? "Désactiver les rappels" : "Activer les rappels";
}

function prepareNotificationAudio() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    try {
        if (!notificationAudioContext) notificationAudioContext = new AudioContextConstructor();
        if (notificationAudioContext.state === "suspended") {
            notificationAudioContext.resume().catch((error) => {
                console.warn("Le son des rappels n’a pas pu être activé :", error);
            });
        }
    } catch (error) {
        console.warn("Le son des rappels n’est pas disponible :", error);
    }
}

function playPrayerNotificationSound() {
    if (!notificationAudioContext) return;
    const play = () => {
        const oscillator = notificationAudioContext.createOscillator();
        const gain = notificationAudioContext.createGain();
        const startAt = notificationAudioContext.currentTime;
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(740, startAt);
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.12, startAt + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.36);
        oscillator.connect(gain);
        gain.connect(notificationAudioContext.destination);
        oscillator.start(startAt);
        oscillator.stop(startAt + 0.37);
    };

    if (notificationAudioContext.state === "running") {
        play();
    } else {
        notificationAudioContext.resume().then(play).catch((error) => {
            console.warn("Le son du rappel a été bloqué par le navigateur :", error);
        });
    }
}

function clearPrayerNotificationBadge() {
    writeStorage(STORAGE_KEYS.notificationBadgeCount, 0);
    if (typeof navigator.clearAppBadge === "function") {
        navigator.clearAppBadge().catch((error) => {
            console.error("Impossible d’effacer le badge de notification :", error);
        });
    }
}

function incrementPrayerNotificationBadge() {
    const currentCount = Number(readStorage(STORAGE_KEYS.notificationBadgeCount, 0));
    const nextCount = Number.isSafeInteger(currentCount) && currentCount >= 0 ? currentCount + 1 : 1;
    writeStorage(STORAGE_KEYS.notificationBadgeCount, nextCount);
    if (typeof navigator.setAppBadge === "function") {
        navigator.setAppBadge(nextCount).catch((error) => {
            console.error("Impossible d’afficher le badge de notification :", error);
        });
    }
}

function prayerNotificationsEnabled() {
    return readStorage(STORAGE_KEYS.prayerNotificationsEnabled, false) &&
        "Notification" in window &&
        Notification.permission === "granted" &&
        currentAccount?.settings?.notifyPrayers !== false;
}

async function showPrayerNotification(alarm, occurrenceKey) {
    try {
        const registration = await navigator.serviceWorker.ready;
        const icon = new URL("./pwa-icon-192.png", window.location.href).href;
        await registration.showNotification("Temps de prière", {
            body: alarm.title || "C’est l’heure de ton moment de prière.",
            icon,
            badge: icon,
            tag: `mjc-prayer-${alarm.id}-${occurrenceKey}`,
            renotify: true,
            silent: false,
            data: { url: new URL("./", window.location.href).href }
        });
        incrementPrayerNotificationBadge();
        playPrayerNotificationSound();
        showToast(alarm.title ? `Rappel : ${alarm.title}` : "C’est l’heure de ton moment de prière.");
    } catch (error) {
        console.error("Impossible d’afficher le rappel de prière :", error);
        prayerNotificationStatus.textContent = `Impossible d’afficher le rappel : ${error.message}`;
    }
}

function checkPrayerNotifications() {
    if (!prayerNotificationsEnabled()) return;
    const now = new Date();
    const dateKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    const timeKey = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const occurrenceKey = `${dateKey}-${timeKey}`;
    const fired = new Set(readStorage(STORAGE_KEYS.firedPrayerNotifications, []));
    let updated = false;

    getVisibleAlarms().forEach((alarm) => {
        if (!alarm.enabled || alarm.time !== timeKey || !Array.isArray(alarm.days) || !alarm.days.includes(now.getDay())) return;
        const key = `${alarm.id}-${occurrenceKey}`;
        if (fired.has(key)) return;
        fired.add(key);
        updated = true;
        void showPrayerNotification(alarm, occurrenceKey);
    });

    if (updated) {
        writeStorage(STORAGE_KEYS.firedPrayerNotifications, [...fired].slice(-200));
    }
}

async function togglePrayerNotifications() {
    if (readStorage(STORAGE_KEYS.prayerNotificationsEnabled, false)) {
        writeStorage(STORAGE_KEYS.prayerNotificationsEnabled, false);
        clearPrayerNotificationBadge();
        renderPrayerNotificationStatus();
        showToast("Rappels désactivés sur cet appareil.");
        return;
    }

    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
        renderPrayerNotificationStatus();
        return;
    }

    try {
        const permissionRequest = Notification.requestPermission();
        prepareNotificationAudio();
        const permission = await permissionRequest;
        if (permission !== "granted") {
            renderPrayerNotificationStatus();
            return;
        }
        await navigator.serviceWorker.ready;
        writeStorage(STORAGE_KEYS.prayerNotificationsEnabled, true);
        renderPrayerNotificationStatus();
        showToast("Rappels activés sur cet appareil.");
    } catch (error) {
        console.error("Impossible d’activer les notifications de prière :", error);
        prayerNotificationStatus.textContent = `Activation impossible : ${error.message}`;
    }
}

prayerNotificationButton.addEventListener("click", togglePrayerNotifications);
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", (event) => {
        if (event.data?.type === "mjc-notification-opened") clearPrayerNotificationBadge();
    });
}
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") clearPrayerNotificationBadge();
});

if (!isStandaloneApp) {
    installAppButton.hidden = false;
    installAppButton.textContent = isIosDevice ? "Ajouter" : "Installer";
}

window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installAppButton.hidden = false;
});

window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    installAppButton.hidden = true;
});

function showInstallInstructions() {
    const dialog = document.querySelector("#install-help-dialog");
    const title = document.querySelector("#install-help-title");
    const message = document.querySelector("#install-help-message");
    const list = document.querySelector("#install-help-steps");
    let instructions;

    if (isIosDevice) {
        title.textContent = "Ajouter MJC à l’écran d’accueil";
        message.textContent =
            "Sur iPhone et iPad, iOS demande une confirmation manuelle : une page web ne peut pas lancer l’installation toute seule.";
        instructions = [
            isSafariBrowser
                ? "Dans Safari, touche le bouton Partager (le carré avec la flèche vers le haut)."
                : "Touche Partager dans ton navigateur; si l’option manque, ouvre cette page dans Safari.",
            "Choisis « Sur l’écran d’accueil » dans le menu.",
            "Touche « Ajouter » pour installer MJC."
        ];
    } else if (isAndroidDevice) {
        title.textContent = "Installer MJC sur Android";
        message.textContent =
            "Si la fenêtre d’installation automatique n’apparaît pas, tu peux ajouter MJC depuis le menu du navigateur.";
        instructions = [
            "Ouvre le menu ⋮ de Chrome ou de ton navigateur.",
            "Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».",
            "Confirme en touchant « Installer » ou « Ajouter »."
        ];
    } else {
        title.textContent = "Installer MJC";
        message.textContent =
            "L’installation dépend des options proposées par ton navigateur. Ouvre son menu pour ajouter MJC à ton appareil.";
        instructions = [
            "Ouvre le menu du navigateur.",
            "Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».",
            "Confirme l’installation."
        ];
    }

    list.replaceChildren();
    instructions.forEach((instruction) => {
        const item = document.createElement("li");
        item.textContent = instruction;
        list.appendChild(item);
    });
    dialog.hidden = false;
    document.querySelector("#install-help-close").focus();
}

function closeInstallInstructions() {
    document.querySelector("#install-help-dialog").hidden = true;
    installAppButton.focus();
}

document.querySelector("#install-help-close").addEventListener("click", closeInstallInstructions);

installAppButton.addEventListener("click", async () => {
    if (deferredInstallPrompt) {
        const installPrompt = deferredInstallPrompt;
        deferredInstallPrompt = null;
        installAppButton.disabled = true;
        try {
            await installPrompt.prompt();
            const choice = await installPrompt.userChoice;
            if (choice.outcome === "accepted") {
                installAppButton.hidden = true;
            } else {
                showToast("Installation annulée. Tu peux réessayer quand tu veux.");
            }
        } catch (error) {
            console.error("Impossible d’ouvrir l’installation native :", error);
            showInstallInstructions();
        } finally {
            installAppButton.disabled = false;
        }
        return;
    }

    showInstallInstructions();
});

async function initializeApp() {
    if (appInitialized) return;
    appInitialized = true;
    applyAccentColor();
    let googleRedirectResult = null;
    if (window.mjcCloud?.configured) {
        try {
            await window.mjcCloud.initialize();
            sharedGlobalAlerts = await window.mjcCloud.listGlobalAlerts();
        } catch (error) {
            console.error("Impossible de démarrer la synchronisation Firebase :", error);
            showToast("Connexion Firebase indisponible : les données restent sur ce téléphone.");
        }
        try {
            googleRedirectResult = await window.mjcCloud.completeLeaderGoogleRedirect();
        } catch (error) {
            googleRedirectResult = { status: "error", message: getLeaderGoogleErrorMessage(error) };
        }
    }
    await ensureProfileAccount();
    applyAccountPreferences();
    renderProfile();
    renderDailyVerse();
    renderFavorites();
    renderPrayers();
    renderAlarms();
    renderPrayerNotificationStatus();
    clearPrayerNotificationBadge();
    renderQuizPlayers();
    renderLeaderboard();
    updateClock();
    setInterval(updateClock, 1000);
    checkPrayerNotifications();
    prayerNotificationTimer = setInterval(checkPrayerNotifications, 15000);
    window.mjcDesktop?.syncAlarms(getVisibleAlarms());
    loadBible();
    if (googleRedirectResult?.status === "signed-in") {
        const dialog = document.querySelector("#leader-login-dialog");
        const status = document.querySelector("#leader-login-status");
        dialog.hidden = false;
        try {
            await completeLeaderLogin(status);
        } catch (error) {
            console.error("Impossible d’ouvrir l’espace Leader après Google :", error);
            status.textContent = getLeaderGoogleErrorMessage(error);
        }
    } else if (googleRedirectResult) {
        document.querySelector("#leader-login-dialog").hidden = false;
        document.querySelector("#leader-login-status").textContent =
            googleRedirectResult.status === "unauthorized"
                ? "Ce compte Google n’est pas autorisé pour l’accès Leader."
                : googleRedirectResult.message || "La connexion Google a échoué. Réessaie.";
    } else {
        await restoreLeaderSession();
    }
}

void loadBibleData();
appInitialization = initializeApp();
