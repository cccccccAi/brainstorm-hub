import { execSync } from 'child_process';
import * as path from 'path';

const importScript = path.join(__dirname, '..', 'scripts', 'import.ts');

console.log('Running data import...');
execSync(`npx tsx ${importScript}`, { stdio: 'inherit' });
