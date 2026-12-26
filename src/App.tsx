import { useEffect, useMemo, useState, type FormEvent } from "react";
import Select, { type StylesConfig } from "react-select";
import About from "./About";

interface Game {
  name: string;
  img: string;
}

interface GameOption {
  value: string;
  label: string;
  imageUrl?: string;
  isCatalogue?: boolean;
}

const gameData = window.require("../games.json");
const { ipcRenderer } = window.require("electron");
const homeGame = gameData.find((game) => game.name === "Home");
const customGame = gameData.find((game) => game.name === "Custom");

if (!homeGame || !customGame) {
  throw new Error('games.json must include "Home" and "Custom" entries.');
}

const homeGameName = homeGame.name;

const games: Game[] = [
  homeGame,
  customGame,
  ...gameData.filter((game) => game.name !== "Home" && game.name !== "Custom"),
];

const curatedGameOptions: GameOption[] = games.map(({ name }) => ({
  value: name,
  label: name,
}));
const curatedNames = new Set(
  curatedGameOptions.map(({ label }) => label.replace(/[™®©]/g, "").trim().toLocaleLowerCase()),
);

const gameSelectStyles: StylesConfig<GameOption, false> = {
  container: (base) => ({ ...base, width: "20rem", maxWidth: "100%" }),
  control: (base, state) => ({
    ...base,
    border: "1px solid #e60012",
    boxShadow: state.isFocused ? "0 0 0 1px #e60012" : "none",
    "&:hover": { borderColor: "#e60012" },
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#e60012"
      : state.isFocused
        ? "#ff9fa7"
        : "white",
    color: state.isSelected ? "white" : "#000",
  }),
};

export default function App() {
  const version = window.require("../package.json").version;
  const [selectedGame, setSelectedGame] = useState(homeGameName);
  const [statusMessage, setStatusMessage] = useState("");
  const [customGameName, setCustomGameName] = useState("");
  const [clicks, setClicks] = useState(0);
  const [showAbout, setShowAbout] = useState(false);
  const [catalogueGames, setCatalogueGames] = useState<CatalogueGame[]>([]);
  const [catalogueMessage, setCatalogueMessage] = useState("Loading game catalogue...");

  useEffect(() => {
    let cancelled = false;

    ipcRenderer.invoke("game-catalogue").then((result) => {
      if (cancelled) return;
      setCatalogueGames(result.games);
      setCatalogueMessage(
        result.error
          ?? `Game catalogue loaded (${result.games.length.toLocaleString()} games).`,
      );
    }).catch((error: unknown) => {
      console.error("Could not load local game catalogue:", error);
      if (!cancelled) {
        setCatalogueMessage("Game catalogue unavailable; showing the built-in game list.");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [ipcRenderer]);

  const gameOptions = useMemo<GameOption[]>(() => [
      ...curatedGameOptions,
      ...catalogueGames
        .filter(({ name }) => !curatedNames.has(name.replace(/[™®©]/g, "").trim().toLocaleLowerCase()))
        .map(({ name, imageUrl }) => ({
          value: name,
          label: name,
          imageUrl,
          isCatalogue: true,
        })),
    ], [catalogueGames]);

  function submitGame(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ipcRenderer.send("game", selectedGame, statusMessage, customGameName);
  }

  function setIdle() {
    const nextClicks = clicks + 1;
    setClicks(nextClicks);
    ipcRenderer.send("idle", nextClicks);
  }

  return (
    <main>
      <header>
        <h1>
          <span className="fab fa-nintendo-switch" aria-hidden="true" /> Nintendo
          Switch
          <br />
          Discord Status
        </h1>
        <p>v{version}</p>
      </header>

      {showAbout && (
        <>
          <div className="aboutModalCover" onClick={() => setShowAbout(false)} />
          <div className="aboutModal" role="dialog" aria-modal="true" aria-label="About">
            <About onClose={() => setShowAbout(false)} />
          </div>
        </>
      )}

      <div className="container">
        <form onSubmit={submitGame}>
          <h2>Game</h2>
          <div className="spacer" />
          <div className="gameSelect">
            <Select<GameOption>
              inputId="game"
              options={gameOptions}
              value={gameOptions.find((game) => game.value === selectedGame)}
              filterOption={(option, inputValue) => {
                const query = inputValue.trim().toLocaleLowerCase();
                if (option.data.isCatalogue && query.length < 2) return false;
                return option.label.toLocaleLowerCase().includes(query);
              }}
              formatOptionLabel={(option) => (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  {option.imageUrl && (
                    <img
                      src={option.imageUrl}
                      alt=""
                      width={32}
                      height={32}
                      loading="lazy"
                      style={{ objectFit: "contain", borderRadius: 4 }}
                    />
                  )}
                  {option.label}
                </span>
              )}
              onChange={(selection) => {
                if (selection) setSelectedGame(selection.value);
              }}
              isClearable={false}
              styles={gameSelectStyles}
            />
          </div>
          <p role="status">{catalogueMessage}</p>
          {selectedGame === "Custom" && (
            <input
              className="input is-danger customName"
              type="text"
              value={customGameName}
              onChange={(event) => setCustomGameName(event.target.value)}
              placeholder="Game's name"
            />
          )}
          <div className="spacer" />
          <h2>Status</h2>
          <div className="spacer" />
          <input
            className="input is-danger"
            type="text"
            id="status"
            placeholder="Online, Karting with friends, etc."
            value={statusMessage}
            onChange={(event) => setStatusMessage(event.target.value)}
          />
          <div className="spacer" />
          <input className="button is-danger" type="submit" value="Submit" />
        </form>

        <div className="lilSpacer" />
        <button className="button is-warning" id="idle" onClick={setIdle}>
          Idle
        </button>
        <div className="bigSpacer" />
        <button
          className="aboutButton"
          type="button"
          onClick={() => setShowAbout(true)}
        >
          About
        </button>
      </div>
    </main>
  );
}
