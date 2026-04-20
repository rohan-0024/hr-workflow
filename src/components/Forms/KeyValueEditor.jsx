/* ── KeyValueEditor — reusable key-value pair widget ── */

import { Plus, Trash2 } from 'lucide-react';

export default function KeyValueEditor({ pairs = [], onChange, keyLabel = 'Key', valueLabel = 'Value' }) {
  const handleChange = (index, field, value) => {
    const updated = pairs.map((p, i) =>
      i === index ? { ...p, [field]: value } : p
    );
    onChange(updated);
  };

  const handleAdd = () => {
    onChange([...pairs, { key: '', value: '' }]);
  };

  const handleRemove = (index) => {
    onChange(pairs.filter((_, i) => i !== index));
  };

  return (
    <div className="kv-editor">
      {pairs.map((pair, index) => (
        <div key={index} className="kv-row">
          <input
            type="text"
            placeholder={keyLabel}
            value={pair.key}
            onChange={(e) => handleChange(index, 'key', e.target.value)}
          />
          <input
            type="text"
            placeholder={valueLabel}
            value={pair.value}
            onChange={(e) => handleChange(index, 'value', e.target.value)}
          />
          <button
            type="button"
            className="kv-remove"
            onClick={() => handleRemove(index)}
            title="Remove"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button type="button" className="kv-add-btn" onClick={handleAdd}>
        <Plus size={14} />
        Add {keyLabel}
      </button>
    </div>
  );
}
