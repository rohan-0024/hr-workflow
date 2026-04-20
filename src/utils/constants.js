/* ── Node Type Definitions, Colors & Defaults ── */

export const NODE_TYPES_CONFIG = {
  start: {
    type: 'start',
    label: 'Start Node',
    description: 'Workflow entry point',
    color: 'var(--node-start)',
    bgColor: 'var(--node-start-bg)',
    borderColor: 'var(--node-start-border)',
    icon: 'Play',
    defaultData: {
      title: 'Start',
      metadata: [],
    },
  },
  task: {
    type: 'task',
    label: 'Task Node',
    description: 'Human task step',
    color: 'var(--node-task)',
    bgColor: 'var(--node-task-bg)',
    borderColor: 'var(--node-task-border)',
    icon: 'ClipboardList',
    defaultData: {
      title: 'New Task',
      description: '',
      assignee: '',
      dueDate: '',
      customFields: [],
    },
  },
  approval: {
    type: 'approval',
    label: 'Approval Node',
    description: 'Manager/HR approval',
    color: 'var(--node-approval)',
    bgColor: 'var(--node-approval-bg)',
    borderColor: 'var(--node-approval-border)',
    icon: 'ShieldCheck',
    defaultData: {
      title: 'Approval',
      approverRole: 'Manager',
      autoApproveThreshold: 0,
    },
  },
  automated: {
    type: 'automated',
    label: 'Automated Step',
    description: 'System-triggered action',
    color: 'var(--node-automated)',
    bgColor: 'var(--node-automated-bg)',
    borderColor: 'var(--node-automated-border)',
    icon: 'Zap',
    defaultData: {
      title: 'Automated Action',
      actionId: '',
      actionParams: {},
    },
  },
  end: {
    type: 'end',
    label: 'End Node',
    description: 'Workflow completion',
    color: 'var(--node-end)',
    bgColor: 'var(--node-end-bg)',
    borderColor: 'var(--node-end-border)',
    icon: 'Square',
    defaultData: {
      title: 'End',
      endMessage: '',
      showSummary: false,
    },
  },
};

export const APPROVER_ROLES = [
  'Manager',
  'HRBP',
  'Director',
  'VP',
  'C-Suite',
];

export const EDGE_DEFAULTS = {
  type: 'smoothstep',
  animated: true,
  style: { strokeWidth: 2 },
};
