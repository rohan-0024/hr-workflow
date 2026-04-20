import { Zap, Settings } from 'lucide-react';
import { Badge } from '../UI';
import BaseNode from './BaseNode';

export default function AutomatedStepNode({ id, data, selected }) {
  return (
    <BaseNode
      id={id}
      type="automated"
      nodeColorClass="automated"
      icon={Zap}
      title={data.title}
      typeLabel="Automated"
      selected={selected}
    >
      {data.actionId && (
        <div className="node-detail">
          <Settings size={12} />
          <Badge variant="automated">{data.actionId}</Badge>
        </div>
      )}
      {!data.actionId && (
        <div className="node-detail" style={{ color: 'var(--text-muted)' }}>
          <span>No action configured</span>
        </div>
      )}
    </BaseNode>
  );
}
