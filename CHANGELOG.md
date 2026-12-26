# Changelog

This log separates the inherited upstream project from local changes. The initial
baseline is upstream commit `acaccb1` from `hobby-grade/Nintendo-Switch-Discord-Status`;
its original features are not attributed to local contributors here.

## Existing local change

### Commit `3ef1e87` — Mekdie

- Added Linux Discord IPC socket discovery, including nested runtime directories
  used by packaged Discord installations.
- Added the `DISCORD_CLIENT_ID` override.

These changes predate the dependency and renderer maintenance below.

## Unreleased — local maintenance (2026-12-26 20:05:23 AEDT)

### Dependencies and security

- Replaced deprecated `electron-packager` and `rollup-plugin-terser` with
  `@electron/packager` and `@rollup/plugin-terser`; removed unused updater and
  lint dependencies.
- Upgraded Electron, Svelte, Rollup, and related build packages; moved
  `svelte-select` to its Svelte 5-compatible major version.
- Pinned `tar` 8.2.1 for `node-gyp`. `electron-builder` uses patched
  `27.0.0-alpha.18` because the available stable release remained affected by
  audit advisories.
- Added a Node.js `>=22.12.0` engine requirement.
- The initial dependency audit reported 49 advisories (3 critical, 33 high,
  6 moderate, and 7 low); the final npm and Yarn audits reported zero.

### Renderer and Electron startup

- Replaced the Svelte renderer with React and TypeScript, preserving the game,
  status, idle, and About flows and keeping the searchable game selector.
- Updated renderer and packaging commands to type-check and build the React UI.
- Migrated the Svelte entry point and components to Svelte 5 mounting and
  runes APIs.
- Updated `svelte-select` v6 configuration so game names display and selection
  works with the upgraded component API.
- Added a restricted preload bridge for the renderer's existing
  `window.require(...)` calls, with Node integration disabled and context
  isolation enabled. This fixes the blank screen on Electron 45 without
  exposing unrestricted Node APIs to page scripts.

### Documentation

- Documented the original project's authorship and archived status, the purpose
  of this continuation, and (at the time) the planned Svelte-to-React migration.
- Added a timestamped summary of the current maintenance update to the README.

### Verification and notes

- Verified clean `npm ci`, `npm audit`, `yarn audit`, the Svelte build, and
  Linux packaging with both packagers before the React migration.
- A full Yarn install could not fetch the existing SSH Git dependency
  `discordjs/rpc` because host-key verification failed in the build environment.
- The former Svelte Select and Rollup build emitted non-fatal compiler/bundler
  warnings.
