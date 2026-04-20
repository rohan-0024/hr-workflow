/* ── AutomatedStepForm — with dynamic params from mock API ── */

import useWorkflowStore from '../../hooks/useWorkflowStore';
import useAutomations from '../../hooks/useAutomations';
import { Loader } from 'lucide-react';

export default function AutomatedStepForm({ node }) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const { automations, loading } = useAutomations();

  const handleChange = (field, value) => {
    updateNodeData(node.id, { [field]: value });
  };

  const handleActionChange = (actionId) => {
    // Reset params when action changes
    handleChange('actionId', actionId);
    handleChange('actionParams', {});
  };

  const handleParamChange = (paramName, value) => {
    const currentParams = node.data.actionParams || {};
    handleChange('actionParams', { ...currentParams, [paramName]: value });
  };

  const selectedAction = automations.find((a) => a.id === node.data.actionId);

  return (
    <>
      <div className="form-group">
        <label htmlFor="auto-title">Title</label>
        <input
          id="auto-title"
          type="text"
          placeholder="e.g., Send Welcome Email"
          value={node.data.title || ''}
          onChange={(e) => handleChange('title', e.target.value)}
        />
      </div>

      <div className="form-group">
        <label htmlFor="auto-action">Action</label>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', padding: '8px 0' }}>
            <Loader size={14} style={{ animation: 'pulse 1.5s infinite' }} />
            <span style={{ fontSize: '0.82rem' }}>Loading actions...</span>
          </div>
        ) : (
          <select
            id="auto-action"
            value={node.data.actionId || ''}
            onChange={(e) => handleActionChange(e.target.value)}
          >
            <option value="">Select an action...</option>
            {automations.map((action) => (
              <option key={action.id} value={action.id}>
                {action.label}
              </option>
            ))}
          </select>
        )}
        {selectedAction && (
          <div className="form-hint">{selectedAction.description}</div>
        )}
      </div>

      {/* Dynamic parameters based on selected action */}
      {selectedAction && selectedAction.params.length > 0 && (
        <>
          <div className="form-section-title">Action Parameters</div>
          <div className="param-grid">
            {selectedAction.params.map((param) => (
              <div className="form-group" key={param}>
                <label htmlFor={`param-${param}`}>{formatParamLabel(param)}</label>
                <input
                  id={`param-${param}`}
                  type="text"
                  placeholder={`Enter ${param}...`}
                  value={(node.data.actionParams || {})[param] || ''}
                  onChange={(e) => handleParamChange(param, e.target.value)}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function formatParamLabel(param) {
  return param
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}
