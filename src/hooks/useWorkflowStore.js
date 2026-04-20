/* ── Zustand Workflow Store ── */

import { create } from 'zustand';
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from 'reactflow';
import { nanoid } from 'nanoid';
import { NODE_TYPES_CONFIG, EDGE_DEFAULTS } from '../utils/constants';

const MAX_HISTORY = 50;

const useWorkflowStore = create((set, get) => ({
  // ── State ──
  nodes: [],
  edges: [],
  selectedNodeId: null,

  // Undo/Redo
  history: [],
  historyIndex: -1,

  // ── Snapshot for undo/redo ──
  _pushHistory: () => {
    const { nodes, edges, history, historyIndex } = get();
    const snapshot = {
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
    };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(snapshot);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    const prev = history[historyIndex - 1];
    set({
      nodes: JSON.parse(JSON.stringify(prev.nodes)),
      edges: JSON.parse(JSON.stringify(prev.edges)),
      historyIndex: historyIndex - 1,
      selectedNodeId: null,
    });
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const next = history[historyIndex + 1];
    set({
      nodes: JSON.parse(JSON.stringify(next.nodes)),
      edges: JSON.parse(JSON.stringify(next.edges)),
      historyIndex: historyIndex + 1,
      selectedNodeId: null,
    });
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

  // ── React Flow Handlers ──
  onNodesChange: (changes) => {
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes),
    }));
  },

  onEdgesChange: (changes) => {
    set((state) => ({
      edges: applyEdgeChanges(changes, state.edges),
    }));
  },

  onConnect: (connection) => {
    get()._pushHistory();
    set((state) => ({
      edges: addEdge(
        {
          ...connection,
          id: `edge-${nanoid(8)}`,
          ...EDGE_DEFAULTS,
        },
        state.edges
      ),
    }));
  },

  // ── Node Actions ──
  addNode: (type, position) => {
    const config = NODE_TYPES_CONFIG[type];
    if (!config) return;

    get()._pushHistory();
    const id = `${type}-${nanoid(8)}`;
    const newNode = {
      id,
      type,
      position,
      data: { ...config.defaultData },
    };

    set((state) => ({
      nodes: [...state.nodes, newNode],
      selectedNodeId: id,
    }));

    return id;
  },

  updateNodeData: (nodeId, dataUpdate) => {
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...dataUpdate } } : n
      ),
    }));
  },

  removeNode: (nodeId) => {
    get()._pushHistory();
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      edges: state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    }));
  },

  removeEdge: (edgeId) => {
    get()._pushHistory();
    set((state) => ({
      edges: state.edges.filter((e) => e.id !== edgeId),
    }));
  },

  // ── Selection ──
  selectNode: (nodeId) => {
    set({ selectedNodeId: nodeId });
  },

  deselectAll: () => {
    set({ selectedNodeId: null });
  },

  // ── Bulk setters (for import) ──
  setNodes: (nodes) => {
    get()._pushHistory();
    set({ nodes, selectedNodeId: null });
  },

  setEdges: (edges) => {
    set({ edges });
  },

  loadWorkflow: (nodes, edges) => {
    get()._pushHistory();
    set({ nodes, edges, selectedNodeId: null });
  },

  clearWorkflow: () => {
    get()._pushHistory();
    set({ nodes: [], edges: [], selectedNodeId: null });
  },

  // ── Getters ──
  getSelectedNode: () => {
    const { nodes, selectedNodeId } = get();
    return nodes.find((n) => n.id === selectedNodeId) || null;
  },
}));

// Expose store for dev testing
if (import.meta.env.DEV) {
  window.__store = useWorkflowStore;
}

export default useWorkflowStore;
