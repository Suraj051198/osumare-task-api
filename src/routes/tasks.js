const express = require('express');
const controller = require('../controllers/tasksController');
const checkApiKey = require('../middleware/auth');
const { validateId, validateTask, validateQuery } = require('../middleware/validate');

const router = express.Router();

router.get('/', validateQuery, controller.listTasks);
router.get('/:id', validateId, controller.getTask);
router.post('/', checkApiKey, validateTask, controller.createTask);
router.put('/:id', checkApiKey, validateId, validateTask, controller.updateTask);
router.delete('/:id', checkApiKey, validateId, controller.deleteTask);

module.exports = router;
