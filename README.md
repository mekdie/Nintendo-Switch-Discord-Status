# Nintendo Switch Discord Status

An Electron desktop app that shows what you're playing on your Nintendo Switch or Nintendo Switch 2 as Discord Rich Presence.

Built on the work of [Da532](https://github.com/Da532), [Nora](https://github.com/UnicorNora), [karei](https://github.com/kareigu), and the original [hobby-grade](https://github.com/hobby-grade) project.

## Introduction

Nintendo Switch Discord Status is a cross-platform Electron app for Windows, Linux, and macOS. It lets you select a game and status for display in your Discord activity.

## Features

- Show your selected Nintendo Switch game in Discord.
- Choose from a searchable list of games.
- Set a custom status message.
- Enter a custom game name.
- Set a separate idle status.

## Latest update — 2026-12-26

The renderer is now built with React and TypeScript. The Electron main process and restricted preload bridge remain in place, along with searchable game selection and the game, status, idle, and About controls.

![Nintendo Switch Discord Status Screenshot](https://i.imgur.com/khhKXvY.png)

## Project background

This project continues [Nintendo-Switch-Discord-Status](https://github.com/hobby-grade/Nintendo-Switch-Discord-Status), originally created by [hobby-grade](https://github.com/hobby-grade) and its contributors. That repository was no longer maintained and has been archived.

I maintain this fork as an unofficial continuation, keeping the app functional and improving it for others. The original creators and contributors remain credited; see the [original repository's contributor history](https://github.com/hobby-grade/Nintendo-Switch-Discord-Status/graphs/contributors).

### Reason I started this

I started maintaining this fork so I could share my Nintendo Switch 2 activity on Discord, especially while playing _Hollow Knight: Silksong_ to show my statuses. In 2022, I previously used this app on a Windows PC to show _The Legend of Zelda: Breath of the Wild_ in my Discord status, but it stopped working on my Linux laptop, and the original project was no longer maintained.

I decided to maintain and improve the app myself so I could use it again, learn through open-source development, and make it available to others.

Kill two birds with one stone! One to learn, one to use it, why not?

## Missing a game?

The game picker supplements the built-in list with the compact `games-catalogue.json`, generated from the US English Nintendo Switch catalogue in `archive/games-db-uncompressed.json` from [blawar/titledb](https://github.com/blawar/titledb). The app reads only this compact file at launch; the archived source and generator are excluded from packaged builds.

To regenerate the compact catalogue after updating the source database, run:

```sh
npm run compact-catalogue
```

Entries include only game names and available Nintendo eShop icon URLs; titles without artwork are still listed.

Discord Rich Presence only displays artwork registered with the project's Discord application. Games without a matching registered asset will display the generic Switch image, even though their eShop artwork appears in the picker.

TODO: Instead of using the original application ID, update it to use my custom app instead to add more game easily.

## Prerequisites

- [Discord](https://discordapp.com) installed and running on the same machine.
- Node.js 22.12 or newer for building from source.

## Installation

Prebuilt releases for Linux, macOS, and Windows are available on [this fork's releases page](https://github.com/mekdie/Nintendo-Switch-Discord-Status/releases).

Windows may show Microsoft Defender SmartScreen, and macOS may show Gatekeeper; allow the application through the platform security prompt before running it.

## Building from source

1. Install Node.js.
2. Clone or download this repository.
3. Open a terminal in the project directory.
4. Install dependencies:

   ```sh
   npm install
   ```

5. Build the renderer and start the app:

   ```sh
   npm start
   ```

`npm start` uses the project's shared Discord application ID by default.

### Custom Discord application ID

To use a different Discord application, set its application ID with `DISCORD_CLIENT_ID`. This is a public identifier, not a client secret:

```sh
# Linux and macOS
DISCORD_CLIENT_ID=your-application-id npm start
```

```powershell
# Windows PowerShell
$env:DISCORD_CLIENT_ID="your-application-id"; npm start
```

```bat
:: Windows Command Prompt
set DISCORD_CLIENT_ID=your-application-id && npm start
```

The `DISCORD_CLIENT_ID` override also works with packaged builds. The app uses Discord's native IPC transport on Windows and macOS. On Linux, it searches the user runtime directory and nested directories for the Discord IPC socket, including common Snap and Flatpak layouts.

## Troubleshooting

If artwork does not appear, restart both Discord and Nintendo Switch Discord Status. If the problem continues, update Discord and verify that the app has permission to run and connect to Discord.

## Need help?

Open an [issue in this repository](https://github.com/mekdie/Nintendo-Switch-Discord-Status/issues) and include your operating system, app version, and a description of the problem.
