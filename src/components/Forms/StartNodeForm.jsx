/* ── StartNodeForm ── */

import useWorkflowStore from '../../hooks/useWorkflowStore';
import KeyValueEditor from './KeyValueEditor';

export default function StartNodeForm({ node }) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const handleChange = (field, value) => {
    updateNodeData(node.id, { [field]: value });
  };

  return (
    <>
      <div className="form-group">
        <label htmlFor="start-title">Start Title</label>
        <input
          id="start-title"
          type="text"
          placeholder="e.g., Onboarding Starts"
          value={node.data.title || ''}
          onChange={(e) => handleChange('title', e.target.value)}
        />
      </div>

      <div className="form-section-title">Metadata</div>
      <div className="form-group">
        <label>Key-Value Pairs</label>
        <KeyValueEditor
          pairs={node.data.metadata || []}
          onChange={(pairs) => handleChange('metadata', pairs)}
          keyLabel="Key"
          valueLabel="Value"
        />
        <div className="form-hint">Optional metadata to pass along the workflow</div>
      </div>
    </>
  );
}
