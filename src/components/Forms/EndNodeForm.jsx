/* ── EndNodeForm ── */

import useWorkflowStore from '../../hooks/useWorkflowStore';
import { Toggle } from '../UI';

export default function EndNodeForm({ node }) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const handleChange = (field, value) => {
    updateNodeData(node.id, { [field]: value });
  };

  return (
    <>
      <div className="form-group">
        <label htmlFor="end-title">Title</label>
        <input
          id="end-title"
          type="text"
          placeholder="e.g., Onboarding Complete"
          value={node.data.title || ''}
          onChange={(e) => handleChange('title', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="end-message">End Message</label>
        <textarea
          id="end-message"
          placeholder="Message to display when workflow ends..."
          value={node.data.endMessage || ''}
          onChange={(e) => handleChange('endMessage', e.target.value)}
          rows={3}
        />
      </div>

      <div className="form-group">
        <label>Summary</label>
        <Toggle
          checked={node.data.showSummary || false}
          onChange={(val) => handleChange('showSummary', val)}
          label="Show workflow summary on completion"
        />
      </div>
    </>
  );
}
