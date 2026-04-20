import { Square, FileText } from 'lucide-react';
import BaseNode from './BaseNode';

export default function EndNode({ id, data, selected }) {
  return (
    <BaseNode
      id={id}
      type="end"
      nodeColorClass="end"
      icon={Square}
      title={data.title}
      typeLabel="End"
      selected={selected}
      sourceHandle={false}
      targetHandle={true}
    >
      {data.showSummary && (
        <div className="node-detail">
          <FileText size={12} />
          <span>Summary enabled</span>
        </div>
      )}
      {data.endMessage && (
        <div className="node-detail">
          <span style={{ 
            overflow: 'hidden', 
            textOverflow: 'ellipsis', 
            whiteSpace: 'nowrap',
            maxWidth: '180px',
          }}>
            {data.endMessage}
          </span>
        </div>
      )}
    </BaseNode>
  );
}
