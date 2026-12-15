import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const rootDir = process.cwd();
const backendDir = path.join(rootDir, 'backend');
const frontendDir = path.join(rootDir, 'frontend');

const isWin = process.platform === 'win32';
const venvPython = isWin
  ? path.join(backendDir, '.venv', 'Scripts', 'python.exe')
  : path.join(backendDir, '.venv', 'bin', 'python');

const pythonBin = existsSync(venvPython) ? venvPython : 'python';

function prefixStream(stream, label, colorCode) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim()) {
        console.log(`\x1b[${colorCode}m[${label}]\x1b[0m ${line}`);
      }
    }
  });
}

console.log('Ensuring database migrations are up to date...');
const migrate = spawnSync(pythonBin, ['-m', 'alembic', 'upgrade', 'head'], {
  cwd: backendDir,
  stdio: 'inherit',
});
if (migrate.status !== 0) {
  console.error('Alembic migration failed. Check DATABASE_URL in backend/.env');
  process.exit(migrate.status ?? 1);
}

console.log('Starting NagrikSetu (Backend + Frontend)...');

const backend = spawn(
  pythonBin,
  ['-m', 'uvicorn', 'app.main:app', '--reload', '--host', '0.0.0.0', '--port', '8000'],
  { cwd: backendDir, stdio: ['ignore', 'pipe', 'pipe'] }
);

const frontend = spawn(
  isWin ? 'cmd.exe' : 'npm',
  isWin ? ['/c', 'npm', 'run', 'dev'] : ['run', 'dev'],
  { cwd: frontendDir, stdio: ['ignore', 'pipe', 'pipe'] }
);

prefixStream(backend.stdout, 'backend', '35');
prefixStream(backend.stderr, 'backend', '35');
prefixStream(frontend.stdout, 'frontend', '36');
prefixStream(frontend.stderr, 'frontend', '36');

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  backend.kill('SIGINT');
  frontend.kill('SIGINT');
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

backend.on('exit', (code) => {
  if (!shuttingDown) {
    console.error(`Backend exited with code ${code ?? 1}`);
    shutdown(code ?? 1);
  }
});

frontend.on('exit', (code) => {
  if (!shuttingDown) {
    console.error(`Frontend exited with code ${code ?? 1}`);
    shutdown(code ?? 1);
  }
});
