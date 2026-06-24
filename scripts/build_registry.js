const fs = require('fs');
const path = require('path');

const PACKS_DIR = path.join(__dirname, '../packs');
const REGISTRY_OUT = path.join(__dirname, '../registry.json');
const OWNER = process.env.GITHUB_REPOSITORY_OWNER || 'owner'; // Uses GitHub Action env or defaults to 'owner'
const REPO = process.env.GITHUB_REPOSITORY ? process.env.GITHUB_REPOSITORY.split('/')[1] : 'wordrop-packs';

function buildRegistry() {
    const registry = {
        schemaVersion: 1,
        updatedAt: new Date().toISOString(),
        packs: []
    };

    if (!fs.existsSync(PACKS_DIR)) {
        console.error("No packs directory found at " + PACKS_DIR);
        process.exit(1);
    }

    const packDirs = fs.readdirSync(PACKS_DIR, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name);

    for (const packId of packDirs) {
        const packPath = path.join(PACKS_DIR, packId);
        const manifestPath = path.join(packPath, 'manifest.json');
        const dataPath = path.join(packPath, 'data.wordrop');

        if (!fs.existsSync(manifestPath)) {
            console.warn(`Skipping ${packId}: missing manifest.json`);
            continue;
        }

        if (!fs.existsSync(dataPath)) {
            console.warn(`Skipping ${packId}: missing data.wordrop`);
            continue;
        }

        try {
            // Parse manifest
            const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

            // Calculate size
            const stats = fs.statSync(dataPath);
            const sizeBytes = stats.size;

            // Calculate word count
            const content = fs.readFileSync(dataPath, 'utf8');
            const lines = content.split('\n').filter(line => {
                const trimmed = line.trim();
                return trimmed.length > 0 && !trimmed.startsWith('#');
            });
            // Subtract 1 for the CSV header row
            const wordCount = Math.max(0, lines.length - 1);

            // Build pack info
            const packInfo = {
                id: packId,
                name: manifest.name,
                description: manifest.description || "",
                languagePair: manifest.languagePair,
                version: manifest.version || 1,
                tags: manifest.tags || [],
                categories: manifest.categories || [],
                wordCount: wordCount,
                sizeBytes: sizeBytes,
                downloadURL: `https://raw.githubusercontent.com/${OWNER}/${REPO}/master/packs/${packId}/data.wordrop`
            };

            registry.packs.push(packInfo);
            console.log(`Processed: ${packId} (${wordCount} words)`);
        } catch (err) {
            console.error(`Failed to process ${packId}:`, err);
        }
    }

    fs.writeFileSync(REGISTRY_OUT, JSON.stringify(registry, null, 2));
    console.log(`\nRegistry built successfully with ${registry.packs.length} packs.`);
    console.log(`Output: ${REGISTRY_OUT}`);
}

buildRegistry();
