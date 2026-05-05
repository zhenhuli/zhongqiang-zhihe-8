const express = require('express');
const router = express.Router();
const { 
  getTasks, 
  getTaskById, 
  createTask, 
  updateTask, 
  deleteTask, 
  addTaskNote,
  filterTasks,
  paginate,
  canTransitionStatus,
  TaskStatus
} = require('../data/store');

router.get('/', (req, res) => {
  const { iterationId, assigneeId, status, page = 1, pageSize = 20 } = req.query;
  
  let tasks = filterTasks({
    iterationId: iterationId || undefined,
    assigneeId: assigneeId || undefined,
    status: status || undefined
  });
  
  const result = paginate(tasks, parseInt(page), parseInt(pageSize));
  res.json(result);
});

router.get('/status-flow', (req, res) => {
  res.json({
    statuses: TaskStatus,
    flow: {
      [TaskStatus.TODO]: [TaskStatus.IN_PROGRESS],
      [TaskStatus.IN_PROGRESS]: [TaskStatus.TODO, TaskStatus.DONE],
      [TaskStatus.DONE]: [TaskStatus.IN_PROGRESS, TaskStatus.CLOSED],
      [TaskStatus.CLOSED]: [TaskStatus.DONE]
    }
  });
});

router.get('/:id', (req, res) => {
  const task = getTaskById(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

router.post('/', (req, res) => {
  const { title, description, iterationId, assigneeId, tags, priority, status } = req.body;
  
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }
  
  const task = createTask({
    title,
    description,
    iterationId,
    assigneeId,
    tags,
    priority,
    status
  });
  
  res.status(201).json(task);
});

router.put('/:id', (req, res) => {
  const task = getTaskById(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  const { status, ...otherData } = req.body;
  const updateData = { ...otherData };
  
  if (status) {
    if (!canTransitionStatus(task.status, status)) {
      return res.status(400).json({ 
        error: 'Invalid status transition',
        currentStatus: task.status,
        allowedTransitions: [task.status]
      });
    }
    updateData.status = status;
  }
  
  const updatedTask = updateTask(req.params.id, updateData);
  if (updatedTask.error) {
    return res.status(400).json({ error: updatedTask.error });
  }
  
  res.json(updatedTask);
});

router.delete('/:id', (req, res) => {
  const success = deleteTask(req.params.id);
  if (!success) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.status(204).send();
});

router.post('/:id/assign', (req, res) => {
  const { assigneeId } = req.body;
  
  const task = updateTask(req.params.id, { assigneeId });
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  if (task.error) {
    return res.status(400).json({ error: task.error });
  }
  
  res.json(task);
});

router.post('/:id/status', (req, res) => {
  const { status } = req.body;
  
  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }
  
  const task = getTaskById(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  if (!canTransitionStatus(task.status, status)) {
    return res.status(400).json({ 
      error: 'Invalid status transition',
      currentStatus: task.status,
      requestedStatus: status
    });
  }
  
  const updatedTask = updateTask(req.params.id, { status });
  res.json(updatedTask);
});

router.post('/:id/notes', (req, res) => {
  const { content } = req.body;
  
  if (!content) {
    return res.status(400).json({ error: 'Content is required' });
  }
  
  const note = addTaskNote(req.params.id, content);
  if (!note) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  res.status(201).json(note);
});

module.exports = router;
