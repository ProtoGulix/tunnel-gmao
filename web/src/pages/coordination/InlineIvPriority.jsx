import { useState } from 'react';
import { Badge, Select } from '@radix-ui/themes';
import { updateIntervention } from '@/api/interventions';
import { PRIORITY_CONFIG } from '@/config/interventionTypes';

const PRIORITY_ORDER  = ['urgent', 'important', 'normal', 'faible'];
const PRIORITY_LABELS = { urgent: 'Urgent', important: 'Important', normal: 'Normale', faible: 'Faible' };

export default function InlineIvPriority({ ivId, priority, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [saving,  setSaving]  = useState(false);
  const cfg = PRIORITY_CONFIG[priority] ?? { color: 'gray' };

  async function handleSelect(val) {
    if (!val || val === priority) { setEditing(false); return; }
    setSaving(true);
    try { await updateIntervention(ivId, { priority: val }); onSaved({ priority: val }); }
    catch (e) { console.error('[InlineIvPriority]', e); }
    finally { setSaving(false); setEditing(false); }
  }

  if (editing) {
    return (
      <Select.Root onValueChange={handleSelect} defaultOpen onOpenChange={(o) => { if (!o) setEditing(false); }}>
        <Select.Trigger size="1" />
        <Select.Content>
          {PRIORITY_ORDER.map((p) => (
            <Select.Item key={p} value={p}>{PRIORITY_LABELS[p] ?? p}</Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    );
  }

  return (
    <Badge size="1" color={cfg.color} variant={cfg.variant ?? 'soft'}
      style={{ flexShrink: 0, cursor: 'pointer', opacity: saving ? 0.5 : 1 }}
      onClick={() => { if (!saving) setEditing(true); }}
    >
      {saving ? '…' : (PRIORITY_LABELS[priority] ?? priority)}
    </Badge>
  );
}
