/* ── ApprovalNodeForm ── */

import useWorkflowStore from '../../hooks/useWorkflowStore';
import { APPROVER_ROLES } from '../../utils/constants';

export default function ApprovalNodeForm({ node }) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);

  const handleChange = (field, value) => {
    updateNodeData(node.id, { [field]: value });
  };

  return (
    <>
      <div className="form-group">
        <label htmlFor="approval-title">Title</label>
        <input
          id="approval-title"
          type="text"
          placeholder="e.g., Manager Approval"
          value={node.data.title || ''}
          onChange={(e) => handleChange('title', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="approval-role">Approver Role</label>
        <select
          id="approval-role"
          value={node.data.approverRole || 'Manager'}
          onChange={(e) => handleChange('approverRole', e.target.value)}
        >
          {APPROVER_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
        <div className="form-hint">Select the role responsible for approval</div>
      </div>

      <div className="form-group">
        <label htmlFor="approval-threshold">Auto-Approve Threshold (days)</label>
        <input
          id="approval-threshold"
          type="number"
          min="0"
          max="365"
          placeholder="0 = manual approval"
          value={node.data.autoApproveThreshold || 0}
          onChange={(e) => handleChange('autoApproveThreshold', parseInt(e.target.value, 10) || 0)}
        />
        <div className="form-hint">
          Set to 0 for manual approval. Otherwise, auto-approves after this many days.
        </div>
      </div>
    </>
  );
}
