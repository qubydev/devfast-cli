import fs from 'fs-extra';
import chalk from 'chalk';

export function isValidProjectPath(input: string): boolean {
    return /^[a-z0-9-./\\]+$/.test(input);
}

export function isValidFolderName(name: string): boolean {
    return /^[a-z0-9-]+$/.test(name);
}

export function isDirEmpty(path: string): boolean {
    return !fs.existsSync(path) || fs.readdirSync(path).length === 0;
}

export function formatMessage(message: string, data: { APP_NAME: string; RELATIVE_PATH: string }): string {
    // 1. Replace Placeholders
    let formatted = message
        .replace(/{{APP_NAME}}/g, data.APP_NAME)
        .replace(/{{RELATIVE_PATH}}/g, data.RELATIVE_PATH);

    // 2. Replace [color] tags using Regex
    // Matches [colorName]content[/colorName]
    const colorRegex = /\[(\w+)\]([\s\S]*?)\[\/\1\]/g;

    return formatted.replace(colorRegex, (_, color, content) => {
        const chalkMethod = (chalk as any)[color];
        return typeof chalkMethod === 'function' ? chalkMethod(content) : content;
    });
}

export function formatGithubURLForDegit(url: string): string {
    // Remove .git if present
    let cleanUrl = url.replace(/\.git$/, '');

    // Extract optional branch from /tree/branch
    const treeMatch = cleanUrl.match(/https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/tree\/([\w./-]+)/);
    if (treeMatch) {
        const repo = treeMatch[1];      // user/repo
        const branch = treeMatch[2];    // branch
        return `${repo}#${branch}`;     // degit format
    }

    // Remove https://github.com/ prefix
    const match = cleanUrl.match(/https:\/\/github\.com\/([\w.-]+\/[\w.-]+)/);
    if (match) {
        return match[1]; // just user/repo
    }

    throw new Error('Invalid GitHub URL for degit');
}