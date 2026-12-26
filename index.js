/* eslint-disable no-undef */
const { app, BrowserWindow, ipcMain } = require("electron");
const fs = require("fs");
const path = require("path");

function findDiscordSocketDirectory(directory, depth = 0) {
    for (let id = 0; id < 10; id++) {
        try {
            if (fs.statSync(path.join(directory, `discord-ipc-${id}`)).isSocket()) {
                return directory;
            }
        } catch (error) {
            if (error.code !== "ENOENT" && error.code !== "ENOTDIR" && error.code !== "EACCES") {
                throw error;
            }
        }
    }

    if (depth === 2) return;

    try {
        for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
            if (!entry.isDirectory()) continue;
            const match = findDiscordSocketDirectory(path.join(directory, entry.name), depth + 1);
            if (match) return match;
        }
    } catch (error) {
        if (error.code !== "ENOENT" && error.code !== "ENOTDIR" && error.code !== "EACCES") {
            throw error;
        }
    }
}

function getDiscordRuntimeDirectory() {
    if (process.platform !== "linux") return;

    const runtimeDirectories = [process.env.XDG_RUNTIME_DIR];
    if (typeof process.getuid === "function") {
        runtimeDirectories.push(path.join("/run/user", String(process.getuid())));
    }

    for (const directory of runtimeDirectories) {
        if (!directory) continue;
        const match = findDiscordSocketDirectory(directory);
        if (match) return match;
    }
}

const discordRuntimeDirectory = getDiscordRuntimeDirectory();
if (discordRuntimeDirectory) {
    process.env.XDG_RUNTIME_DIR = discordRuntimeDirectory;
}

const discordRichPresence = require("discord-rich-presence");
const configuredClientId = process.env.DISCORD_CLIENT_ID;
const clientId = configuredClientId && /^\d+$/.test(configuredClientId)
    ? configuredClientId
    : "647244885203877901";
if (configuredClientId && clientId !== configuredClientId) {
    console.error("Ignoring invalid DISCORD_CLIENT_ID; using the project's default application ID.");
}
const rpc = discordRichPresence(clientId);
rpc.on("error", error => {
    console.error("Discord Rich Presence connection failed:", error.message);
});
const gameData = require("./games");

ipcMain.on("renderer-require", (event, moduleName) => {
    if (moduleName === "../games.json") event.returnValue = gameData;
    else if (moduleName === "../package.json") event.returnValue = { version: app.getVersion() };
});

// For the love of god please let there be a better way of handling this
if (require("./installer-events").handleSquirrelEvent(app)) throw false;

let window;

// Used to create the window
function createWindow () {
    window = new BrowserWindow({
        width: 450,
        height: 600,
        resizable: false,
        maximizable: false,
        icon: __dirname + "/icon.png",
        show: false,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, "preload.js"),
        },
    });

    window.setMenu(null);
    window.loadFile('public/index.html');

    window.on("closed", () => {
        window = null;
    });

    window.on("ready-to-show", () => window.show());

    /* Uncomment this section to allow the dev panel to open automatically on unpackaged builds
    if(!app.isPackaged)
        window.openDevTools();
    */
    setIdle();
}

// Defines the vars that will contain game data
let name;
let customName;
let desc;
let img;
let idle;

// Executes when game data is recieved
ipcMain.on("game", (e, game, status, customGame) => {
    if (status === "") desc = "Online";
    else desc = status.charAt(0).toUpperCase() + status.slice(1);
    name = game;
    customName = customGame;
    setRPC();
});

// Executes when idle data is recieved
ipcMain.on("idle", (e, clicks) => {
    idle = clicks
    setIdle();
});

// Sets the presence to idle
function setIdle() {
    if (idle === 16) {
        return rpc.updatePresence({
            details: "Yoshi's Fucking Island",
            state: "ccomign This Sprign",
            largeImageKey: "yfi",
            largeImageText: "he's sitting there.."
        });
    }
    rpc.updatePresence({
        details: "Home",
        state: "Idle",
        largeImageKey: "switch",
        largeImageText: "Home"
    });
}

// Finds the game image and sets the presence
function setRPC() {
    for (let i = 0; i < gameData.length; i++) {
        if (gameData[i].name === name) {
            img = gameData[i].img;
            break;
        }
    }

    rpc.updatePresence({
        details: name === 'Custom' ? customName : name,
        state: desc,
        largeImageKey: img,
        largeImageText: name
    });
}

// Events to listen for
app.on("ready", createWindow);

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
    if (window === null) createWindow();
});
