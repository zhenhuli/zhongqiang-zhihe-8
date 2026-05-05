import React, { useState } from 'react';

function CreateTaskModal({ 
  initialStatus = 'todo',
  members, 
  tags, 
  iterations,
  currentIterationId,
  onClose, 
  onCreate 
}) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assigneeId: '',
    priority: 'medium',
    iterationId: currentIterationId || '',
    status: initialStatus,
    tags: []
  });

  const toggleTag = (tagId) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tagId)
        ? prev.tags.filter(t => t !== tagId)
        : [...prev.tags, tagId]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    
    await onCreate({
      ...formData,
      title: formData.title.trim()
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>新建任务</h2>
          <button className="btn btn-icon" onClick={onClose}>✕</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>任务标题 *</label>
              <input
                type="text"
                className="text-input"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="输入任务标题..."
                autoFocus
              />
            </div>
            
            <div className="form-group">
              <label>任务描述</label>
              <textarea
                className="text-input"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="输入任务描述..."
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
          </div>
          
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="btn btn-primary" disabled={!formData.title.trim()}>
              创建任务
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTaskModal;
