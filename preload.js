const { contextBridge, ipcRenderer } = require("electron");

const electron = Object.freeze({
    ipcRenderer: Object.freeze({
        send(channel, ...args) {
            if (channel !== "game" && channel !== "idle") {
                throw new Error(`Unsupported IPC channel: ${channel}`);
            }
            ipcRenderer.send(channel, ...args);
        },
        invoke(channel) {
            if (channel !== "game-catalogue") {
                throw new Error(`Unsupported IPC channel: ${channel}`);
            }
            return ipcRenderer.invoke(channel);
        }
    })
});

contextBridge.exposeInMainWorld("require", moduleName => {
    if (moduleName === "electron") return electron;
    if (moduleName !== "../games.json" && moduleName !== "../package.json") {
        throw new Error(`Module access denied: ${moduleName}`);
    }
    return ipcRenderer.sendSync("renderer-require", moduleName);
});
