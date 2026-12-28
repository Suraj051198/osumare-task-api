const tasks = [];
let currentId = 1;

function getAllTasks() {
  return tasks;
}

function getNextId() {
  return currentId++;
}

module.exports = { getAllTasks, getNextId };
