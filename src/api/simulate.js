/* ── Mock Simulation API ── */

import { validateWorkflow } from '../utils/graphValidator';

/**
 * POST /simulate — accepts workflow JSON, returns step-by-step execution log
 */
export async function simulateWorkflow(workflowData) {
  // Simulate network delay
  await new Promise((r) => setTimeout(r, 500));

  const { nodes, edges } = workflowData;

  // 1. Validate first
  const validation = validateWorkflow(nodes, edges);
  if (!validation.isValid) {
    return {
      success: false,
      steps: [],
      errors: validation.errors.map((e) => e.message),
      duration: 0,
    };
  }

  // 2. Build adjacency list
  const adjacency = new Map();
  nodes.forEach((n) => adjacency.set(n.id, []));
  edges.forEach((e) => {
    if (adjacency.has(e.source)) {
      adjacency.get(e.source).push(e.target);
    }
  });

  // 3. Walk the graph BFS from start
  const startNode = nodes.find((n) => n.type === 'start');
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const visited = new Set();
  const steps = [];
  const queue = [startNode.id];
  let timestamp = Date.now();
  const STEP_DELAY = 800; // ms between steps for simulation feel

  while (queue.length > 0) {
    const currentId = queue.shift();
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const node = nodeMap.get(currentId);
    if (!node) continue;

    timestamp += STEP_DELAY;
    const step = generateStepResult(node, timestamp);
    steps.push(step);

    // Queue next nodes
    const neighbors = adjacency.get(currentId) || [];
    neighbors.forEach((nId) => {
      if (!visited.has(nId)) queue.push(nId);
    });
  }

  const totalDuration = steps.length * STEP_DELAY;

  return {
    success: true,
    steps,
    errors: [],
    duration: totalDuration,
  };
}

function generateStepResult(node, timestamp) {
  const typeMessages = {
    start: {
      status: 'completed',
      message: `Workflow initiated: "${node.data?.title || 'Start'}"`,
      details: node.data?.metadata?.length
        ? `Metadata: ${node.data.metadata.map((m) => `${m.key}=${m.value}`).join(', ')}`
        : 'No metadata configured',
    },
    task: {
      status: Math.random() > 0.1 ? 'completed' : 'warning',
      message: `Task "${node.data?.title || 'Untitled'}" assigned to ${node.data?.assignee || 'Unassigned'}`,
      details: node.data?.description || 'No description provided',
    },
    approval: {
      status: Math.random() > 0.15 ? 'completed' : 'pending',
      message: `Approval request sent to ${node.data?.approverRole || 'Manager'}`,
      details: node.data?.autoApproveThreshold
        ? `Auto-approve threshold: ${node.data.autoApproveThreshold} days`
        : 'Manual approval required',
    },
    automated: {
      status: Math.random() > 0.05 ? 'completed' : 'failed',
      message: `Executing automated action: "${node.data?.title || 'Action'}"`,
      details: node.data?.actionId
        ? `Action: ${node.data.actionId} — Parameters configured`
        : 'No action configured',
    },
    end: {
      status: 'completed',
      message: `Workflow completed: "${node.data?.title || 'End'}"`,
      details: node.data?.endMessage || 'Workflow finished successfully',
    },
  };

  const config = typeMessages[node.type] || {
    status: 'completed',
    message: 'Step executed',
    details: '',
  };

  return {
    nodeId: node.id,
    nodeType: node.type,
    title: node.data?.title || node.type,
    status: config.status,
    message: config.message,
    details: config.details,
    timestamp,
  };
}
