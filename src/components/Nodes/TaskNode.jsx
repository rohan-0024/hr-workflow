import { ClipboardList, User, Calendar } from 'lucide-react';
import BaseNode from './BaseNode';

export default function TaskNode({ id, data, selected }) {
  return (
    <BaseNode
      id={id}
      type="task"
      nodeColorClass="task"
      icon={ClipboardList}
      title={data.title}
      typeLabel="Task"
      selected={selected}
    >
      {data.assignee && (
        <div className="node-detail">
          <User size={12} />
          <span>{data.assignee}</span>
        </div>
      )}
      {data.dueDate && (
        <div className="node-detail">
          <Calendar size={12} />
          <span>{data.dueDate}</span>
        </div>
      )}
    </BaseNode>
  );
}
