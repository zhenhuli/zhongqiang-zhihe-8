import React, { useState, useCallback } from 'react';
import { DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors, KeyboardSensor } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { useData } from './hooks/useData';
import KanbanColumn, { COLUMN_STATUS_MAP } from './components/KanbanColumn';
import TaskCard from './components/TaskCard';
import TaskModal from './components/TaskModal';
import CreateTaskModal from './components/CreateTaskModal';

const STATUS_FLOW = {
  todo: ['in_progress'],
  in_progress: ['todo', 'done'],
  done: ['in_progress', 'closed'],
  closed: ['done']
};

function App() {
  const {
    members,
    iterations,
    tags,
    tasks,
    loading,
    error,
    filters,
    updateFilters,
    createTask,
    updateTask,
    deleteTask,
    addTaskNote,
    createIteration
  } = useData();

  const [activeTask, setActiveTask] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [createTaskStatus, setCreateTaskStatus] = useState('todo');
  const [showCreateIteration, setShowCreateIteration] = useState(false);
  const [newIteration, setNewIteration] = useState({
    name: '',
    startDate: '',
    endDate: ''
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8
      }
    }),
    useSensor(KeyboardSensor)
  );

  const canTransitionStatus = (fromStatus, toStatus) => {
    if (fromStatus === toStatus) return true;
    return STATUS_FLOW[fromStatus]?.includes(toStatus) || false;
  };

  const handleDragStart = (event) => {
    const { active } = event;
    const task = tasks.find(t => t.id === active.id);
    setActiveTask(task);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;
    const isOverColumn = Object.values(COLUMN_STATUS_MAP).some(col => col.id === overId);

    if (isOverColumn) {
      const targetStatus = COLUMN_STATUS_MAP[overId]?.status;
      const task = tasks.find(t => t.id === activeId);
      
      if (task && targetStatus && canTransitionStatus(task.status, targetStatus)) {
        try {
          await updateTask(activeId, { status: targetStatus });
        } catch (err) {
          console.error('Failed to update task status:', err);
        }
      }
      return;
    }

    const activeTaskData = tasks.find(t => t.id === activeId);
    const overTaskData = tasks.find(t => t.id === overId);

    if (activeTaskData && overTaskData && activeTaskData.status === overTaskData.status) {
      const sameStatusTasks = tasks.filter(t => t.status === activeTaskData.status);
      const oldIndex = sameStatusTasks.findIndex(t => t.id === activeId);
      const newIndex = sameStatusTasks.findIndex(t => t.id === overId);
      
      if (oldIndex !== newIndex) {
        arrayMove(sameStatusTasks, oldIndex, newIndex);
      }
    } else if (activeTaskData && overTaskData && activeTaskData.status !== overTaskData.status) {
      if (canTransitionStatus(activeTaskData.status, overTaskData.status)) {
        try {
          await updateTask(activeId, { status: overTaskData.status });
        } catch (err) {
          console.error('Failed to update task status:', err);
        }
      }
    }
  };

  const handleAddTask = (status) => {
    setCreateTaskStatus(status);
    setShowCreateTask(true);
  };

  const handleCreateTask = async (taskData) => {
    await createTask(taskData);
  };

  const handleUpdateTask = async (taskId, data) => {
    await updateTask(taskId, data);
    const updatedTask = tasks.find(t => t.id === taskId);
    if (updatedTask) {
      setSelectedTask({ ...updatedTask, ...data });
    }
  };

  const handleDeleteTask = async (taskId) => {
    await deleteTask(taskId);
    setSelectedTask(null);
  };

  const handleAddNote = async (taskId, content) => {
    await addTaskNote(taskId, content);
    const updatedTask = tasks.find(t => t.id === taskId);
    if (updatedTask) {
      const note = {
        id: Date.now().toString(),
        content,
        createdAt: new Date().toISOString()
      };
      setSelectedTask({
        ...updatedTask,
        notes: [...(updatedTask.notes || []), note]
      });
    }
  };

  const handleCreateIteration = async () => {
    if (!newIteration.name) return;
    await createIteration(newIteration);
    setNewIteration({ name: '', startDate: '', endDate: '' });
    setShowCreateIteration(false);
  };

  const getTasksByStatus = (status) => {
    return tasks.filter(t => t.status === status);
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">
          <div className="spinner"></div>
          <span>加载中...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📋 任务管理看板</h1>
        
        <div className="toolbar">
          <div className="toolbar-item">
            <label>迭代:</label>
            <select
              className="select-input"
              value={filters.iterationId}
              onChange={(e) => updateFilters({ iterationId: e.target.value })}
            >
              <option value="">全部迭代</option>
              {iterations.map(iter => (
                <option key={iter.id} value={iter.id}>{iter.name}</option>
              ))}
            </select>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setShowCreateIteration(true)}
            >
              + 新建
            </button>
          </div>
          
          <div className="toolbar-item">
            <label>成员:</label>
            <select
              className="select-input"
              value={filters.assigneeId}
              onChange={(e) => updateFilters({ assigneeId: e.target.value })}
            >
              <option value="">全部成员</option>
              {members.map(member => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
          </div>
          
          <div className="toolbar-item">
            <label>状态:</label>
            <select
              className="select-input"
              value={filters.status}
              onChange={(e) => updateFilters({ status: e.target.value })}
            >
              <option value="">全部状态</option>
              <option value="todo">待办</option>
              <option value="in_progress">进行中</option>
              <option value="done">已完成</option>
              <option value="closed">已关闭</option>
            </select>
          </div>
          
          <button
            className="btn btn-primary"
            onClick={() => handleAddTask('todo')}
          >
            + 新建任务
          </button>
        </div>
      </header>

      <main className="main-content">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="kanban-board">
            {Object.values(COLUMN_STATUS_MAP).map(column => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={getTasksByStatus(column.status)}
                members={members}
                tags={tags}
                onTaskClick={setSelectedTask}
                onAddTask={handleAddTask}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <TaskCard
                task={activeTask}
                members={members}
                tags={tags}
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      {selectedTask && (
        <TaskModal
          task={selectedTask}
          members={members}
          tags={tags}
          iterations={iterations}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
          onAddNote={handleAddNote}
        />
      )}

      {showCreateTask && (
        <CreateTaskModal
          initialStatus={createTaskStatus}
          members={members}
          tags={tags}
          iterations={iterations}
          currentIterationId={filters.iterationId}
          onClose={() => setShowCreateTask(false)}
          onCreate={handleCreateTask}
        />
      )}

      {showCreateIteration && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCreateIteration(false)}>
          <div className="modal-content">
            <div className="modal-header">
              <h2>新建迭代</h2>
              <button className="btn btn-icon" onClick={() => setShowCreateIteration(false)}>✕</button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>迭代名称 *</label>
                <input
                  type="text"
                  className="text-input"
                  value={newIteration.name}
                  onChange={(e) => setNewIteration(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="例如: Sprint 2 - 核心功能开发"
                  autoFocus
                />
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>开始日期</label>
                  <input
                    type="date"
                    className="text-input"
                    value={newIteration.startDate}
                    onChange={(e) => setNewIteration(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>结束日期</label>
                  <input
                    type="date"
                    className="text-input"
                    value={newIteration.endDate}
                    onChange={(e) => setNewIteration(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowCreateIteration(false)}
              >
                取消
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleCreateIteration}
                disabled={!newIteration.name.trim()}
              >
                创建迭代
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          background: '#de350b',
          color: 'white',
          padding: '12px 20px',
          borderRadius: '8px',
          zIndex: 2000
        }}>
          {error}
        </div>
      )}
    </div>
  );
}

export default App;
