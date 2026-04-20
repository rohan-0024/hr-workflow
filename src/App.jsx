/* ── App — Root layout ── */

import { useCallback, useRef } from 'react';
import {
  Workflow,
  Download,
  Upload,
  Undo2,
  Redo2,
  GitBranch,
  Box,
} from 'lucide-react';
import { ReactFlowProvider } from 'reactflow';
import useWorkflowStore from './hooks/useWorkflowStore';
import { downloadWorkflow } from './utils/serializer';
import { deserializeWorkflow } from './utils/serializer';

import NodePalette from './components/Sidebar/NodePalette';
import WorkflowCanvas from './components/Canvas/WorkflowCanvas';
import NodeFormPanel from './components/Forms/NodeFormPanel';
import SandboxPanel from './components/Sandbox/SandboxPanel';
import { Button } from './components/UI';

import './App.css';

function App() {
  const fileInputRef = useRef(null);

  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const undo = useWorkflowStore((s) => s.undo);
  const redo = useWorkflowStore((s) => s.redo);
  const canUndo = useWorkflowStore((s) => s.canUndo);
  const canRedo = useWorkflowStore((s) => s.canRedo);
  const loadWorkflow = useWorkflowStore((s) => s.loadWorkflow);

  const handleExport = useCallback(() => {
    downloadWorkflow(nodes, edges, 'hr-workflow.json');
  }, [nodes, edges]);

  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const json = JSON.parse(evt.target.result);
          const { nodes: importedNodes, edges: importedEdges } = deserializeWorkflow(json);
          loadWorkflow(importedNodes, importedEdges);
        } catch (err) {
          alert('Failed to import workflow: ' + err.message);
        }
      };
      reader.readAsText(file);
      // Reset file input
      e.target.value = '';
    },
    [loadWorkflow]
  );

  const nodeCount = nodes.length;
  const edgeCount = edges.length;

  return (
    <ReactFlowProvider>
      <div className="app-container">
        {/* Header */}
        <header className="app-header">
          <div className="header-left">
            <div className="header-logo">
              <Workflow size={22} />
              <span>FlowForge</span>
            </div>
            <div className="header-divider" />
            <span className="header-workflow-name">HR Workflow Designer</span>
          </div>

          <div className="header-right">
            {/* Stats */}
            <div className="header-stats">
              <div className="header-stat">
                <Box size={13} />
                <strong>{nodeCount}</strong> nodes
              </div>
              <div className="header-stat">
                <GitBranch size={13} />
                <strong>{edgeCount}</strong> edges
              </div>
            </div>

            {/* Undo/Redo */}
            <Button
              variant="ghost"
              size="sm"
              icon={Undo2}
              onClick={undo}
              disabled={!canUndo()}
              title="Undo (Ctrl+Z)"
            />
            <Button
              variant="ghost"
              size="sm"
              icon={Redo2}
              onClick={redo}
              disabled={!canRedo()}
              title="Redo (Ctrl+Y)"
            />

            <div className="header-divider" />

            {/* Import/Export */}
            <Button variant="secondary" size="sm" icon={Upload} onClick={handleImport}>
              Import
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={Download}
              onClick={handleExport}
              disabled={nodes.length === 0}
            >
              Export
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>
        </header>

        {/* Main */}
        <div className="app-main">
          {/* Left Sidebar — Node Palette */}
          <NodePalette />

          {/* Center — Canvas + Sandbox */}
          <div className="canvas-column">
            <div className="canvas-area">
              <WorkflowCanvas />
              {/* Right Panel — Node Form */}
              <NodeFormPanel />
            </div>
            <SandboxPanel />
          </div>
        </div>
      </div>
    </ReactFlowProvider>
  );
}

export default App;
