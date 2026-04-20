/* ── Workflow Serializer ── */

/**
 * Serializes the workflow graph to a portable JSON format.
 */
export function serializeWorkflow(nodes, edges) {
  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    nodes: nodes.map((n) => ({
      id: n.id,
      type: n.type,
      position: n.position,
      data: { ...n.data },
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle || null,
      targetHandle: e.targetHandle || null,
    })),
  };
}

/**
 * Deserializes a workflow JSON back to React Flow nodes/edges.
 */
export function deserializeWorkflow(json) {
  if (!json || !json.nodes || !json.edges) {
    throw new Error('Invalid workflow JSON format');
  }

  const nodes = json.nodes.map((n) => ({
    id: n.id,
    type: n.type,
    position: n.position,
    data: { ...n.data },
  }));

  const edges = json.edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: e.sourceHandle || null,
    targetHandle: e.targetHandle || null,
    type: 'smoothstep',
    animated: true,
  }));

  return { nodes, edges };
}

/**
 * Download workflow as a JSON file.
 */
export function downloadWorkflow(nodes, edges, filename = 'workflow.json') {
  const data = serializeWorkflow(nodes, edges);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
