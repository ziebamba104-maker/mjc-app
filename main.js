const { app, BrowserWindow, Notification, Tray, clipboard, ipcMain, Menu, nativeImage, shell } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { verifyLeaderCredentials } = require("./leader-auth");

let mainWindow;
let tray;
let alarms = [];
let alarmTimer;
let weeklyReport = "";
let weeklyPublishTimer;
const firedAlarms = new Set();
const WHATSAPP_PUBLISH_HOUR = 18;
const WHATSAPP_PUBLISH_MINUTE = 0;

function getProfileAccountPath() {
    return path.join(app.getPath("userData"), "profile-account.json");
}

function getLeaderSessionPath() {
    return path.join(app.getPath("userData"), "leader-session.json");
}

function readJsonFile(filePath, fallback) {
    try {
        const contents = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
        return JSON.parse(contents);
    } catch (error) {
        if (error.code !== "ENOENT") console.error(`Impossible de lire ${filePath} :`, error);
        return fallback;
    }
}

function getWhatsappConfigPath() {
    return path.join(app.getPath("userData"), "whatsapp-config.json");
}

function loadWhatsappConfig() {
    try {
        return JSON.parse(fs.readFileSync(getWhatsappConfigPath(), "utf8"));
    } catch (error) {
        if (error.code !== "ENOENT") console.error("Impossible de lire la configuration WhatsApp :", error);
        return {};
    }
}

function getWhatsappRecipient() {
    const config = loadWhatsappConfig();
    return process.env.WHATSAPP_RECIPIENT_NUMBER || config.recipientNumber || "";
}

function openWhatsappWithReport() {
    const recipient = getWhatsappRecipient();

    if (!recipient || !weeklyReport) {
        console.warn("WhatsApp ignoré : numéro ou classement indisponible.");
        return false;
    }

    const url = `https://wa.me/${encodeURIComponent(recipient)}?text=${encodeURIComponent(weeklyReport)}`;
    shell.openExternal(url);
    return true;
}

function getPublishMarkerPath() {
    return path.join(app.getPath("userData"), "whatsapp-last-publish.txt");
}

function getWeekKey(date = new Date()) {
    const monday = new Date(date);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    return `${monday.getFullYear()}-${monday.getMonth() + 1}-${monday.getDate()}`;
}

function checkWeeklyPublish() {
    const now = new Date();
    if (now.getDay() !== 6 || now.getHours() !== WHATSAPP_PUBLISH_HOUR ||
        now.getMinutes() !== WHATSAPP_PUBLISH_MINUTE) {
        return;
    }

    const weekKey = getWeekKey(now);
    let lastPublished = "";
    try {
        lastPublished = fs.readFileSync(getPublishMarkerPath(), "utf8");
    } catch (error) {
        if (error.code !== "ENOENT") console.error("Impossible de lire le marquage WhatsApp :", error);
    }
    if (lastPublished === weekKey) return;

    if (openWhatsappWithReport()) {
        fs.writeFileSync(getPublishMarkerPath(), weekKey);
        new Notification({
            title: "Classement prêt",
            body: "WhatsApp est ouvert. Appuyez sur Envoyer pour le recevoir.",
            icon: path.join(__dirname, "mjc-logo-new.png")
        }).show();
    }
}

function startWeeklyPublishScheduler() {
    clearInterval(weeklyPublishTimer);
    weeklyPublishTimer = setInterval(checkWeeklyPublish, 30000);
    checkWeeklyPublish();
}

function showMainWindow() {
    if (!mainWindow || mainWindow.isDestroyed()) {
        createWindow();
        return;
    }
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
}

function createTray() {
    const icon = nativeImage.createFromPath(path.join(__dirname, "mjc-logo-new.png"));
    tray = new Tray(icon);
    tray.setToolTip("MJC — Rappels de prière");
    tray.setContextMenu(Menu.buildFromTemplate([
        { label: "Ouvrir MJC", click: showMainWindow },
        { type: "separator" },
        { label: "Quitter", click: () => app.quit() }
    ]));
    tray.on("double-click", showMainWindow);
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 820,
        minWidth: 360,
        minHeight: 640,
        title: "MJC",
        icon: path.join(__dirname, "mjc-logo-new.png"),
        autoHideMenuBar: true,
        backgroundColor: "#071a16",
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            preload: path.join(__dirname, "preload.js")
        }
    });

    mainWindow.loadFile(path.join(__dirname, "index.html"));
    if (process.argv.includes("--hidden")) mainWindow.hide();
    mainWindow.on("close", (event) => {
        if (!app.isQuitting) {
            event.preventDefault();
            mainWindow.hide();
        }
    });
}

function fireAlarm(alarm) {
    if (!Notification.isSupported()) return;
    const notification = new Notification({
        title: "Temps de prière",
        body: alarm.title,
        icon: path.join(__dirname, "mjc-logo-new.png"),
        timeoutType: "never"
    });
    notification.on("click", showMainWindow);
    notification.show();
}

function checkAlarms() {
    const now = new Date();
    const currentMinute = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}-${now.getMinutes()}`;

    alarms.forEach((alarm) => {
        if (!alarm.enabled || !alarm.days.includes(now.getDay())) return;
        const [hours, minutes] = alarm.time.split(":").map(Number);
        if (hours !== now.getHours() || minutes !== now.getMinutes()) return;

        const key = `${alarm.id}-${currentMinute}`;
        if (firedAlarms.has(key)) return;
        firedAlarms.add(key);
        fireAlarm(alarm);
    });

    if (firedAlarms.size > 500) firedAlarms.clear();
}

function syncAlarms(nextAlarms) {
    alarms = Array.isArray(nextAlarms) ? nextAlarms : [];
    clearInterval(alarmTimer);
    alarmTimer = setInterval(checkAlarms, 15000);
    checkAlarms();
}

app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    app.setLoginItemSettings({
        openAtLogin: true,
        path: process.execPath,
        args: ["--hidden"]
    });
    createTray();
    ipcMain.handle("clipboard:write", (_event, text) => {
        clipboard.writeText(String(text));
    });
    ipcMain.handle("profile:get-account", () => readJsonFile(getProfileAccountPath(), null));
    ipcMain.handle("profile:save-account", (_event, account) => {
        fs.writeFileSync(getProfileAccountPath(), JSON.stringify(account), { mode: 0o600 });
        return true;
    });
    ipcMain.handle("profile:update-account", (_event, account) => {
        const currentAccount = readJsonFile(getProfileAccountPath(), null);
        if (!currentAccount || currentAccount.id !== account.id) {
            throw new Error("Compte introuvable.");
        }
        fs.writeFileSync(getProfileAccountPath(), JSON.stringify(account), { mode: 0o600 });
        return true;
    });
    ipcMain.handle("profile:delete-account", () => {
        try {
            fs.unlinkSync(getProfileAccountPath());
        } catch (error) {
            if (error.code !== "ENOENT") throw error;
        }
        return true;
    });
    ipcMain.handle("leader:login", (_event, username, password) => {
        if (!verifyLeaderCredentials(username, password)) return false;
        fs.writeFileSync(getLeaderSessionPath(), JSON.stringify({
            role: "leader",
            username: "MJC",
            createdAt: new Date().toISOString()
        }), { mode: 0o600 });
        return true;
    });
    ipcMain.handle("leader:get-session", () => readJsonFile(getLeaderSessionPath(), null));
    ipcMain.handle("leader:logout", () => {
        try {
            fs.unlinkSync(getLeaderSessionPath());
        } catch (error) {
            if (error.code !== "ENOENT") throw error;
        }
        return true;
    });
    ipcMain.handle("whatsapp:open-group", () => {
        return openWhatsappWithReport();
    });
    ipcMain.on("alarms:sync", (_event, nextAlarms) => {
        syncAlarms(nextAlarms);
    });
    ipcMain.on("quiz:weekly-report", (_event, report) => {
        weeklyReport = String(report || "");
    });
    createWindow();
    startWeeklyPublishScheduler();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => {
    app.isQuitting = true;
    clearInterval(alarmTimer);
    clearInterval(weeklyPublishTimer);
});
