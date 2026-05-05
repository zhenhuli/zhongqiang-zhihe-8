const express = require('express');
const cors = require('cors');

const membersRouter = require('./routes/members');
const iterationsRouter = require('./routes/iterations');
const tagsRouter = require('./routes/tags');
const tasksRouter = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/members', membersRouter);
app.use('/api/iterations', iterationsRouter);
app.use('/api/tags', tagsRouter);
app.use('/api/tasks', tasksRouter);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API endpoints:
  - GET  /api/health
  - GET  /api/members
  - GET  /api/members/:id
  - GET  /api/iterations
  - POST /api/iterations
  - GET  /api/iterations/:id
  - PUT  /api/iterations/:id
  - GET  /api/tags
  - GET  /api/tasks
  - GET  /api/tasks/status-flow
  - POST /api/tasks
  - GET  /api/tasks/:id
  - PUT  /api/tasks/:id
  - DELETE /api/tasks/:id
  - POST /api/tasks/:id/assign
  - POST /api/tasks/:id/status
  - POST /api/tasks/:id/notes`);
});
