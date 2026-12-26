interface Game {
  name: string;
  img: string;
}

interface CatalogueGame {
  name: string;
  imageUrl?: string;
}

interface CatalogueResult {
  games: CatalogueGame[];
  error: string | null;
}

interface Window {
  require(moduleName: "electron"): {
    ipcRenderer: {
      send(channel: "game", game: string, status: string, customGame: string): void;
      send(channel: "idle", clicks: number): void;
      invoke(channel: "game-catalogue"): Promise<CatalogueResult>;
    };
  };
  require(moduleName: "../games.json"): Game[];
  require(moduleName: "../package.json"): { version: string };
}
