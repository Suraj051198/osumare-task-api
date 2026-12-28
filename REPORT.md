# Project Report: Task API

## Approach

The goal was a small REST API that is easy to read and handles bad input well. Each request passes through a short chain of steps: JSON parsing, API key check (write requests only), validation, and then the controller. Invalid requests stop early, so the controllers only work with clean data.

## Structure

| File | Responsibility |
|---|---|
| `src/server.js` | Starts the server |
| `src/app.js` | Sets up Express, middleware and routes |
| `src/routes/tasks.js` | Maps each URL and method to its steps |
| `src/controllers/tasksController.js` | Logic for each endpoint |
| `src/middleware/validate.js` | Checks the id, body and query values |
| `src/middleware/auth.js` | Checks the optional API key |
| `src/middleware/errorHandler.js` | Handles unknown routes and errors |
| `src/data/store.js` | Holds the tasks array and id counter |

`app.js` is separate from `server.js` so that tests can load the app without opening a port.

## Algorithm choices

Here, n is the number of stored tasks and m is the number that match the filters.

| Operation | Method | Time |
|---|---|---|
| Create | Add to the end of the array | O(1) |
| Get, update | Linear search by id | O(n) |
| Delete | Linear search, then `splice` | O(n) |
| Filter and search | One pass over all tasks | O(n) |
| Sort | Built-in sort on the filtered copy | O(m log m) |
| Paginate | `slice` of the sorted result | O(limit) |

- **Array:** it is simple and suits listing, filtering and sorting. A `Map` would make lookup by id O(1), but the gain is small at this scale.
- **Id counter:** using the array length as an id could repeat an id after a delete. A counter never reuses one while the server is running.
- **Order of steps:** filtering comes before sorting so fewer items are sorted, and pagination comes last so `total` counts every match.
- **Ties in sorting:** equal values are ordered by id, so the order of results is predictable.

## Limitations

- Data is lost on restart and cannot be shared between several server instances.
- Every list request scans all tasks, which would be slow for very large data.
- One shared API key protects write requests. There are no user accounts.
- There is no rate limiting and no automated test suite in the repository. The Postman collection covers the endpoints and error cases.

## Possible improvements

- Store tasks in a database such as MongoDB or PostgreSQL, with indexes on `status` and `createdAt`.
- Add user login with JWT, so each user has their own tasks.
- Add automated tests with Jest and Supertest, run on every push.
- Add a PATCH endpoint for partial updates, rate limiting and request logging.
