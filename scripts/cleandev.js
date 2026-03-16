import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = process.cwd();

// Helper to remove a folder recursively
function removeFolderRecursive(folderPath) {
    if (fs.existsSync(folderPath)) {
        fs.rmSync(folderPath, { recursive: true, force: true });
        console.log(`Removed: ${folderPath}`);
    }
}

// 1️⃣ Remove all play*/ folders in project root
const dirs = fs.readdirSync(rootDir, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory() && /^play/.test(dirent.name));

dirs.forEach(dirent => {
    const folderPath = path.join(rootDir, dirent.name);
    removeFolderRecursive(folderPath);
});

// 2️⃣ Remove /playground folder if it exists
const playgroundPath = path.join(rootDir, 'playground');
removeFolderRecursive(playgroundPath);

console.log('✅ Cleandev finished!');