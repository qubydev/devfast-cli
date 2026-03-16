#!/usr/bin/env node
import { Command } from 'commander';
import { createAction } from '../src/commands/create.js';

const program = new Command();

program
    .name('devfast')
    .description('CLI to scaffold projects from devfast')
    .version('1.0.0');

program
    .command('create <template-id>')
    .action(createAction);

program.parse(process.argv);