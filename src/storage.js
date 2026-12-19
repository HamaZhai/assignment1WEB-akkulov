import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export function createEventStorage(filePath) {
  let pending = Promise.resolve();

  function enqueue(operation) {
    const result = pending.then(operation);
    // Keep the queue usable after a failed operation.
    pending = result.catch(() => {});
    return result;
  }

  async function save(events) {
    const tempPath = `${filePath}.${randomUUID()}.tmp`;
    try {
      await writeFile(tempPath, `${JSON.stringify(events, null, 2)}\n`, 'utf8');
      await rename(tempPath, filePath);
    } catch (error) {
      await rm(tempPath, { force: true }).catch(() => {});
      throw error;
    }
  }

  async function load() {
    let contents;
    try {
      contents = await readFile(filePath, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await mkdir(dirname(filePath), { recursive: true });
      await save([]);
      return [];
    }

    const events = JSON.parse(contents);
    if (!Array.isArray(events)) {
      throw new Error('The events data file must contain a JSON array');
    }
    return events;
  }

  function readAll() {
    return enqueue(load);
  }

  function mutate(change) {
    return enqueue(async () => {
      const events = await load();
      const result = change(events);
      await save(events);
      return result;
    });
  }

  return { readAll, mutate };
}
