const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("mjcDesktop", {
    copyText: (text) => ipcRenderer.invoke("clipboard:write", text),
    syncAlarms: (alarms) => ipcRenderer.send("alarms:sync", alarms),
    syncWeeklyReport: (report) => ipcRenderer.send("quiz:weekly-report", report),
    openWhatsAppGroup: () => ipcRenderer.invoke("whatsapp:open-group"),
    getProfileAccount: () => ipcRenderer.invoke("profile:get-account"),
    saveProfileAccount: (account) => ipcRenderer.invoke("profile:save-account", account),
    updateProfileAccount: (account) => ipcRenderer.invoke("profile:update-account", account),
    deleteProfileAccount: () => ipcRenderer.invoke("profile:delete-account"),
    leaderLogin: (username, password) => ipcRenderer.invoke("leader:login", username, password),
    leaderLogout: () => ipcRenderer.invoke("leader:logout"),
    getLeaderSession: () => ipcRenderer.invoke("leader:get-session")
});
