import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

function TaskCard({ task, members, tags, onClick }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  const assignee = members.find(m => m.id === task.assigneeId);
  const taskTags = task.tags?.map(tagId => tags.find(t => t.id === tagId)).filter(Boolean);

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return 'priority-medium';
    }
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 'high': return '高优先级';
      case 'medium': return '中优先级';
      case 'low': return '低优先级';
      default: return '中优先级';
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`task-card ${isDragging ? 'dragging' : ''}`}
      onClick={(e) => {
        if (!isDragging) {
          onClick?.();
        }
      }}
    >
      <div className={`task-priority ${getPriorityClass(task.priority)}`}>
        {getPriorityLabel(task.priority)}
      </div>
      
      <div className="task-title">{task.title}</div>
      
      {task.description && (
        <div className="task-description">{task.description}</div>
      )}
      
      {taskTags.length > 0 && (
        <div className="task-tags">
          {taskTags.map(tag => (
            <span
              key={tag.id}
              className="task-tag"
              style={{ backgroundColor: tag.color }}
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}
      
      <div className="task-footer">
        {assignee ? (
          <div className="task-assignee">
            <div
              className="avatar"
              style={{ backgroundColor: assignee.color }}
            >
              {assignee.avatar}
            </div>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {assignee.name}
            </span>
          </div>
        ) : (
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            未指派
          </div>
        )}
        
        {task.notes?.length > 0 && (
          <div className="task-notes-count">
            <span>💬</span>
            <span>{task.notes.length}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskCard;
