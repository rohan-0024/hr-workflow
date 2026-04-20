/* ── BaseNode — shared shell for all custom nodes ── */

import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { X } from 'lucide-react';
import useWorkflowStore from '../../hooks/useWorkflowStore';
import './Nodes.css';

function BaseNode({
  id,
  type,
  nodeColorClass,
  icon: Icon,
  title,
  typeLabel,
  children,
  selected,
  hasError,
  sourceHandle = true,
  targetHandle = true,
}) {
  const { selectNode, removeNode } = useWorkflowStore();

  return (
    <div
      className={`workflow-node node-${nodeColorClass} ${selected ? 'selected' : ''} ${hasError ? 'has-error' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        selectNode(id);
      }}
    >
      {/* Delete button */}
      <button
        className="node-delete-btn"
        onClick={(e) => {
          e.stopPropagation();
          removeNode(id);
        }}
        title="Delete node"
      >
        <X size={12} />
      </button>

      {/* Target handle (input) */}
      {targetHandle && (
        <Handle
          type="target"
          position={Position.Top}
          id={`${id}-target`}
        />
      )}

      {/* Header */}
      <div className="node-header">
        <div className="node-icon">
          <Icon size={18} />
        </div>
        <div className="node-header-text">
          <div className="node-title">{title || typeLabel}</div>
          <div className="node-type-label">{typeLabel}</div>
        </div>
      </div>

      {/* Body (node-specific content) */}
      {children && <div className="node-body">{children}</div>}

      {/* Source handle (output) */}
      {sourceHandle && (
        <Handle
          type="source"
          position={Position.Bottom}
          id={`${id}-source`}
        />
      )}
    </div>
  );
}

export default memo(BaseNode);
