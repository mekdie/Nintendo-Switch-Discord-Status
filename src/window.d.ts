interface Game {
  name: string;
  img: string;
}

interface Window {
  require(moduleName: "electron"): {
    ipcRenderer: {
      send(channel: "game", game: string, status: string, customGame: string): void;
      send(channel: "idle", clicks: number): void;
    };
  };
  require(moduleName: "../games.json"): Game[];
  require(moduleName: "../package.json"): { version: string };
}
