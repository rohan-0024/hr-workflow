import { ShieldCheck, UserCog } from 'lucide-react';
import { Badge } from '../UI';
import BaseNode from './BaseNode';

export default function ApprovalNode({ id, data, selected }) {
  return (
    <BaseNode
      id={id}
      type="approval"
      nodeColorClass="approval"
      icon={ShieldCheck}
      title={data.title}
      typeLabel="Approval"
      selected={selected}
    >
      {data.approverRole && (
        <div className="node-detail">
          <UserCog size={12} />
          <Badge variant="approval">{data.approverRole}</Badge>
        </div>
      )}
      {data.autoApproveThreshold > 0 && (
        <div className="node-detail">
          <span>Auto-approve: {data.autoApproveThreshold} days</span>
        </div>
      )}
    </BaseNode>
  );
}
