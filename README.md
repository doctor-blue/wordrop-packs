# Wordrop Online Library Repository

This repository serves as the backend/CDN for the Wordrop Online Library feature. It contains various word packs and automatically generates a `registry.json` via GitHub Actions on every push to the `main` branch.

## Directory Structure

- `packs/`: Contains all word packs. Each folder is a pack, identified by its folder name.
- `scripts/`: Contains the build script `build_registry.js` to compile the registry.
- `.github/workflows/`: CI/CD to automatically build and release the `registry.json`.

## How to add a new pack

1. Create a new folder in `packs/` with a unique ID (e.g., `vi-en-slang`).
2. Add a `manifest.json` for metadata.
3. Add a `data.wordrop` for the words list.
4. Commit and push to `main`.
