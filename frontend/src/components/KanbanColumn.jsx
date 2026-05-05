import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';

const COLUMN_STATUS_MAP = {
  todo: {
    id: 'todo',
    title: '待办',
    icon: '📋',
    status: 'todo'
  },
  in_progress: {
    id: 'in_progress',
    title: '进行中',
    icon: '🔄',
    status: 'in_progress'
  },
  done: {
    id: 'done',
    title: '已完成',
    icon: '✅',
    status: 'done'
  },
  closed: {
    id: 'closed',
    title: '已关闭',
    icon: '🔒',
    status: 'closed'
  }
};

function KanbanColumn({ column, tasks, members, tags, onTaskClick, onAddTask }) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { status: column.status }
  });

  const taskIds = tasks.map(t => t.id);

  return (
    <div className="kanban-column">
      <div className="column-header">
        <div className="column-title">
          <span>{column.icon}</span>
          <span>{column.title}</span>
          <span className="column-count">{tasks.length}</span>
        </div>
      </div>
      
      <div
        ref={setNodeRef}
        className={`column-content ${isOver ? 'is-over' : ''}`}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="empty-state">
              暂无任务
            </div>
          ) : (
            tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                members={members}
                tags={tags}
                onClick={() => onTaskClick(task)}
              />
            ))
          )}
        </SortableContext>
      </div>
      
      <button
        className="add-task-btn"
        onClick={() => onAddTask(column.status)}
      >
        <span>+</span>
        <span>添加任务</span>
      </button>
    </div>
  );
}

export { COLUMN_STATUS_MAP };
export default KanbanColumn;
