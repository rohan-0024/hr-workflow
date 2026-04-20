/* ── ExecutionTimeline — renders step-by-step results ── */

import { CheckCircle, XCircle, AlertTriangle, Clock, Play, ClipboardList, ShieldCheck, Zap, Square } from 'lucide-react';

const NODE_ICONS = {
  start: Play,
  task: ClipboardList,
  approval: ShieldCheck,
  automated: Zap,
  end: Square,
};

const STATUS_ICONS = {
  completed: CheckCircle,
  failed: XCircle,
  warning: AlertTriangle,
  pending: Clock,
};

export default function ExecutionTimeline({ steps }) {
  if (!steps || steps.length === 0) return null;

  return (
    <div className="timeline">
      {steps.map((step, index) => {
        const NodeIcon = NODE_ICONS[step.nodeType] || Play;
        const StatusIcon = STATUS_ICONS[step.status] || CheckCircle;

        return (
          <div
            key={step.nodeId}
            className="timeline-step"
            style={{
              animation: `stepReveal 0.3s ease ${index * 0.12}s both`,
            }}
          >
            <div className={`timeline-dot ${step.status}`}>
              <StatusIcon size={16} />
            </div>

            <div className="timeline-content">
              <div className="timeline-title">
                {step.title}
              </div>
              <div className="timeline-message">{step.message}</div>
              {step.details && (
                <div className="timeline-details">{step.details}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
