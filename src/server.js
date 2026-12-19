import { createServer } from 'node:http';
import { fileURLToPath, URL } from 'node:url';
import { createEventHandlers } from './handlers.js';
import { createRouter } from './router.js';
import { createEventStorage } from './storage.js';
import { HttpError, sendJson } from './utils.js';

const port = Number(process.env.PORT ?? 3000);
const dataFile = fileURLToPath(new URL('../data/events.json', import.meta.url));
const storage = createEventStorage(dataFile);
const route = createRouter(createEventHandlers(storage));

await storage.readAll().catch(error => console.error(error));

const server = createServer(async (req, res) => {
  const startedAt = Date.now();
  let pathname = req.url.split('?')[0];

  res.on('finish', () => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${pathname} ${res.statusCode} - ${Date.now() - startedAt}ms`);
  });

  try {
    const url = new URL(req.url, 'http://localhost');
    pathname = url.pathname;
    await route(req, res, url);
  } catch (error) {
    if (error instanceof HttpError) {
      sendJson(res, error.status, {
        error: { status: error.status, message: error.message, details: error.details },
      });
    } else {
      console.error(error);
      sendJson(res, 500, { error: { status: 500, message: 'Internal server error' } });
    }
  }
});

server.listen(port, () => console.log(`Listening on port ${server.address().port}`));
