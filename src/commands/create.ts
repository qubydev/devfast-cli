import prompts from 'prompts';
import path from 'path';
import chalk from 'chalk';
import ora from 'ora';
import degit from 'degit';
import { fetchTemplate } from '../api.js';
import {
  isValidProjectPath,
  isValidFolderName,
  isDirEmpty,
  formatMessage,
  formatGithubURLForDegit,
} from '../utils.js';

// ── Helpers ────────────────────────────────────────────────────────────────────

const confirmDirHandler = (dirPath: string): void => {
  if (!dirPath) {
    console.error(chalk.red('Directory path is required.'));
    process.exit(1);
  }

  if (!isDirEmpty(dirPath)) {
    throw new Error(
      `Directory "${dirPath}" is not empty. Please choose an empty directory or remove existing files.`
    );
  }
};

const cloneHandler = async (githubURL: string, targetDir: string): Promise<void> => {
  if (!githubURL) {
    console.error(chalk.red('GitHub URL is required to clone the template.'));
    process.exit(1);
  }

  const formattedURL = formatGithubURLForDegit(githubURL);
  const emitter = degit(formattedURL, { force: true });
  await emitter.clone(targetDir);
};

// ── Main action ────────────────────────────────────────────────────────────────

export async function createAction(templateId: string): Promise<void> {
  const spinner = ora('Getting template...').start();

  try {
    // 1. Fetch template metadata
    const template = await fetchTemplate(templateId);

    if (template.error) {
      spinner.fail(chalk.red(template.message || template.error));
      process.exit(1);
    }

    // 2. Stop spinner BEFORE prompting — active spinners corrupt TTY prompt rendering
    spinner.stop();

    const response = await prompts(
      {
        type: 'text',
        name: 'projectPath',
        message: 'Project name:',
        initial: templateId,
        validate: (val: string) => {
          if (!isValidProjectPath(val)) return 'Invalid characters in path';
          if (val === '.') return true;

          const folderName = path.basename(path.resolve(process.cwd(), val));
          return isValidFolderName(folderName)
            ? true
            : 'Folder name must be lowercase letters, numbers, and dashes only';
        },
      },
      {
        // Treat Ctrl+C as a clean cancellation rather than an unhandled rejection
        onCancel: () => {
          console.log(chalk.yellow('\nCancelled.'));
          process.exit(0);
        },
      }
    );

    // prompts returns an empty object on cancellation (belt-and-suspenders guard)
    if (!response.projectPath) {
      console.log(chalk.yellow('No project path provided. Exiting.'));
      process.exit(0);
    }

    // 3. Resolve paths
    const targetDir = path.resolve(process.cwd(), response.projectPath);
    confirmDirHandler(targetDir);

    const relativePath = path.relative(process.cwd(), targetDir) || '.';
    const appName =
      response.projectPath === '.' ? path.basename(process.cwd()) : path.basename(targetDir);

    // 4. Resume spinner for the cloning step
    console.log(chalk.green(`\n🚀 Setting up ${appName} with devfast...`));
    spinner.start('Cloning template...');

    await cloneHandler(template.githubURL, targetDir);

    spinner.stop();

    // 5. Post-setup instructions
    if (template.nextSteps) {
      console.log(formatMessage(template.nextSteps, { APP_NAME: appName, RELATIVE_PATH: relativePath }));
    }

    process.exit(0);
  } catch (err) {
    spinner.fail(chalk.red('Setup failed.'));
    console.error(
      chalk.red(err instanceof Error ? err.message : 'An unexpected error has occurred.')
    );
    process.exit(1);
  }
}