/* oxlint-disable typescript/no-require-imports -- Passenger loads CommonJS. */
const { existsSync } = require('node:fs');
const { join } = require('node:path');

const envFile = join(__dirname, '.env.local');
if (existsSync(envFile)) process.loadEnvFile(envFile);

// Passenger loads a CommonJS startup file, then attaches to the Vinext server.
import('./runtime/server.js').catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
