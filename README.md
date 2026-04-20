# FlowForge — HR Workflow Designer

A visual, drag-and-drop HR Workflow Designer built with **React 19**, **React Flow**, and **Zustand**. HR admins can create, configure, and simulate internal workflows such as employee onboarding, leave approval, and document verification — all within a single-page application.

![FlowForge Screenshot](src/assets/hero.png)

---

## Table of Contents

- [How to Run](#how-to-run)
- [Architecture](#architecture)
- [Design Decisions](#design-decisions)
- [Features](#features)
- [Mock API Layer](#mock-api-layer)
- [Workflow Validation](#workflow-validation)
- [Assumptions](#assumptions)
- [Completed vs. Future Work](#completed-vs-future-work)

---

## How to Run

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Open in browser
#    → http://localhost:5173
```

**Prerequisites:** Node.js 18+ and npm 9+.

A sample workflow is included at `public/sample-workflow.json` — use the **Import** button in the header to load it and explore all features immediately.

---

## Architecture

### Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Build tool | **Vite 8** | Sub-second HMR, zero-config for React |
| UI framework | **React 19** | Latest concurrent features, JSX transform |
| Flow canvas | **React Flow 11** | Industry-standard node-graph library with built-in pan/zoom, minimap, and edge routing |
| State management | **Zustand 5** | Minimal boilerplate, selector-based re-renders, no provider wrapper needed |
| Styling | **Vanilla CSS** with custom properties | Full design-system control, no framework lock-in, CSS variables for theming |
| Icons | **Lucide React** | Tree-shakable, consistent stroke-style icons |
| IDs | **nanoid** | Compact, URL-safe unique IDs for nodes and edges |

### Folder Structure

```
hr-workflow/
├── public/
│   └── sample-workflow.json        # Pre-built demo workflow for import
│
├── src/
│   ├── api/                        # Mock API layer
│   │   ├── automations.js          #   GET /automations — available automated actions
│   │   ├── simulate.js             #   POST /simulate — workflow execution simulation
│   │   └── index.js                #   Barrel file re-exporting all API functions
│   │
│   ├── components/
│   │   ├── Canvas/                 # React Flow canvas wrapper
│   │   │   ├── WorkflowCanvas.jsx  #   Drop target, node instantiation, error overlays
│   │   │   └── WorkflowCanvas.css
│   │   │
│   │   ├── Nodes/                  # Custom node components
│   │   │   ├── BaseNode.jsx        #   Shared shell: handles, selection glow, delete btn
│   │   │   ├── StartNode.jsx       #   Entry point (source-only handle)
│   │   │   ├── TaskNode.jsx        #   Human task with assignee/due-date preview
│   │   │   ├── ApprovalNode.jsx    #   Approval step with role badge
│   │   │   ├── AutomatedStepNode.jsx # System action with action-ID badge
│   │   │   ├── EndNode.jsx         #   Completion (target-only handle)
│   │   │   └── Nodes.css
│   │   │
│   │   ├── Forms/                  # Node configuration forms
│   │   │   ├── NodeFormPanel.jsx   #   Router — picks the right form by node.type
│   │   │   ├── StartNodeForm.jsx   #   Title + metadata key-value pairs
│   │   │   ├── TaskNodeForm.jsx    #   Title (required), description, assignee, due date, custom fields
│   │   │   ├── ApprovalNodeForm.jsx#   Title, approver role dropdown, auto-approve threshold
│   │   │   ├── AutomatedStepForm.jsx # Title, action selector (from API), dynamic params
│   │   │   ├── EndNodeForm.jsx     #   End message, summary toggle
│   │   │   ├── KeyValueEditor.jsx  #   Reusable key-value pair add/remove widget
│   │   │   └── Forms.css
│   │   │
│   │   ├── Sandbox/                # Workflow simulation panel
│   │   │   ├── SandboxPanel.jsx    #   Validate → serialize → simulate → display
│   │   │   ├── ExecutionTimeline.jsx # Horizontal step-by-step timeline
│   │   │   └── Sandbox.css
│   │   │
│   │   ├── Sidebar/                # Draggable node palette
│   │   │   ├── NodePalette.jsx     #   Lists node types as draggable cards
│   │   │   └── NodePalette.css
│   │   │
│   │   └── UI/                     # Shared UI primitives
│   │       ├── index.jsx           #   Button, Toggle, Badge components
│   │       └── UI.css
│   │
│   ├── hooks/                      # Custom React hooks
│   │   ├── useWorkflowStore.js     #   Zustand store (nodes, edges, selection, undo/redo)
│   │   ├── useAutomations.js       #   Fetch available automations from mock API
│   │   ├── useSimulation.js        #   Run simulation and manage result state
│   │   └── useValidation.js        #   Memoized graph validation
│   │
│   ├── utils/                      # Pure utility functions (no React dependencies)
│   │   ├── constants.js            #   Node type definitions, colors, default data
│   │   ├── graphValidator.js       #   Structural validation (cycles, reachability, etc.)
│   │   └── serializer.js           #   Serialize/deserialize/download workflow JSON
│   │
│   ├── App.jsx                     # Root layout: header + sidebar + canvas + form + sandbox
│   ├── App.css
│   ├── index.css                   # Design system: CSS custom properties, resets, RF overrides
│   └── main.jsx                    # Entry point
│
├── index.html
├── package.json
└── vite.config.js
```

### Component Hierarchy

```
App
├── Header (branding, stats, undo/redo, import/export)
├── NodePalette (left sidebar — draggable node types)
├── WorkflowCanvas (center — React Flow instance)
│   ├── StartNode ─┐
│   ├── TaskNode    │── all extend BaseNode
│   ├── ApprovalNode│
│   ├── AutomatedStepNode
│   └── EndNode ───┘
├── NodeFormPanel (right panel — appears on node selection)
│   ├── StartNodeForm
│   ├── TaskNodeForm
│   ├── ApprovalNodeForm
│   ├── AutomatedStepForm (uses useAutomations hook)
│   └── EndNodeForm
└── SandboxPanel (bottom — collapsible simulation runner)
    └── ExecutionTimeline
```

---

## Design Decisions

### 1. Zustand over Context/Redux

**Zustand** was chosen for state management because:

- **No provider wrappers** — the store is a plain hook, no `<Provider>` boilerplate.
- **Selector-based subscriptions** — components only re-render when the specific slice they read changes. For example, `NodeFormPanel` subscribes to `selectedNodeId` and `nodes`, while `SandboxPanel` subscribes to `nodes` and `edges` independently.
- **Built-in get/set** — makes undo/redo history trivial to implement (snapshot → push to stack).
- **Scales cleanly** — adding new state slices (e.g., user preferences, workflow metadata) requires no refactoring.

### 2. BaseNode Composition Pattern

All five node types share a `BaseNode` wrapper that handles:

- Source/target **handles** (conditionally rendered — Start has no target, End has no source)
- **Selection glow** and border highlight
- **Delete button** (appears on hover)
- **Error indicator** (red badge when validation fails)

Each specific node (`StartNode`, `TaskNode`, etc.) only defines its unique icon, color, and body content. This makes adding a new node type a ~20-line exercise: create the component, add its form, register it in `constants.js`.

### 3. Form Router Pattern

`NodeFormPanel` acts as a **router** — it reads `node.type` and renders the matching form component from a `FORM_MAP` object. This avoids a `switch` statement and makes the system open for extension: register a new form in the map, and it "just works."

### 4. Dynamic Form Fields (Automated Step)

The `AutomatedStepForm` demonstrates **API-driven dynamic forms**:

1. `useAutomations` hook fetches available actions on mount.
2. When the user selects an action, its `params[]` array drives which input fields render.
3. Changing the selected action **resets** the parameter values.

This pattern can scale to any API-driven form where field definitions come from the server.

### 5. In-Process Mock API

Instead of running a separate JSON server or MSW interceptor, the mock API is a set of **async functions with simulated delays**:

```js
export async function fetchAutomations() {
  await new Promise((r) => setTimeout(r, 300));
  return [...AUTOMATIONS];
}
```

**Why:** Zero infrastructure. No ports to manage. Easily swappable for real `fetch()` calls — the hook interface stays identical.

### 6. Graph Validation as Pure Functions

`graphValidator.js` is a **framework-agnostic** module with no React imports. It accepts plain arrays of nodes and edges and returns `{ isValid, errors[] }`. This:

- Makes it testable without any rendering context
- Reusable in the simulation API and the validation hook
- Keeps the validation logic separated from presentation

### 7. CSS Custom Properties Design System

Instead of a CSS framework, the project uses a **design-system-in-CSS** approach:

- 60+ CSS custom properties for colors, spacing, radii, shadows, and transitions
- Node-type color tokens (`--node-start`, `--node-task`, etc.) used consistently across nodes, forms, badges, and the minimap
- All React Flow internals are overridden via scoped selectors to match the dark theme

This gives full visual control without build-time dependencies.

---

## Features

### Implemented ✅

| Feature | Details |
|---|---|
| **5 Custom Node Types** | Start, Task, Approval, Automated Step, End — each with unique icon, color, and handle configuration |
| **Drag-and-Drop from Sidebar** | HTML5 drag API with visual drop indicator on the canvas |
| **Node Configuration Forms** | Dynamic right panel with type-specific forms: text inputs, textareas, date pickers, dropdowns, number inputs, toggles, key-value editors |
| **Edge Creation** | Click-and-drag between handles to connect nodes, with animated smooth-step edges |
| **Node/Edge Deletion** | Delete via the ✕ button on hover, or select + press Delete/Backspace |
| **Mock API — `GET /automations`** | Returns 7 available automated actions with parameter definitions |
| **Mock API — `POST /simulate`** | Walks the graph BFS from Start, produces step-by-step execution log with status, messages, and details |
| **Workflow Sandbox Panel** | Collapsible bottom panel: validate → serialize → simulate → display results as a horizontal timeline |
| **Graph Validation** | Checks: exactly one Start/End, no incoming edges on Start, no outgoing on End, all nodes connected, reachability from Start, **cycle detection** (DFS) |
| **Validation Errors on Nodes** | Red `!` badge on nodes with validation issues, error border |
| **Export/Import JSON** | Download workflow as `.json` file, import via file picker |
| **Undo/Redo** | 50-step history stack with snapshot-based undo/redo |
| **MiniMap** | Color-coded node previews in the bottom-right corner |
| **Zoom Controls** | Built-in React Flow controls: zoom in/out, fit view, lock interaction |
| **Keyboard Shortcuts** | Delete/Backspace to remove selected nodes/edges |
| **Sample Workflow** | Pre-built onboarding workflow at `public/sample-workflow.json` |

### Key Form Fields per Node

| Node Type | Fields |
|---|---|
| **Start** | Title, metadata key-value pairs |
| **Task** | Title *(required, validated)*, description, assignee, due date, custom fields (key-value) |
| **Approval** | Title, approver role (dropdown: Manager/HRBP/Director/VP/C-Suite), auto-approve threshold (days) |
| **Automated Step** | Title, action selector (fetched from API), dynamic parameters based on selected action |
| **End** | Title, end message, show-summary toggle |

---

## Mock API Layer

### `GET /automations`

Returns available system actions for `AutomatedStepNode`:

```json
[
  { "id": "send_email",       "label": "Send Email",            "params": ["to", "subject", "body"] },
  { "id": "generate_doc",     "label": "Generate Document",     "params": ["template", "recipient"] },
  { "id": "create_ticket",    "label": "Create Ticket",         "params": ["title", "priority", "assignee"] },
  { "id": "send_slack",       "label": "Send Slack Message",    "params": ["channel", "message"] },
  { "id": "update_hris",      "label": "Update HRIS Record",    "params": ["employeeId", "field", "value"] },
  { "id": "schedule_meeting", "label": "Schedule Meeting",      "params": ["title", "attendees", "datetime"] },
  { "id": "run_background_check", "label": "Run Background Check", "params": ["candidateId", "checkType"] }
]
```

### `POST /simulate`

Accepts serialized workflow JSON → validates graph → walks BFS from Start → returns:

```json
{
  "success": true,
  "steps": [
    {
      "nodeId": "start-abc123",
      "nodeType": "start",
      "title": "Employee Onboarding",
      "status": "completed",
      "message": "Workflow initiated: \"Employee Onboarding\"",
      "details": "Metadata: department=Engineering, location=Remote",
      "timestamp": 1714000000000
    }
  ],
  "errors": [],
  "duration": 4800
}
```

Step statuses are probabilistic to simulate real-world outcomes (`completed`, `failed`, `warning`, `pending`).

---

## Workflow Validation

The graph validator (`src/utils/graphValidator.js`) performs seven structural checks:

| # | Check | Error Type |
|---|---|---|
| 1 | Exactly one Start node exists | `missing_start` / `duplicate_start` |
| 2 | At least one End node exists | `missing_end` |
| 3 | Start node has no incoming edges | `start_has_incoming` |
| 4 | End node has no outgoing edges | `end_has_outgoing` |
| 5 | Non-terminal nodes have both incoming and outgoing edges | `disconnected_input` / `disconnected_output` |
| 6 | All nodes are reachable from Start (BFS) | `unreachable` |
| 7 | No cycles exist in the graph (DFS 3-color algorithm) | `cycle` |

Validation runs reactively (memoized via `useMemo`) whenever nodes or edges change, and results are displayed both as badges in the Sandbox header and as error indicators on individual nodes.

---

## Assumptions

1. **No authentication or backend persistence** — workflows exist only in browser memory (or via JSON export/import).
2. **Single-user, single-workflow** — one workflow is edited at a time.
3. **Modern browsers only** — targets Chrome, Firefox, Edge, Safari (latest).
4. **Mock APIs are in-process** — no separate server process needed.
5. **Simulation is illustrative** — step statuses include randomized outcomes for demonstration purposes.
6. **No routing** — single-page app with no URL navigation.

---

## Completed vs. Future Work

### ✅ Completed

- All 5 node types with custom rendering and configuration forms
- Drag-and-drop canvas with sidebar palette
- Dynamic API-driven forms (Automated Step)
- Graph validation with 7 structural checks and per-node error indicators
- Mock API integration (automations + simulation)
- Simulation sandbox with horizontal execution timeline
- Export/import workflow JSON
- Undo/redo (50-step history)
- MiniMap and zoom controls
- Design system with dark theme and glassmorphism
- Sample workflow for quick demo

### 🔮 With More Time

| Feature | Approach |
|---|---|
| **Auto-layout (Dagre)** | Use `dagre` library to auto-position nodes in a top-to-bottom DAG layout |
| **Conditional branching** | Add "Decision Node" with multiple outgoing edges based on conditions |
| **Node templates** | Pre-built workflow templates (Onboarding, Leave Approval, Exit Process) loadable from a template gallery |
| **Workflow versioning** | Snapshot history with named versions and diff view |
| **Collaborative editing** | WebSocket sync with Yjs or Liveblocks for real-time multi-user editing |
| **Accessibility** | ARIA labels on all interactive elements, keyboard-navigable node selection |
| **Unit & integration tests** | Vitest for validators/serializers, Playwright for canvas interactions |
| **Backend persistence** | REST/GraphQL API to save/load workflows with user accounts |
| **Real-time notifications** | WebSocket-based updates when approval steps complete |
| **Custom edge labels** | Configurable edge labels for conditions or transition names |

---


