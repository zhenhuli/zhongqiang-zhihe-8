const { v4: uuidv4 } = require('uuid');

const TaskStatus = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
  CLOSED: 'closed'
};

const StatusFlow = {
  [TaskStatus.TODO]: [TaskStatus.IN_PROGRESS],
  [TaskStatus.IN_PROGRESS]: [TaskStatus.TODO, TaskStatus.DONE],
  [TaskStatus.DONE]: [TaskStatus.IN_PROGRESS, TaskStatus.CLOSED],
  [TaskStatus.CLOSED]: [TaskStatus.DONE]
};

const members = [
  { id: 'member-1', name: '张三', avatar: '张', color: '#3b82f6' },
  { id: 'member-2', name: '李四', avatar: '李', color: '#10b981' },
  { id: 'member-3', name: '王五', avatar: '王', color: '#f59e0b' },
  { id: 'member-4', name: '赵六', avatar: '赵', color: '#ef4444' }
];

const iterations = [
  {
    id: 'iter-1',
    name: 'Sprint 1 - 项目启动',
    startDate: '2026-05-01',
    endDate: '2026-05-15',
    status: 'active',
    createdAt: new Date().toISOString()
  }
];

const tags = [
  { id: 'tag-1', name: '紧急', color: '#ef4444' },
  { id: 'tag-2', name: '重要', color: '#f59e0b' },
  { id: 'tag-3', name: 'Bug', color: '#8b5cf6' },
  { id: 'tag-4', name: '功能', color: '#3b82f6' },
  { id: 'tag-5', name: '优化', color: '#10b981' }
];

const tasks = [
  {
    id: 'task-1',
    title: '需求分析与调研',
    description: '完成项目需求调研和分析文档',
    status: TaskStatus.DONE,
    iterationId: 'iter-1',
    assigneeId: 'member-1',
    tags: ['tag-2'],
    notes: [
      { id: 'note-1', content: '已与产品经理确认需求', createdAt: '2026-05-02T10:00:00Z' }
    ],
    priority: 'high',
    createdAt: '2026-05-01T09:00:00Z',
    updatedAt: '2026-05-03T14:00:00Z'
  },
  {
    id: 'task-2',
    title: '数据库设计',
    description: '设计系统数据库表结构',
    status: TaskStatus.IN_PROGRESS,
    iterationId: 'iter-1',
    assigneeId: 'member-2',
    tags: ['tag-4'],
    notes: [],
    priority: 'high',
    createdAt: '2026-05-02T09:00:00Z',
    updatedAt: '2026-05-04T10:00:00Z'
  },
  {
    id: 'task-3',
    title: 'API接口开发',
    description: '开发后端REST API接口',
    status: TaskStatus.TODO,
    iterationId: 'iter-1',
    assigneeId: 'member-3',
    tags: ['tag-4', 'tag-2'],
    notes: [],
    priority: 'medium',
    createdAt: '2026-05-03T09:00:00Z',
    updatedAt: '2026-05-03T09:00:00Z'
  },
  {
    id: 'task-4',
    title: '登录页面样式优化',
    description: '调整登录页面UI样式',
    status: TaskStatus.IN_PROGRESS,
    iterationId: 'iter-1',
    assigneeId: 'member-4',
    tags: ['tag-5'],
    notes: [],
    priority: 'low',
    createdAt: '2026-05-04T09:00:00Z',
    updatedAt: '2026-05-04T11:00:00Z'
  },
  {
    id: 'task-5',
    title: '修复用户查询性能问题',
    description: '优化用户列表查询接口性能',
    status: TaskStatus.TODO,
    iterationId: 'iter-1',
    assigneeId: 'member-1',
    tags: ['tag-1', 'tag-3'],
    notes: [
      { id: 'note-2', content: 'SQL查询需要添加索引', createdAt: '2026-05-04T15:00:00Z' }
    ],
    priority: 'high',
    createdAt: '2026-05-04T14:00:00Z',
    updatedAt: '2026-05-04T15:00:00Z'
  }
];

const getMembers = () => [...members];
const getMemberById = (id) => members.find(m => m.id === id);

const getIterations = () => [...iterations];
const getIterationById = (id) => iterations.find(i => i.id === id);
const createIteration = (data) => {
  const iteration = {
    id: uuidv4(),
    name: data.name,
    startDate: data.startDate,
    endDate: data.endDate,
    status: 'active',
    createdAt: new Date().toISOString()
  };
  iterations.push(iteration);
  return iteration;
};
const updateIteration = (id, data) => {
  const index = iterations.findIndex(i => i.id === id);
  if (index === -1) return null;
  iterations[index] = { ...iterations[index], ...data, updatedAt: new Date().toISOString() };
  return iterations[index];
};

const getTags = () => [...tags];
const getTagById = (id) => tags.find(t => t.id === id);

const getTasks = () => [...tasks];
const getTaskById = (id) => tasks.find(t => t.id === id);

const canTransitionStatus = (fromStatus, toStatus) => {
  return StatusFlow[fromStatus]?.includes(toStatus) || fromStatus === toStatus;
};

const createTask = (data) => {
  const task = {
    id: uuidv4(),
    title: data.title,
    description: data.description || '',
    status: data.status || TaskStatus.TODO,
    iterationId: data.iterationId || null,
    assigneeId: data.assigneeId || null,
    tags: data.tags || [],
    notes: [],
    priority: data.priority || 'medium',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  tasks.push(task);
  return task;
};

const updateTask = (id, data) => {
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return null;
  
  if (data.status && !canTransitionStatus(tasks[index].status, data.status)) {
    return { error: 'Invalid status transition' };
  }
  
  tasks[index] = { ...tasks[index], ...data, updatedAt: new Date().toISOString() };
  return tasks[index];
};

const deleteTask = (id) => {
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
};

const addTaskNote = (taskId, content) => {
  const task = getTaskById(taskId);
  if (!task) return null;
  
  const note = {
    id: uuidv4(),
    content,
    createdAt: new Date().toISOString()
  };
  task.notes.push(note);
  task.updatedAt = new Date().toISOString();
  return note;
};

const filterTasks = (filters = {}) => {
  let result = [...tasks];
  
  if (filters.iterationId) {
    result = result.filter(t => t.iterationId === filters.iterationId);
  }
  
  if (filters.assigneeId) {
    result = result.filter(t => t.assigneeId === filters.assigneeId);
  }
  
  if (filters.status) {
    result = result.filter(t => t.status === filters.status);
  }
  
  return result;
};

const paginate = (array, page = 1, pageSize = 20) => {
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return {
    items: array.slice(start, end),
    total: array.length,
    page,
    pageSize,
    totalPages: Math.ceil(array.length / pageSize)
  };
};

module.exports = {
  TaskStatus,
  StatusFlow,
  getMembers,
  getMemberById,
  getIterations,
  getIterationById,
  createIteration,
  updateIteration,
  getTags,
  getTagById,
  getTasks,
  getTaskById,
  canTransitionStatus,
  createTask,
  updateTask,
  deleteTask,
  addTaskNote,
  filterTasks,
  paginate
};
