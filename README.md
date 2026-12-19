# Web Technologies 2 · Assignment 1

A JSON HTTP API for managing events.

## Student information

- **Name** - Аккулов Жасулан Бауыржанулы
- **Group** - SE-2538
- **Last digit of student ID** - 5
- **Variant** - 5
- **Resource** - Events
- **Base path** - `/api/events`

## Installation and start

Install Node.js 22 or newer with npm. From the project directory, run:

```sh
npm install
npm start
```

Run `npm run dev` to restart the server automatically when source files change. The default port is `3000`. Set the `PORT` environment variable to use a different port.

If PowerShell blocks npm's script shim, use `npm.cmd` in place of `npm`.

## Endpoints

The examples use Bash syntax. Set the base URL and a sample event ID. To try the full CRUD sequence on a disposable record, use the ID returned by POST in the examples that use `EVENT_ID`.

```sh
BASE_URL=http://localhost:3000
EVENT_ID=30cbb60d-1809-4766-abba-61edd46657a1
```

### `GET /`

Returns student and API information.

```sh
curl -i "$BASE_URL/"
```

### `GET /api/events`

Lists all events. Add `city` to filter by an exact, case-insensitive match.

```sh
curl -i "$BASE_URL/api/events?city=astana"
```

### `GET /api/events/:id`

Returns the event with the given ID.

```sh
curl -i "$BASE_URL/api/events/$EVENT_ID"
```

### `POST /api/events`

Creates an event and returns `201` with a `Location` header.

```sh
curl -i -X POST "$BASE_URL/api/events" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Design Meetup","city":"Astana","date":"2027-04-10","capacity":40}'
```

### `PUT /api/events/:id`

Replaces the editable fields. Omit `capacity` to remove it.

```sh
curl -i -X PUT "$BASE_URL/api/events/$EVENT_ID" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Design Meetup Revised","city":"Almaty","date":"2027-04-17"}'
```

### `PATCH /api/events/:id`

Updates the fields supplied in the request.

```sh
curl -i -X PATCH "$BASE_URL/api/events/$EVENT_ID" \
  -H 'Content-Type: application/json' \
  -d '{"capacity":55}'
```

### `DELETE /api/events/:id`

Deletes an event and returns `204` with an empty body.

```sh
curl -i -X DELETE "$BASE_URL/api/events/$EVENT_ID"
```

## Request and response format

`title` and `city` must be non-empty strings. `date` must be a real calendar date in `YYYY-MM-DD` format. Optional `capacity` must be a positive integer. The server generates `id`, `createdAt`, and `updatedAt` and ignores those fields and any unrecognized fields in requests.

Successful record responses use `{ "data": { ... } }`. Lists use `{ "count": 2, "data": [...] }`. Errors include `status` and `message` inside `error`. Field validation errors also include a `details` array.

## Data and Postman

`data/events.json` starts with five sample events. Changes are saved to disk and persist across restarts. If the file is missing, the server creates it as an empty array.

Import [the Postman collection](postman/assignment1.postman_collection.json) and run it in order against the running server. The collection uses `baseUrl` for the server address and sets `eventId` from the create response so the next requests use the same record. The delete request cleans up that record.

## AI usage

This assignment was developed with AI assistance. ChatGPT helped interpret the requirements and plan the API and its checks. Codex generated and edited the implementation, sample data, Postman collection, and README, ran local HTTP checks, and created the local Git commits.
