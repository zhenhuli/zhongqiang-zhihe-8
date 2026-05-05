const express = require('express');
const router = express.Router();
const { getTags, getTagById } = require('../data/store');

router.get('/', (req, res) => {
  const tags = getTags();
  res.json(tags);
});

router.get('/:id', (req, res) => {
  const tag = getTagById(req.params.id);
  if (!tag) {
    return res.status(404).json({ error: 'Tag not found' });
  }
  res.json(tag);
});

module.exports = router;
