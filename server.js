import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApi } from './server/api.js';
import { closeDb } from './server/db.js';

const root = fileURLToPath(new URL('./src/', import.meta.url));
const publicFolders = new Set(['assets', 'components', 'editor', 'services', 'styles', 'examples', 'pages']);
const publicPages = new Set(['entry.html', 'index.html', 'login.html', 'painel.html']);
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon',
};

export function createAppServer(options = {}) {
  return createServer(async (request, response) => {
    const reply = (status, message) => {
      response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end(request.method === 'HEAD' ? undefined : message);
    };
    response.setHeader('X-Content-Type-Options', 'nosniff');
    const [rawPath, rawQuery = ''] = request.url.split('#')[0].split('?');
    if (rawPath === '/api' || rawPath.startsWith('/api/') || rawPath.startsWith('/attachments/')) {
      await handleApi(request, response, rawPath, new URLSearchParams(rawQuery), options);
      return;
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.setHeader('Allow', 'GET, HEAD');
      reply(405, 'Método não permitido');
      return;
    }
    let pathname;
    try {
      pathname = decodeURIComponent(request.url.split(/[?#]/)[0]);
    } catch {
      reply(400, 'Endereço inválido');
      return;
    }
    if (!pathname.startsWith('/') || /[\\\0]/.test(pathname) || pathname.split('/').includes('..')) {
      reply(400, 'Endereço inválido');
      return;
    }
    const relativePath = pathname === '/' ? 'entry.html' : pathname.slice(1);
    const segments = relativePath.split('/');
    const extension = relativePath.slice(relativePath.lastIndexOf('.')).toLowerCase();
    const filename = resolve(root, relativePath);
    if ((!publicPages.has(relativePath) && !publicFolders.has(segments[0])) ||
        segments.some((segment) => segment.startsWith('.')) || !contentTypes[extension] ||
        !filename.startsWith(resolve(root) + sep)) {
      reply(404, 'Arquivo não encontrado');
      return;
    }
    try {
      const data = await readFile(filename);
      response.writeHead(200, {
        'Content-Type': contentTypes[extension],
        'Content-Length': data.length,
        'Cache-Control': 'no-cache',
      });
      response.end(request.method === 'HEAD' ? undefined : data);
    } catch (error) {
      if (['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code)) reply(404, 'Arquivo não encontrado');
      else {
        console.error(error);
        reply(500, 'Não foi possível carregar o arquivo');
      }
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Variáveis já definidas no ambiente têm prioridade sobre as do .env.
  const envFile = fileURLToPath(new URL('./.env', import.meta.url));
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  const port = Number(process.env.PORT ?? 3002);
  const host = process.env.HOST || '127.0.0.1';
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error('PORT deve ser um número entre 0 e 65535.');
    process.exitCode = 1;
  } else {
    const server = createAppServer();
    server.on('error', (error) => {
      console.error(error.code === 'EADDRINUSE'
        ? `A porta ${port} já está em uso. Defina outra porta em PORT.`
        : `Não foi possível iniciar o servidor: ${error.message}`);
      process.exitCode = 1;
    });
    server.listen(port, host, () => {
      const address = server.address();
      const hostname = host.includes(':') ? `[${host}]` : host;
      console.log(`Nodebench disponível em http://${hostname}:${address.port}`);
    });
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
      server.close();
      server.closeAllConnections?.();
      closeDb().catch(() => {});
    });
  }
}
