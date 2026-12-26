const fs = require("fs");
const path = require("path");

const sourcePath = path.join(__dirname, "games-db-uncompressed.json");
const outputPath = path.join(__dirname, "..", "games-catalogue.json");
const imageHost = "img-eshop.cdn.nintendo.net";

function safeImageUrl(value) {
    if (typeof value !== "string") return;

    try {
        const url = new URL(value);
        if (
            url.protocol === "https:"
            && url.hostname === imageHost
            && !url.port
            && !url.username
            && !url.password
        ) {
            return url.href;
        }
    } catch {
        return;
    }
}

async function main() {
    const database = JSON.parse(await fs.promises.readFile(sourcePath, "utf8"));
    if (!database || typeof database !== "object" || Array.isArray(database)) {
        throw new Error("The source game database has an invalid format.");
    }

    const gamesByName = new Map();
    for (const entry of Object.values(database)) {
        if (!entry || typeof entry !== "object" || entry.isDemo === true) continue;

        const name = typeof entry.name === "string"
            ? entry.name
                .replace(/[™®©]/g, "")
                .replace(/[\u0000-\u001f\u007f]/g, " ")
                .replace(/\s+/g, " ")
                .trim()
            : "";
        if (!name || name.length > 200) continue;

        const key = name.toLocaleLowerCase();
        const existing = gamesByName.get(key);
        const imageUrl = safeImageUrl(entry.iconUrl);
        if (!existing) {
            gamesByName.set(key, imageUrl ? { name, imageUrl } : { name });
        } else if (!existing.imageUrl && imageUrl) {
            existing.imageUrl = imageUrl;
        }
    }

    const games = [...gamesByName.values()].sort((a, b) => a.name.localeCompare(b.name));
    if (games.length === 0) {
        throw new Error("The source game database contained no usable titles.");
    }

    await fs.promises.writeFile(outputPath, JSON.stringify(games), "utf8");
    const { size } = await fs.promises.stat(outputPath);
    console.log(`Wrote ${games.length.toLocaleString()} games to ${outputPath} (${(size / 1024 / 1024).toFixed(2)} MiB).`);
}

main().catch(error => {
    console.error("Could not build compact game catalogue:", error.message);
    process.exitCode = 1;
});
