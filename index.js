/* eslint-disable no-undef */
const { app, BrowserWindow, ipcMain } = require("electron");
const fs = require("fs");
const path = require("path");

// const catalogueUrl = "https://raw.githubusercontent.com/blawar/titledb/master/US.en.json";
const cataloguePath = path.join(__dirname, "games-catalogue.json");
const catalogueImageHost = "img-eshop.cdn.nintendo.net";
const maxCatalogueBytes = 16 * 1024 * 1024;
const maxCatalogueGames = 50000;
let catalogueRequest;

function isSafeCatalogueImageUrl(imageUrl) {
  try {
    const url = new URL(imageUrl);
    return (
      url.protocol === "https:" &&
      url.hostname === catalogueImageHost &&
      !url.port &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function normalizeCatalogue(database) {
  if (!Array.isArray(database)) {
    throw new Error("The local catalogue has an invalid format.");
  }

  const seenNames = new Map();
  const games = [];

  for (const entry of database) {
    if (!entry || typeof entry !== "object") continue;

    const name =
      typeof entry.name === "string"
        ? entry.name
            .replace(/[™®©]/g, "")
            .replace(/[\u0000-\u001f\u007f]/g, " ")
            .replace(/\s+/g, " ")
            .trim()
        : "";
    const imageUrl =
      typeof entry.imageUrl === "string" &&
      isSafeCatalogueImageUrl(entry.imageUrl)
        ? entry.imageUrl
        : undefined;
    if (!name || name.length > 200) continue;

    const key = name.toLocaleLowerCase();
    const existing = seenNames.get(key);
    if (!existing) {
      const game = imageUrl ? { name, imageUrl } : { name };
      seenNames.set(key, game);
      games.push(game);
      if (games.length > maxCatalogueGames) {
        throw new Error("The local catalogue contains too many games.");
      }
    } else if (!existing.imageUrl && imageUrl) {
      existing.imageUrl = imageUrl;
    }
  }

  if (games.length === 0) {
    throw new Error("The local catalogue contained no usable games.");
  }

  return games.sort((a, b) => a.name.localeCompare(b.name));
}

async function loadGameCatalogue() {
  try {
    const stats = await fs.promises.stat(cataloguePath);
    if (stats.size > maxCatalogueBytes) {
      throw new Error("Local game catalogue exceeds the allowed size.");
    }
    const database = JSON.parse(
      await fs.promises.readFile(cataloguePath, "utf8"),
    );
    return { games: normalizeCatalogue(database), error: null };
  } catch (error) {
    console.error("Could not load local game catalogue:", error.message);
    return {
      games: [],
      error: "Local catalogue unavailable; showing the built-in game list.",
    };
  }
}

ipcMain.handle("game-catalogue", () => {
  if (!catalogueRequest) {
    catalogueRequest = loadGameCatalogue().finally(() => {
      catalogueRequest = undefined;
    });
  }
  return catalogueRequest;
});

function findDiscordSocketDirectory(directory, depth = 0) {
  for (let id = 0; id < 10; id++) {
    try {
      if (fs.statSync(path.join(directory, `discord-ipc-${id}`)).isSocket()) {
        return directory;
      }
    } catch (error) {
      if (
        error.code !== "ENOENT" &&
        error.code !== "ENOTDIR" &&
        error.code !== "EACCES"
      ) {
        throw error;
      }
    }
  }

  if (depth === 2) return;

  try {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const match = findDiscordSocketDirectory(
        path.join(directory, entry.name),
        depth + 1,
      );
      if (match) return match;
    }
  } catch (error) {
    if (
      error.code !== "ENOENT" &&
      error.code !== "ENOTDIR" &&
      error.code !== "EACCES"
    ) {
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
const clientId =
  configuredClientId && /^\d+$/.test(configuredClientId)
    ? configuredClientId
    : "647244885203877901";
if (configuredClientId && clientId !== configuredClientId) {
  console.error(
    "Ignoring invalid DISCORD_CLIENT_ID; using the project's default application ID.",
  );
}
const rpc = discordRichPresence(clientId);
rpc.on("error", (error) => {
  console.error("Discord Rich Presence connection failed:", error.message);
});
const gameData = require("./games");

ipcMain.on("renderer-require", (event, moduleName) => {
  if (moduleName === "../games.json") event.returnValue = gameData;
  else if (moduleName === "../package.json")
    event.returnValue = { version: app.getVersion() };
});

// For the love of god please let there be a better way of handling this
if (require("./installer-events").handleSquirrelEvent(app)) throw false;

let window;

// Used to create the window
function createWindow() {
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
  window.loadFile("public/index.html");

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
  idle = clicks;
  setIdle();
});

// Sets the presence to idle
function setIdle() {
  if (idle === 16) {
    return rpc.updatePresence({
      details: "Yoshi's Fucking Island",
      state: "ccomign This Sprign",
      largeImageKey: "yfi",
      largeImageText: "he's sitting there..",
    });
  }
  rpc.updatePresence({
    details: "Home",
    state: "Idle",
    largeImageKey: "switch",
    largeImageText: "Home",
  });
}

// Finds the game image and sets the presence
function setRPC() {
  const selectedGame = gameData.find((game) => game.name === name);
  img = selectedGame ? selectedGame.img : "switch";

  rpc.updatePresence({
    details: name === "Custom" ? customName : name,
    state: desc,
    largeImageKey: img,
    largeImageText: name,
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
