const express = require('express');
const router = express.Router();
const { getMembers, getMemberById } = require('../data/store');

router.get('/', (req, res) => {
  const members = getMembers();
  res.json(members);
});

router.get('/:id', (req, res) => {
  const member = getMemberById(req.params.id);
  if (!member) {
    return res.status(404).json({ error: 'Member not found' });
  }
  res.json(member);
});

module.exports = router;
