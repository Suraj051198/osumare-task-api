const STATUSES = ['pending', 'in-progress', 'completed'];
const SORT_FIELDS = ['createdAt', 'title', 'status'];
const SORT_ORDERS = ['asc', 'desc'];
const MAX_TITLE_LENGTH = 100;
const MAX_LIMIT = 100;

function isPositiveInteger(value) {
  return /^\d+$/.test(value) && Number(value) > 0 && Number.isSafeInteger(Number(value));
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function validateId(req, res, next) {
  if (!isPositiveInteger(req.params.id)) {
    return res.status(400).json({ error: 'Task id must be a positive integer' });
  }

  req.taskId = Number(req.params.id);
  next();
}

function validateTask(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Request body must be a JSON object' });
  }

  const { title, description, status } = body;

  if (!isNonEmptyString(title)) {
    return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
  }
  if (title.trim().length > MAX_TITLE_LENGTH) {
    return res.status(400).json({ error: `Title must be at most ${MAX_TITLE_LENGTH} characters` });
  }
  if (!isNonEmptyString(description)) {
    return res.status(400).json({ error: 'Description is required and must be a non-empty string' });
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${STATUSES.join(', ')}` });
  }

  // Only known fields are passed on, so a client cannot overwrite id or createdAt.
  req.taskData = { title: title.trim(), description: description.trim(), status };
  next();
}

function validateQuery(req, res, next) {
  const { page = '1', limit = '10', status, q = '', sortBy = 'createdAt', order = 'asc' } = req.query;

  if (!isPositiveInteger(page)) {
    return res.status(400).json({ error: 'Page must be a positive integer' });
  }
  if (!isPositiveInteger(limit) || Number(limit) > MAX_LIMIT) {
    return res.status(400).json({ error: `Limit must be an integer between 1 and ${MAX_LIMIT}` });
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${STATUSES.join(', ')}` });
  }
  // A repeated parameter such as ?q=a&q=b arrives as an array.
  if (typeof q !== 'string') {
    return res.status(400).json({ error: 'Search text (q) must be a single value' });
  }
  if (!SORT_FIELDS.includes(sortBy)) {
    return res.status(400).json({ error: `sortBy must be one of: ${SORT_FIELDS.join(', ')}` });
  }
  if (!SORT_ORDERS.includes(order)) {
    return res.status(400).json({ error: `Order must be one of: ${SORT_ORDERS.join(', ')}` });
  }

  req.listOptions = {
    page: Number(page),
    limit: Number(limit),
    status,
    search: q.trim().toLowerCase(),
    sortBy,
    order,
  };
  next();
}

module.exports = { STATUSES, validateId, validateTask, validateQuery };
