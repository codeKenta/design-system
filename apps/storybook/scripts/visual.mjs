// Runs the Playwright visual tests against a browser inside the official Playwright Docker image,
// so screenshots render identically on every machine. Extra arguments are passed to
// `playwright test`, e.g. `pnpm test:visual --update-snapshots`.
import { execFileSync, spawnSync } from 'node:child_process';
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

// Docker's port forwarding accepts TCP connections before the server inside the container is
// listening, so wait for the server's own "Listening on" log line rather than an open port.
async function waitForServer() {
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    const logs = spawnSync('docker', ['logs', container], { encoding: 'utf8' });
    if (`${logs.stdout}${logs.stderr}`.includes('Listening on')) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('Playwright server in Docker did not start within 2 minutes');
}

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
  await waitForServer();
  status =
    spawnSync('playwright', ['test', ...process.argv.slice(2)], {
      stdio: 'inherit',
      env: { ...process.env, DS_PW_WS_ENDPOINT: `ws://127.0.0.1:${port}/` },
    }).status ?? 1;
} finally {
  docker(['stop', container], { stdio: 'ignore' });
}
process.exit(status);
