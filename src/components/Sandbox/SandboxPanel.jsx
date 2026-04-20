/* ── SandboxPanel — workflow testing & simulation ── */

import { useState } from 'react';
import {
  Play,
  ChevronDown,
  AlertCircle,
  CheckCircle2,
  Loader,
  Beaker,
  RotateCcw,
} from 'lucide-react';
import useWorkflowStore from '../../hooks/useWorkflowStore';
import useSimulation from '../../hooks/useSimulation';
import useValidation from '../../hooks/useValidation';
import ExecutionTimeline from './ExecutionTimeline';
import { Button, Badge } from '../UI';
import './Sandbox.css';

export default function SandboxPanel() {
  const [collapsed, setCollapsed] = useState(false);
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const { result, loading, runSimulation, clearResult } = useSimulation();
  const { isValid, errors } = useValidation(nodes, edges);

  const handleRunSimulation = () => {
    runSimulation(nodes, edges);
  };

  const handleClear = () => {
    clearResult();
  };

  return (
    <div className={`sandbox-panel ${collapsed ? 'collapsed' : ''}`}>
      {/* Header */}
      <div className="sandbox-header" onClick={() => setCollapsed(!collapsed)}>
        <div className="sandbox-header-left">
          <Beaker size={16} style={{ color: 'var(--accent-primary)' }} />
          <h3>Workflow Sandbox</h3>
          {nodes.length > 0 && (
            <Badge variant={isValid ? 'success' : 'error'}>
              {isValid ? 'Valid' : `${errors.length} issue${errors.length !== 1 ? 's' : ''}`}
            </Badge>
          )}
          {result?.success && (
            <Badge variant="success">
              {result.steps.length} steps · {result.duration}ms
            </Badge>
          )}
        </div>

        <div className="sandbox-header-right">
          {!collapsed && (
            <>
              {result && (
                <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleClear(); }} icon={RotateCcw}>
                  Clear
                </Button>
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={(e) => { e.stopPropagation(); handleRunSimulation(); }}
                disabled={loading || nodes.length === 0}
                icon={loading ? Loader : Play}
              >
                {loading ? 'Simulating...' : 'Run Simulation'}
              </Button>
            </>
          )}
          <ChevronDown
            size={16}
            className={`chevron-icon ${collapsed ? 'collapsed' : ''}`}
            style={{ color: 'var(--text-tertiary)' }}
          />
        </div>
      </div>

      {/* Body */}
      {!collapsed && (
        <div className="sandbox-body">
          {/* Loading */}
          {loading && (
            <div className="sandbox-loading">
              <Loader size={20} />
              <span>Running simulation...</span>
            </div>
          )}

          {/* No result yet */}
          {!loading && !result && (
            <div className="sandbox-empty">
              <Beaker size={36} />
              <p>Click "Run Simulation" to test your workflow</p>
            </div>
          )}

          {/* Simulation errors (validation failures) */}
          {!loading && result && !result.success && (
            <div className="sandbox-errors">
              {result.errors.map((err, i) => (
                <div key={i} className="sandbox-error-item">
                  <AlertCircle size={14} />
                  <span>{err}</span>
                </div>
              ))}
            </div>
          )}

          {/* Success result */}
          {!loading && result && result.success && (
            <>
              <div className="sandbox-success-banner">
                <CheckCircle2 size={16} />
                <span>
                  Simulation completed — {result.steps.length} steps executed in {result.duration}ms
                </span>
              </div>
              <ExecutionTimeline steps={result.steps} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
