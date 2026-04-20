/* ── Workflow Graph Validator ── */

/**
 * Validates a workflow graph for structural correctness.
 * Returns { isValid, errors[] } where each error has { nodeId?, message, type }.
 */
export function validateWorkflow(nodes, edges) {
  const errors = [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // 1. Check for Start node
  const startNodes = nodes.filter((n) => n.type === 'start');
  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow must have a Start node', type: 'missing_start' });
  } else if (startNodes.length > 1) {
    startNodes.forEach((n) =>
      errors.push({ nodeId: n.id, message: 'Only one Start node allowed', type: 'duplicate_start' })
    );
  }

  // 2. Check for End node
  const endNodes = nodes.filter((n) => n.type === 'end');
  if (endNodes.length === 0) {
    errors.push({ message: 'Workflow must have an End node', type: 'missing_end' });
  }

  // 3. Start node should not have incoming edges
  startNodes.forEach((n) => {
    const incoming = edges.filter((e) => e.target === n.id);
    if (incoming.length > 0) {
      errors.push({ nodeId: n.id, message: 'Start node should not have incoming connections', type: 'start_has_incoming' });
    }
  });

  // 4. End nodes should not have outgoing edges
  endNodes.forEach((n) => {
    const outgoing = edges.filter((e) => e.source === n.id);
    if (outgoing.length > 0) {
      errors.push({ nodeId: n.id, message: 'End node should not have outgoing connections', type: 'end_has_outgoing' });
    }
  });

  // 5. Non-start/end nodes must have at least one incoming and one outgoing edge
  nodes.forEach((n) => {
    if (n.type === 'start' || n.type === 'end') return;
    const incoming = edges.filter((e) => e.target === n.id);
    const outgoing = edges.filter((e) => e.source === n.id);
    if (incoming.length === 0) {
      errors.push({ nodeId: n.id, message: `"${n.data?.title || n.type}" has no incoming connections`, type: 'disconnected_input' });
    }
    if (outgoing.length === 0) {
      errors.push({ nodeId: n.id, message: `"${n.data?.title || n.type}" has no outgoing connections`, type: 'disconnected_output' });
    }
  });

  // 6. Check reachability from Start node
  if (startNodes.length === 1) {
    const startId = startNodes[0].id;
    const adjacency = new Map();
    nodes.forEach((n) => adjacency.set(n.id, []));
    edges.forEach((e) => {
      if (adjacency.has(e.source)) {
        adjacency.get(e.source).push(e.target);
      }
    });

    const visited = new Set();
    const stack = [startId];
    while (stack.length > 0) {
      const current = stack.pop();
      if (visited.has(current)) continue;
      visited.add(current);
      (adjacency.get(current) || []).forEach((neighbor) => {
        if (!visited.has(neighbor)) stack.push(neighbor);
      });
    }

    nodes.forEach((n) => {
      if (!visited.has(n.id) && n.type !== 'start') {
        errors.push({ nodeId: n.id, message: `"${n.data?.title || n.type}" is unreachable from Start`, type: 'unreachable' });
      }
    });
  }

  // 7. Cycle detection (DFS)
  if (startNodes.length >= 1) {
    const adjacency = new Map();
    nodes.forEach((n) => adjacency.set(n.id, []));
    edges.forEach((e) => {
      if (adjacency.has(e.source)) {
        adjacency.get(e.source).push(e.target);
      }
    });

    const WHITE = 0, GRAY = 1, BLACK = 2;
    const color = new Map();
    nodes.forEach((n) => color.set(n.id, WHITE));

    let hasCycle = false;
    function dfs(nodeId) {
      color.set(nodeId, GRAY);
      for (const neighbor of adjacency.get(nodeId) || []) {
        if (color.get(neighbor) === GRAY) {
          hasCycle = true;
          return;
        }
        if (color.get(neighbor) === WHITE) {
          dfs(neighbor);
          if (hasCycle) return;
        }
      }
      color.set(nodeId, BLACK);
    }

    for (const n of nodes) {
      if (color.get(n.id) === WHITE) {
        dfs(n.id);
        if (hasCycle) break;
      }
    }

    if (hasCycle) {
      errors.push({ message: 'Workflow contains a cycle', type: 'cycle' });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Returns a map of nodeId → error messages for displaying on nodes
 */
export function getNodeErrorMap(errors) {
  const map = new Map();
  errors.forEach((err) => {
    if (err.nodeId) {
      if (!map.has(err.nodeId)) map.set(err.nodeId, []);
      map.get(err.nodeId).push(err.message);
    }
  });
  return map;
}
