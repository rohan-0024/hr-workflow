import { Play } from 'lucide-react';
import BaseNode from './BaseNode';

export default function StartNode({ id, data, selected }) {
  const metaCount = data.metadata?.length || 0;

  return (
    <BaseNode
      id={id}
      type="start"
      nodeColorClass="start"
      icon={Play}
      title={data.title}
      typeLabel="Start"
      selected={selected}
      targetHandle={false}
      sourceHandle={true}
    >
      {metaCount > 0 && (
        <div className="node-detail">
          <span>{metaCount} metadata field{metaCount !== 1 ? 's' : ''}</span>
        </div>
      )}
    </BaseNode>
  );
}
