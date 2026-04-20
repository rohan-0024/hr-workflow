/* ── NodeFormPanel — routes to the correct form based on node type ── */

import { X, Play, ClipboardList, ShieldCheck, Zap, Square, MousePointer } from 'lucide-react';
import useWorkflowStore from '../../hooks/useWorkflowStore';
import StartNodeForm from './StartNodeForm';
import TaskNodeForm from './TaskNodeForm';
import ApprovalNodeForm from './ApprovalNodeForm';
import AutomatedStepForm from './AutomatedStepForm';
import EndNodeForm from './EndNodeForm';
import { Badge } from '../UI';
import './Forms.css';

const FORM_MAP = {
  start: StartNodeForm,
  task: TaskNodeForm,
  approval: ApprovalNodeForm,
  automated: AutomatedStepForm,
  end: EndNodeForm,
};

const ICON_MAP = {
  start: Play,
  task: ClipboardList,
  approval: ShieldCheck,
  automated: Zap,
  end: Square,
};

const TYPE_LABEL = {
  start: 'Start Node',
  task: 'Task Node',
  approval: 'Approval Node',
  automated: 'Automated Step',
  end: 'End Node',
};

export default function NodeFormPanel() {
  const selectedNodeId = useWorkflowStore((s) => s.selectedNodeId);
  const nodes = useWorkflowStore((s) => s.nodes);
  const deselectAll = useWorkflowStore((s) => s.deselectAll);

  const node = nodes.find((n) => n.id === selectedNodeId);

  // Show empty state if no node selected
  if (!node) {
    return (
      <div className="form-panel-empty">
        <MousePointer size={40} />
        <p>Select a node on the canvas to edit its configuration</p>
      </div>
    );
  }

  const FormComponent = FORM_MAP[node.type];
  const Icon = ICON_MAP[node.type];

  if (!FormComponent) {
    return (
      <div className="form-panel-empty">
        <p>Unknown node type: {node.type}</p>
      </div>
    );
  }

  return (
    <div className="form-panel" key={node.id}>
      <div className="form-panel-header">
        <div className="form-panel-title">
          {Icon && <Icon size={18} style={{ color: `var(--node-${node.type === 'automated' ? 'automated' : node.type})` }} />}
          <h3>Configure</h3>
          <Badge variant={node.type}>{TYPE_LABEL[node.type]}</Badge>
        </div>
        <button className="form-panel-close" onClick={deselectAll} title="Close panel">
          <X size={16} />
        </button>
      </div>

      <div className="form-panel-body">
        <FormComponent node={node} />
      </div>
    </div>
  );
}
