import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, '..');
const stagingEnvPath = path.join(backendDir, '.env.staging');

if (!fs.existsSync(stagingEnvPath)) {
  console.error('[STAGING GUARD] BLOCKED: backend/.env.staging is missing. Refusing to fall back to .env.');
  process.exit(1);
}

const raw = fs.readFileSync(stagingEnvPath, 'utf8');
const envVars = {};
for (const line of raw.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const eqIdx = trimmed.indexOf('=');
  if (eqIdx <= 0) continue;
  const key = trimmed.slice(0, eqIdx).trim();
  let val = trimmed.slice(eqIdx + 1).trim();
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    val = val.slice(1, -1);
  }
  envVars[key] = val;
}

const dbUrl = envVars.DATABASE_URL || '';
const dbMatch = dbUrl.match(/^mongodb(?:\+srv)?:\/\/(?:[^@]+@)?([^/?]+)\/([^/?]+)/i);
const host = dbMatch ? dbMatch[1] : 'UNKNOWN';
const dbName = dbMatch ? dbMatch[2] : '';

if (dbName !== 'skillority_staging') {
  console.error(
    `[STAGING GUARD] BLOCKED: Expected database "skillority_staging", got "${dbName || 'NONE'}". Refusing to run against shared/production database.`
  );
  process.exit(1);
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('[STAGING GUARD] Usage: node scripts/run-staging.mjs <command> [args...]');
  process.exit(1);
}

console.log(`[STAGING GUARD] Verified isolated target: db="${dbName}" host="${host}"`);

const [cmd, ...cmdArgs] = args;
const result = spawnSync(cmd, cmdArgs, {
  cwd: backendDir,
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: {
    ...process.env,
    ...envVars,
    STAGING_ISOLATED: 'true',
  },
});

process.exit(result.status ?? 1);
