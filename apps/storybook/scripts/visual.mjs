// Runs the Playwright visual tests against a browser inside the official Playwright Docker image,
// so screenshots render identically on every machine. Extra arguments are passed to
// `playwright test`, e.g. `pnpm test:visual --update-snapshots`.
import { execFileSync, spawnSync } from 'node:child_process';
import { createConnection } from 'node:net';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const version = JSON.parse(
  readFileSync(require.resolve('@playwright/test/package.json'), 'utf8'),
).version;
const image = `mcr.microsoft.com/playwright:v${version}-noble`;
const container = 'ds-visual-playwright';
const port = 3333;

function docker(args, options = {}) {
  return execFileSync('docker', args, { stdio: 'inherit', ...options });
}

try {
  execFileSync('docker', ['info'], { stdio: 'ignore' });
} catch {
  console.error('Docker is not running. Visual tests need it so baselines match across machines.');
  process.exit(1);
}

const waitForPort = () =>
  new Promise((resolve, reject) => {
    const deadline = Date.now() + 60_000;
    const attempt = () => {
      const socket = createConnection(port, '127.0.0.1');
      socket.once('connect', () => (socket.end(), resolve()));
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() > deadline) reject(new Error('Playwright server did not start'));
        else setTimeout(attempt, 500);
      });
    };
    attempt();
  });

docker(['rm', '-f', container], { stdio: 'ignore' });
docker([
  'run',
  '-d',
  '--rm',
  '--name',
  container,
  '--init',
  '-p',
  `127.0.0.1:${port}:${port}`,
  '--add-host=host.docker.internal:host-gateway',
  '--workdir',
  '/home/pwuser',
  '--user',
  'pwuser',
  image,
  '/bin/sh',
  '-c',
  `npx -y playwright@${version} run-server --port ${port} --host 0.0.0.0`,
]);

let status = 1;
try {
  await waitForPort();
  status =
    spawnSync('playwright', ['test', ...process.argv.slice(2)], {
      stdio: 'inherit',
      env: { ...process.env, DS_PW_WS_ENDPOINT: `ws://127.0.0.1:${port}/` },
    }).status ?? 1;
} finally {
  docker(['stop', container], { stdio: 'ignore' });
}
process.exit(status);
