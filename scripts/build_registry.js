const fs = require('fs');
const path = require('path');

const PACKS_DIR = path.join(__dirname, '../packs');
const REGISTRY_FILE = path.join(__dirname, '../registry.json');
const REPO_OWNER = 'owner'; // Replace with actual GitHub owner
const REPO_NAME = 'wordrop-packs';

function buildRegistry() {
    const registry = {
        packs: []
    };

    if (!fs.existsSync(PACKS_DIR)) {
        console.error('Packs directory not found!');
        return;
    }

    const packs = fs.readdirSync(PACKS_DIR, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name);

    for (const packId of packs) {
        const packDir = path.join(PACKS_DIR, packId);
        const manifestPath = path.join(packDir, 'manifest.json');
        const dataPath = path.join(packDir, 'data.wordrop');

        if (!fs.existsSync(manifestPath) || !fs.existsSync(dataPath)) {
            console.warn(`Skipping ${packId}: missing manifest.json or data.wordrop`);
            continue;
        }

        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        const stats = fs.statSync(dataPath);
        
        // Count data lines
        const dataContent = fs.readFileSync(dataPath, 'utf8');
        const lines = dataContent.split('\n');
        
        // Exclude empty lines and metadata comments
        const dataLines = lines.filter(line => line.trim().length > 0 && !line.startsWith('#'));
        
        // Subtract 1 for CSV header
        const wordCount = Math.max(0, dataLines.length - 1);

        const packEntry = {
            id: packId,
            ...manifest,
            wordCount: wordCount,
            sizeBytes: stats.size,
            downloadURL: `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/main/packs/${packId}/data.wordrop`
        };

        registry.packs.push(packEntry);
    }

    fs.writeFileSync(REGISTRY_FILE, JSON.stringify(registry, null, 2));
    console.log(`Generated registry.json with ${registry.packs.length} packs.`);
}

buildRegistry();
