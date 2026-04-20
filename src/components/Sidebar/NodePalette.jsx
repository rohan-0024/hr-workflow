import { Play, ClipboardList, ShieldCheck, Zap, Square } from 'lucide-react';
import { NODE_TYPES_CONFIG } from '../../utils/constants';
import './NodePalette.css';

const ICON_MAP = {
  Play,
  ClipboardList,
  ShieldCheck,
  Zap,
  Square,
};

const paletteItems = Object.values(NODE_TYPES_CONFIG);

export default function NodePalette() {
  const onDragStart = (e, nodeType) => {
    e.dataTransfer.setData('application/reactflow', nodeType);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="node-palette">
      <div className="palette-header">
        <h3>Node Types</h3>
      </div>

      <div className="palette-list">
        {paletteItems.map((item) => {
          const IconComponent = ICON_MAP[item.icon];
          return (
            <div
              key={item.type}
              className="palette-item"
              data-type={item.type}
              draggable
              onDragStart={(e) => onDragStart(e, item.type)}
            >
              <div className="palette-item-icon">
                {IconComponent && <IconComponent size={18} />}
              </div>
              <div className="palette-item-text">
                <div className="palette-item-label">{item.label}</div>
                <div className="palette-item-desc">{item.description}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="palette-hint">
        Drag nodes onto the canvas to build your workflow
      </div>
    </aside>
  );
}
