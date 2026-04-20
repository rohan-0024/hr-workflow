/* ── WorkflowCanvas — React Flow canvas wrapper ── */

import { useCallback, useRef, useState, useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';

import useWorkflowStore from '../../hooks/useWorkflowStore';
import useValidation from '../../hooks/useValidation';
import { NODE_TYPES_CONFIG } from '../../utils/constants';

import StartNode from '../Nodes/StartNode';
import TaskNode from '../Nodes/TaskNode';
import ApprovalNode from '../Nodes/ApprovalNode';
import AutomatedStepNode from '../Nodes/AutomatedStepNode';
import EndNode from '../Nodes/EndNode';
import { Workflow } from 'lucide-react';

import './WorkflowCanvas.css';

// Define node types for React Flow
const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedStepNode,
  end: EndNode,
};

export default function WorkflowCanvas() {
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const onNodesChange = useWorkflowStore((s) => s.onNodesChange);
  const onEdgesChange = useWorkflowStore((s) => s.onEdgesChange);
  const onConnect = useWorkflowStore((s) => s.onConnect);
  const addNode = useWorkflowStore((s) => s.addNode);
  const selectNode = useWorkflowStore((s) => s.selectNode);
  const deselectAll = useWorkflowStore((s) => s.deselectAll);
  const { nodeErrorMap } = useValidation(nodes, edges);

  // Inject error flags into node data for rendering
  const nodesWithErrors = useMemo(() => {
    return nodes.map((n) => ({
      ...n,
      data: {
        ...n.data,
        hasError: nodeErrorMap.has(n.id),
      },
    }));
  }, [nodes, nodeErrorMap]);

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDraggingOver(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setIsDraggingOver(false);
  }, []);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDraggingOver(false);

      const type = e.dataTransfer.getData('application/reactflow');
      if (!type || !NODE_TYPES_CONFIG[type]) return;

      if (!reactFlowInstance || !reactFlowWrapper.current) return;

      const bounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = reactFlowInstance.screenToFlowPosition({
        x: e.clientX - bounds.left,
        y: e.clientY - bounds.top,
      });

      addNode(type, position);
    },
    [reactFlowInstance, addNode]
  );

  const onNodeClick = useCallback(
    (_, node) => {
      selectNode(node.id);
    },
    [selectNode]
  );

  const onPaneClick = useCallback(() => {
    deselectAll();
  }, [deselectAll]);

  const defaultEdgeOptions = useMemo(
    () => ({
      type: 'smoothstep',
      animated: true,
      style: { strokeWidth: 2 },
    }),
    []
  );

  return (
    <div
      className="canvas-wrapper"
      ref={reactFlowWrapper}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div className={`canvas-drop-indicator ${isDraggingOver ? 'active' : ''}`} />

      {nodes.length === 0 && (
        <div className="canvas-empty-state">
          <Workflow size={64} />
          <h3>Design Your Workflow</h3>
          <p>Drag nodes from the left sidebar onto this canvas to start building your HR workflow</p>
        </div>
      )}

      <ReactFlow
        nodes={nodesWithErrors}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        snapToGrid
        snapGrid={[16, 16]}
        deleteKeyCode={['Backspace', 'Delete']}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="var(--border-subtle)"
        />
        <Controls position="bottom-left" />
        <MiniMap
          position="bottom-right"
          nodeColor={(n) => {
            const colors = {
              start: '#22c55e',
              task: '#3b82f6',
              approval: '#f59e0b',
              automated: '#a855f7',
              end: '#ef4444',
            };
            return colors[n.type] || '#6b7090';
          }}
          maskColor="rgba(15, 17, 23, 0.8)"
          style={{ border: '1px solid var(--border-default)' }}
        />
      </ReactFlow>
    </div>
  );
}
