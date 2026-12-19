import { randomUUID } from 'node:crypto';
import { HttpError, parseBody, sendJson } from './utils.js';
import { validateEvent } from './validate.js';

function findEventIndex(events, id) {
  const index = events.findIndex(event => event.id === id);
  if (index === -1) throw new HttpError(404, 'Event not found');
  return index;
}

async function readFields(req, partial) {
  const body = await parseBody(req);
  const { fields, errors } = validateEvent(body, { partial });
  if (errors.length) throw new HttpError(400, 'Validation failed', errors);
  return fields;
}

export function createEventHandlers(storage) {
  function info(_req, res, { endpoints }) {
    sendJson(res, 200, {
      data: {
        name: 'Аккулов Жасулан Бауыржанулы',
        group: 'SE-2538',
        variant: 5,
        resource: 'Events',
        endpoints,
      },
    });
  }

  async function list(_req, res, { searchParams }) {
    const events = await storage.readAll();
    const city = searchParams.get('city')?.toLowerCase();
    const data = city === undefined ? events : events.filter(event => event.city.toLowerCase() === city);
    sendJson(res, 200, { count: data.length, data });
  }

  async function get(_req, res, { id }) {
    const events = await storage.readAll();
    sendJson(res, 200, { data: events[findEventIndex(events, id)] });
  }

  async function create(req, res, { pathname }) {
    const fields = await readFields(req);
    const event = await storage.mutate(events => {
      const now = new Date().toISOString();
      const record = { id: randomUUID(), ...fields, createdAt: now, updatedAt: now };
      events.push(record);
      return record;
    });

    res.setHeader('Location', `${pathname}/${event.id}`);
    sendJson(res, 201, { data: event });
  }

  async function update(req, res, id, partial) {
    findEventIndex(await storage.readAll(), id);
    const fields = await readFields(req, partial);

    const event = await storage.mutate(events => {
      const index = findEventIndex(events, id);
      const current = events[index];
      const base = partial ? current : { id: current.id, createdAt: current.createdAt };
      const record = { ...base, ...fields, updatedAt: new Date().toISOString() };
      events[index] = record;
      return record;
    });

    sendJson(res, 200, { data: event });
  }

  function replace(req, res, { id }) {
    return update(req, res, id, false);
  }

  function patch(req, res, { id }) {
    return update(req, res, id, true);
  }

  async function remove(_req, res, { id }) {
    await storage.mutate(events => {
      events.splice(findEventIndex(events, id), 1);
    });
    sendJson(res, 204);
  }

  return { info, list, get, create, replace, patch, remove };
}
