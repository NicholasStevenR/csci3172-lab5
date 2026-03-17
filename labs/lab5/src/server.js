const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { URL } = require('node:url');
const { recommendRecipes, validateRecommendationQuery } = require('./recipeService');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  response.end(JSON.stringify(payload));
}

function readRequestBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    request.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > 1024 * 1024) {
        reject(new Error('Request body too large.'));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });

    request.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf8'));
    });

    request.on('error', reject);
  });
}

function safeJoin(rootDir, requestPath) {
  const resolvedPath = path.normalize(path.join(rootDir, requestPath));
  const relativePath = path.relative(rootDir, resolvedPath);
  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    return null;
  }
  return resolvedPath;
}

async function serveStaticFile(rootDir, pathname, response) {
  const relativePath = pathname === '/' ? '/index.html' : pathname;
  const filePath = safeJoin(rootDir, relativePath);

  if (!filePath) {
    sendJson(response, 403, { error: 'Forbidden path.' });
    return;
  }

  try {
    const stats = await fs.promises.stat(filePath);
    const finalPath = stats.isDirectory() ? path.join(filePath, 'index.html') : filePath;
    const data = await fs.promises.readFile(finalPath);
    const extension = path.extname(finalPath).toLowerCase();

    response.writeHead(200, {
      'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
      'Cache-Control': extension === '.html' ? 'no-cache' : 'public, max-age=3600'
    });
    response.end(data);
  } catch (error) {
    if (pathname !== '/' && path.extname(pathname) === '') {
      return serveStaticFile(rootDir, '/', response);
    }
    sendJson(response, 404, { error: 'Resource not found.' });
  }
}

function createServer(options = {}) {
  const publicDir = options.publicDir || path.join(process.cwd(), 'public');
  const recipeService = options.recipeService || { recommendRecipes, validateRecommendationQuery };

  return http.createServer(async (request, response) => {
    const requestUrl = new URL(request.url, `http://${request.headers.host || 'localhost'}`);

    if (request.method === 'GET' && requestUrl.pathname === '/api/health') {
      sendJson(response, 200, { ok: true });
      return;
    }

    if (request.method === 'POST' && requestUrl.pathname === '/api/recommendations') {
      try {
        const rawBody = await readRequestBody(request);
        const payload = rawBody ? JSON.parse(rawBody) : {};
        const validation = recipeService.validateRecommendationQuery(payload);

        if (!validation.ok) {
          sendJson(response, 400, {
            error: validation.error
          });
          return;
        }

        const recommendation = await recipeService.recommendRecipes(validation.value);
        sendJson(response, 200, recommendation);
      } catch (error) {
        const statusCode = error instanceof SyntaxError ? 400 : 500;
        const message = error instanceof SyntaxError
          ? 'The request body must be valid JSON.'
          : 'Unable to generate recommendations right now. Please try again in a moment.';

        sendJson(response, statusCode, {
          error: message
        });
      }
      return;
    }

    if (request.method === 'GET') {
      await serveStaticFile(publicDir, requestUrl.pathname, response);
      return;
    }

    sendJson(response, 405, { error: 'Method not allowed.' });
  });
}

module.exports = {
  createServer,
  readRequestBody,
  safeJoin,
  sendJson
};
