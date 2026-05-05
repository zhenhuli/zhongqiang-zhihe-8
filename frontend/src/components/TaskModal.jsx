import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

function TaskModal({ 
  task, 
  members, 
  tags, 
  iterations,
  onClose, 
  onUpdate,
  onDelete,
  onAddNote
}) {
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    title: task.title,
    description: task.description || '',
    assigneeId: task.assigneeId || '',
    priority: task.priority || 'medium',
    iterationId: task.iterationId || '',
    status: task.status,
    tags: task.tags || []
  });
  const [newNote, setNewNote] = useState('');
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);

  const assignee = members.find(m => m.id === task.assigneeId);
  const taskTags = task.tags?.map(tagId => tags.find(t => t.id === tagId)).filter(Boolean);
  const iteration = iterations.find(i => i.id === task.iterationId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onUpdate(task.id, formData);
    setEditMode(false);
  };

  const toggleTag = (tagId) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter(t => t !== tagId)
        : [...prev.tags, tagId]
    }));
  };

  const handleAddNote = async () => {
    if (newNote.trim()) {
      await onAddNote(task.id, newNote.trim());
      setNewNote('');
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      todo: '待办',
      in_progress: '进行中',
      done: '已完成',
      closed: '已关闭'
    };
    return labels[status] || status;
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      high: '高优先级',
      medium: '中优先级',
      low: '低优先级'
    };
    return labels[priority] || priority;
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>{editMode ? '编辑任务' : '任务详情'}</h2>
          <button className="btn btn-icon" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body">
          {editMode ? (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>任务标题 *</label>
                <input
                  type="text"
                  className="text-input"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>任务描述</label>
                <textarea
                  className="text-input"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              
              <div className="form-group">
                <label>指派给</label>
                <select
                  className="select-input"
                  value={formData.assigneeId}
                  onChange={(e) => setFormData(prev => ({ ...prev, assigneeId: e.target.value }))}
                >
                  <option value="">未指派</option>
                  {members.map(member => (
                    <option key={member.id} value={member.id}>{member.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>优先级</label>
                <select
                  className="select-input"
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
                >
                  <option value="high">高优先级</option>
                  <option value="medium">中优先级</option>
                  <option value="low">低优先级</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>迭代</label>
                <select
                  className="select-input"
                  value={formData.iterationId}
                  onChange={(e) => setFormData(prev => ({ ...prev, iterationId: e.target.value }))}
                >
                  <option value="">未指定</option>
                  {iterations.map(iter => (
                    <option key={iter.id} value={iter.id}>{iter.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>标签</label>
                <div className="tags-selector">
                  {tags.map(tag => (
                    <div
                      key={tag.id}
                      className={`tag-option ${formData.tags.includes(tag.id) ? 'selected' : ''}`}
                      onClick={() => toggleTag(tag.id)}
                    >
                      <div className="tag-dot" style={{ backgroundColor: tag.color }} />
                      <span>{tag.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditMode(false)}>
                  取消
                </button>
                <button type="submit" className="btn btn-primary">
                  保存
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="task-detail-info">
                <div className="info-item">
                  <span className="info-label">状态</span>
                  <span className="info-value">{getStatusLabel(task.status)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">优先级</span>
                  <span className="info-value">{getPriorityLabel(task.priority)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">指派给</span>
                  <span className="info-value">
                    {assignee ? (
                      <>
                        <div className="avatar" style={{ backgroundColor: assignee.color }}>
                          {assignee.avatar}
                        </div>
                        {assignee.name}
                      </>
                    ) : '未指派'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">迭代</span>
                  <span className="info-value">{iteration?.name || '未指定'}</span>
                </div>
              </div>
              
              {task.description && (
                <div className="form-group">
                  <label>描述</label>
                  <p style={{ color: 'var(--text-color)', lineHeight: 1.6 }}>
                    {task.description}
                  </p>
                </div>
              )}
              
              {taskTags.length > 0 && (
                <div className="form-group">
                  <label>标签</label>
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
                </div>
              )}
              
              <div className="notes-section">
                <h3>备注 ({task.notes?.length || 0})</h3>
                
                <div className="note-form">
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="添加备注..."
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleAddNote}
                    disabled={!newNote.trim()}
                  >
                    添加
                  </button>
                </div>
                
                {task.notes?.length > 0 ? (
                  <div className="notes-list">
                    {task.notes.slice().reverse().map(note => (
                      <div key={note.id} className="note-item">
                        <div className="note-content">{note.content}</div>
                        <div className="note-time">
                          {format(new Date(note.createdAt), 'yyyy年MM月dd日 HH:mm', { locale: zhCN })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">暂无备注</div>
                )}
              </div>
              
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    if (confirm('确定要删除这个任务吗？')) {
                      onDelete(task.id);
                      onClose();
                    }
                  }}
                >
                  删除任务
                </button>
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  关闭
                </button>
                <button type="button" className="btn btn-primary" onClick={() => setEditMode(true)}>
                  编辑
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskModal;
