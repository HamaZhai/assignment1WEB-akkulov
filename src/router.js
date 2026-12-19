import { HttpError } from './utils.js';

export function createRouter(handlers) {
  const root = { path: '/', methods: { GET: handlers.info } };
  const collection = {
    path: '/api/events',
    methods: { GET: handlers.list, POST: handlers.create },
  };
  const item = {
    path: `${collection.path}/:id`,
    methods: {
      GET: handlers.get,
      PUT: handlers.replace,
      PATCH: handlers.patch,
      DELETE: handlers.remove,
    },
  };
  const itemPath = /^\/api\/events\/([^/]+)$/;

  const endpoints = [root, collection, item].flatMap(({ path, methods }) =>
    Object.keys(methods).map(method => `${method} ${path}`),
  );

  return async function route(req, res, { pathname, searchParams }) {
    const itemMatch = itemPath.exec(pathname);
    let match;
    if (pathname === root.path) match = root;
    else if (pathname === collection.path) match = collection;
    else if (itemMatch) match = item;
    else throw new HttpError(404, 'Route not found');

    if (!Object.hasOwn(match.methods, req.method)) {
      res.setHeader('Allow', Object.keys(match.methods).join(', '));
      throw new HttpError(405, 'Method not allowed');
    }

    await match.methods[req.method](req, res, {
      id: itemMatch?.[1],
      pathname,
      searchParams,
      endpoints,
    });
  };
}
