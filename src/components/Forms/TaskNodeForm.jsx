/* ── TaskNodeForm ── */

import { useState } from 'react';
import useWorkflowStore from '../../hooks/useWorkflowStore';
import KeyValueEditor from './KeyValueEditor';

export default function TaskNodeForm({ node }) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const [titleTouched, setTitleTouched] = useState(false);

  const handleChange = (field, value) => {
    updateNodeData(node.id, { [field]: value });
  };

  const titleError = titleTouched && !node.data.title?.trim();

  return (
    <>
      <div className="form-group">
        <label htmlFor="task-title">Title *</label>
        <input
          id="task-title"
          type="text"
          placeholder="e.g., Collect Documents"
          value={node.data.title || ''}
          onChange={(e) => handleChange('title', e.target.value)}
          onBlur={() => setTitleTouched(true)}
          style={titleError ? { borderColor: 'var(--accent-danger)' } : {}}
        />
        {titleError && <div className="form-error">Title is required</div>}
      </div>

      <div className="form-group">
        <label htmlFor="task-desc">Description</label>
        <textarea
          id="task-desc"
          placeholder="Describe the task..."
          value={node.data.description || ''}
          onChange={(e) => handleChange('description', e.target.value)}
          rows={3}
        />
      </div>

      <div className="form-group">
        <label htmlFor="task-assignee">Assignee</label>
        <input
          id="task-assignee"
          type="text"
          placeholder="e.g., John Smith"
          value={node.data.assignee || ''}
          onChange={(e) => handleChange('assignee', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="task-due">Due Date</label>
        <input
          id="task-due"
          type="date"
          value={node.data.dueDate || ''}
          onChange={(e) => handleChange('dueDate', e.target.value)}
        />
      </div>

      <div className="form-section-title">Custom Fields</div>
      <div className="form-group">
        <KeyValueEditor
          pairs={node.data.customFields || []}
          onChange={(pairs) => handleChange('customFields', pairs)}
          keyLabel="Field Name"
          valueLabel="Field Value"
        />
      </div>
    </>
  );
}
