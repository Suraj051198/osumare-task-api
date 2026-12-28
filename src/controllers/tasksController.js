const { getAllTasks, getNextId } = require('../data/store');
const { STATUSES } = require('../middleware/validate');

function compareTasks(a, b, sortBy) {
  if (sortBy === 'title') {
    return a.title.localeCompare(b.title);
  }
  if (sortBy === 'status') {
    return STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status);
  }
  return new Date(a.createdAt) - new Date(b.createdAt);
}

function listTasks(req, res) {
  const { page, limit, status, search, sortBy, order } = req.listOptions;

  const matches = getAllTasks().filter((task) => {
    const statusMatches = !status || task.status === status;
    const searchMatches =
      task.title.toLowerCase().includes(search) ||
      task.description.toLowerCase().includes(search);
    return statusMatches && searchMatches;
  });

  const direction = order === 'desc' ? -1 : 1;
  // Equal values fall back to id, so pages always have a predictable order.
  matches.sort((a, b) => direction * (compareTasks(a, b, sortBy) || a.id - b.id));

  const start = (page - 1) * limit;

  res.status(200).json({
    total: matches.length,
    page,
    limit,
    totalPages: Math.ceil(matches.length / limit),
    data: matches.slice(start, start + limit),
  });
}

function getTask(req, res) {
  const task = getAllTasks().find((item) => item.id === req.taskId);

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.status(200).json(task);
}

function createTask(req, res) {
  const { title, description, status = 'pending' } = req.taskData;
  const now = new Date().toISOString();

  const task = {
    id: getNextId(),
    title,
    description,
    status,
    createdAt: now,
    updatedAt: now,
  };

  getAllTasks().push(task);
  res.status(201).json(task);
}

function updateTask(req, res) {
  const task = getAllTasks().find((item) => item.id === req.taskId);

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const { title, description, status = task.status } = req.taskData;

  task.title = title;
  task.description = description;
  task.status = status;
  task.updatedAt = new Date().toISOString();

  res.status(200).json(task);
}

function deleteTask(req, res) {
  const tasks = getAllTasks();
  const index = tasks.findIndex((item) => item.id === req.taskId);

  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  tasks.splice(index, 1);
  res.status(200).json({ message: 'Task deleted successfully' });
}

module.exports = { listTasks, getTask, createTask, updateTask, deleteTask };
