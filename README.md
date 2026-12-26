# Nintendo Switch Discord Status

A moderately okay solution to display what you're playing on Nintendo Switch using Rich Presence on Discord. Thanks to [Da532](https://github.com/Da532), [Nora](https://github.com/UnicorNora), and [karei](https://github.com/kareigu) for making huge contributions to this project. ✌️

## Introduction

"Nintendo Switch Discord Status" is a somewhat competent fork of ['NS-RPC' (Nintendo Nintendo Switch Discord Status)](https://github.com/Da532/NS-RPC), an Electron app for Windows, Linux, and macOS that allows Switch users to display
the game they're currently playing as their Discord status with Rich Presence.

## Project background

This project is based on [Nintendo-Switch-Discord-Status](https://github.com/hobby-grade/Nintendo-Switch-Discord-Status), originally created by [hobby-grade](https://github.com/hobby-grade) and its contributors. The original repository had not been updated for some time before it was archived.

I maintain this fork as an unofficial continuation of that work: to keep the app working in my environment and to improve and extend it to suit my needs. One planned improvement is to migrate the UI from Svelte to React. The original project and its authors remain credited; see the [original repository's contributor history](https://github.com/hobby-grade/Nintendo-Switch-Discord-Status/graphs/contributors).

### Latest update — 2026-12-26 20:05:23 AEDT

Refreshed the app's dependencies and Svelte 5 renderer, added a restricted Electron preload bridge, and fixed the game selector for `svelte-select` v6. Migrating the UI from Svelte to React remains a future plan.

![Nintendo Switch Discord Status Screenshot](https://i.imgur.com/khhKXvY.png)

### With Nintendo Switch Discord Status you can...

- Show off to non-Switch owners that you are a Nintendo Switch owner across all of Discord.
- Select from a currently-limited-by-discord list of games to show off.
- Set a custom status message to let everyone know exactly what you're doing in-game.
- Experience my absolutely disgusting attempt at re-designing a user interface.

### Missing a game?

Open an issue on this page and I'll add it as quickly as I can. Thanks to [karei](https://github.com/kareigu) for the ability to type in custom games that use the default 'Home' image.

### Problems:

I have been noticing that new releases of the application seem to require a restart of the Discord application, I am not sure why this started happening, but if you notice that art assets aren't loading, try restarting both applications.

As of right now, I do not know of a way to have more than 300 art assets stored by Discord in order to display artwork for all of the games that are available on the Nintendo Switch. I have not added 300 games to the list yet, but I will attempt to find a way around this limitation in the meantime. The temporary solution is to keep the list updated with the 300 most popular/recent games.

Alternatively, the 300 game limit can be exceeded by using generic artwork for any game outside of the 300. The rich presence would then display the title and status of the game, just without the custom game artwork. I can foresee using the generic 'Home' artwork in this case.

If you'd like to leave any suggestions or ideas about this problem, please open an issue on this repo.

I am also attempting to correct the UI errors.

I am planning to instead hardcode all the gamelist or picture is to use some kind of db instead.

## Prerequisites

All you need is a high tolerance for bad UI and the [Discord App](https://discordapp.com) installed to the same machine.

## Installation

If you're looking for convenience, you'll find already built copies of Nintendo Switch Discord Status for
Linux, macOS, and Windows [here](https://github.com/hobby-grade/Nintendo-Switch-Discord-Status/releases). You will need to install the Windows version of the application, and optionally the macOS version of the application. With both of these OSes you will encounter SmartScreen / Gatekeeper. You will need to allow the application through these obstacles to use it.

## Building From source

Building from source is also possible if you don't value your time.

Required packages: [Node.js](https://nodejs.org/).

1. Once Node.js is installed, git clone or download and extract the source files to your chosen directory.
2. Open a terminal window in that directory.
3. To install the application's required dependencies, use the command `npm install`.
4. Start the app with `npm start`. It uses the project's shared Discord Application ID by default.

To use a different Discord application, set its **Application ID** as `DISCORD_CLIENT_ID` before starting the app. This is a public identifier, not a client secret:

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

The optional `DISCORD_CLIENT_ID` override also works with packaged builds. The app uses Discord's native IPC transport on Windows and macOS. On Linux, it searches the user runtime directory and its nested directories for Discord's IPC socket, covering common packaged installations such as Snap and Flatpak.

## Need Help?

Open an issue on this page and I'll get back to you as soon as possible!
