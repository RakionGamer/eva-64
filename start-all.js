// start-all.js
// Script de arranque concurrente para Backend Express y Frontend Vite

import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('================================================================');
console.log('       INICIANDO SISTEMA EVA 64 (ARQUITECTURAS DE 64 BITS)      ');
console.log('================================================================\n');

// 1. Iniciar Backend
const backend = spawn('node', ['backend/server.js'], {
  stdio: 'inherit',
  shell: true
});

// 2. Iniciar Frontend Vite
const frontend = spawn('npm', ['run', 'dev', '--prefix', 'frontend'], {
  stdio: 'inherit',
  shell: true
});

const cleanup = () => {
  console.log('\n[EVA64] Apagando servicios...');
  backend.kill();
  frontend.kill();
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
