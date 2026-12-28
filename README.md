# Task API

A REST API for managing tasks, built with Node.js and Express. Tasks are kept in memory, so they are lost when the server restarts.

## Setup

Requires Node.js 18 or later.

```bash
git clone https://github.com/Suraj051198/osumare-task-api.git
cd osumare-task-api
npm install
```

## Run

```bash
npm start      # normal start
npm run dev    # restarts on file changes
```

The server runs on http://localhost:3000.

| Environment variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Port the server listens on |
| `API_KEY` | not set | If set, POST, PUT and DELETE need a matching `x-api-key` header |

To start with an API key:

```bash
API_KEY=secret123 npm start                  # macOS, Linux, Git Bash
```

```powershell
$env:API_KEY = "secret123"; npm start        # PowerShell
```

## Endpoints

| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/tasks` | List tasks | 200 | 400 |
| GET | `/tasks/:id` | Get one task | 200 | 400, 404 |
| POST | `/tasks` | Create a task | 201 | 400, 401 |
| PUT | `/tasks/:id` | Update a task | 200 | 400, 401, 404 |
| DELETE | `/tasks/:id` | Delete a task | 200 | 400, 401, 404 |

### Request body (POST and PUT)

| Field | Required | Rules |
|---|---|---|
| `title` | Yes | Non-empty string, at most 100 characters |
| `description` | Yes | Non-empty string |
| `status` | No | `pending`, `in-progress` or `completed` |

If `status` is left out, POST uses `pending` and PUT keeps the current status. `id`, `createdAt` and `updatedAt` are set by the server.

### Query parameters (GET /tasks)

| Parameter | Default | Rules |
|---|---|---|
| `page` | `1` | Positive integer |
| `limit` | `10` | 1 to 100 |
| `status` | none | `pending`, `in-progress` or `completed` |
| `q` | none | Case-insensitive search in title and description |
| `sortBy` | `createdAt` | `createdAt`, `title` or `status` |
| `order` | `asc` | `asc` or `desc` |

Sorting by `status` follows the workflow order: pending, in-progress, completed.

## Sample requests and responses

**POST /tasks**

```json
{ "title": "Write report", "description": "Finish the project report" }
```

Response `201`:

```json
{
  "id": 1,
  "title": "Write report",
  "description": "Finish the project report",
  "status": "pending",
  "createdAt": "2026-12-28T10:00:00.000Z",
  "updatedAt": "2026-12-28T10:00:00.000Z"
}
```

**GET /tasks?status=pending&page=1&limit=10**

Response `200`:

```json
{
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "data": [
    {
      "id": 1,
      "title": "Write report",
      "description": "Finish the project report",
      "status": "pending",
      "createdAt": "2026-12-28T10:00:00.000Z",
      "updatedAt": "2026-12-28T10:00:00.000Z"
    }
  ]
}
```

**DELETE /tasks/1**

Response `200`:

```json
{ "message": "Task deleted successfully" }
```

**GET /tasks/999**

Response `404`:

```json
{ "error": "Task not found" }
```

## Status codes

| Code | Meaning |
|---|---|
| 200 | Request succeeded |
| 201 | Task created |
| 400 | Invalid id, body, JSON or query value |
| 401 | API key missing or wrong (only when `API_KEY` is set) |
| 404 | Task or route not found |
| 413 | Request body larger than 100 KB |
| 500 | Unexpected server error |

Every error has the same format: `{ "error": "message" }`.

## Testing

### curl

Run these in order against a freshly started server. On Windows, use Git Bash.

```bash
# Create: 201
curl -i -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"Write report","description":"Finish the project report"}'

# List with filter, search and sort: 200
curl -i "http://localhost:3000/tasks?status=pending&q=report&sortBy=title&order=desc"

# Get one: 200
curl -i http://localhost:3000/tasks/1

# Update: 200
curl -i -X PUT http://localhost:3000/tasks/1 -H "Content-Type: application/json" -d '{"title":"Write report","description":"Report sent","status":"completed"}'

# Missing description: 400
curl -i -X POST http://localhost:3000/tasks -H "Content-Type: application/json" -d '{"title":"Write report"}'

# Invalid id: 400
curl -i http://localhost:3000/tasks/abc

# Delete: 200
curl -i -X DELETE http://localhost:3000/tasks/1

# Already deleted: 404
curl -i http://localhost:3000/tasks/1
```

If `API_KEY` is set, add `-H "x-api-key: secret123"` to POST, PUT and DELETE requests.

### Postman

Import `postman_collection.json` and run the whole collection. Each request checks its expected status code. Start the server with `API_KEY=secret123` so that the requests in the "API key" folder return 401 as expected. The other folders also work without a key.

## AI usage

Claude, an AI assistant by Anthropic, was used to write the code, documentation and Postman collection in this project, and to test the API.
