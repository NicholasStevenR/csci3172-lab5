const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { createServer } = require('../src/server');

async function requestJson(server, method, path, payload) {
  const { port } = server.address();
  const request = http.request({
    hostname: '127.0.0.1',
    port,
    path,
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  });

  const chunks = [];
  request.on('response', (response) => {
    response.on('data', (chunk) => chunks.push(chunk));
  });

  if (payload !== undefined) {
    request.write(JSON.stringify(payload));
  }

  request.end();
  const [response] = await once(request, 'response');
  await once(response, 'end');

  return {
    statusCode: response.statusCode,
    body: Buffer.concat(chunks).toString('utf8')
  };
}

test('server exposes a health endpoint', async () => {
  const server = createServer();
  server.listen(0);
  await once(server, 'listening');

  const response = await requestJson(server, 'GET', '/api/health');
  assert.equal(response.statusCode, 200);
  assert.deepEqual(JSON.parse(response.body), { ok: true });

  await new Promise((resolve) => server.close(resolve));
});

test('server validates recommendation requests', async () => {
  const recipeService = {
    validateRecommendationQuery() {
      return { ok: false, error: 'Missing search criteria.' };
    },
    async recommendRecipes() {
      throw new Error('should not run');
    }
  };

  const server = createServer({ recipeService });
  server.listen(0);
  await once(server, 'listening');

  const response = await requestJson(server, 'POST', '/api/recommendations', { ingredients: [] });
  assert.equal(response.statusCode, 400);
  assert.match(response.body, /Missing search criteria/);

  await new Promise((resolve) => server.close(resolve));
});

test('server returns recommendation payload from service', async () => {
  const recipeService = {
    validateRecommendationQuery() {
      return { ok: true, value: { ingredients: ['tomato'], diet: 'any', area: '', category: '' } };
    },
    async recommendRecipes() {
      return {
        summary: {
          headline: 'Best match: Tomato Pasta',
          details: 'Recommendations generated using 1 pantry ingredient.'
        },
        results: [
          {
            id: '1',
            title: 'Tomato Pasta',
            score: 30
          }
        ]
      };
    }
  };

  const server = createServer({ recipeService });
  server.listen(0);
  await once(server, 'listening');

  const response = await requestJson(server, 'POST', '/api/recommendations', { ingredients: ['tomato'] });
  assert.equal(response.statusCode, 200);

  const body = JSON.parse(response.body);
  assert.equal(body.summary.headline, 'Best match: Tomato Pasta');
  assert.equal(body.results[0].title, 'Tomato Pasta');

  await new Promise((resolve) => server.close(resolve));
});
