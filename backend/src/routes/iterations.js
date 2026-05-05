const express = require('express');
const router = express.Router();
const { getIterations, getIterationById, createIteration, updateIteration } = require('../data/store');

router.get('/', (req, res) => {
  const iterations = getIterations();
  res.json(iterations);
});

router.get('/:id', (req, res) => {
  const iteration = getIterationById(req.params.id);
  if (!iteration) {
    return res.status(404).json({ error: 'Iteration not found' });
  }
  res.json(iteration);
});

router.post('/', (req, res) => {
  const { name, startDate, endDate } = req.body;
  
  if (!name) {
    return res.status(400).json({ error: 'Name is required' });
  }
  
  const iteration = createIteration({ name, startDate, endDate });
  res.status(201).json(iteration);
});

router.put('/:id', (req, res) => {
  const iteration = updateIteration(req.params.id, req.body);
  if (!iteration) {
    return res.status(404).json({ error: 'Iteration not found' });
  }
  res.json(iteration);
});

module.exports = router;
