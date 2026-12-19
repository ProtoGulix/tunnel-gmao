import { useState } from 'react';
import { Badge, Select } from '@radix-ui/themes';
import { updateIntervention } from '@/api/interventions';
import { STATUS_CONFIG } from '@/config/interventionTypes';

const IV_STATUS_ORDER = ['ouvert', 'attente_pieces', 'attente_prod', 'ferme'];

export default function InlineIvStatus({ ivId, status, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [saving,  setSaving]  = useState(false);
  const cfg = STATUS_CONFIG[status] ?? { color: 'gray', label: status };

  async function handleSelect(val) {
    if (!val || val === status) { setEditing(false); return; }
    setSaving(true);
    try { await updateIntervention(ivId, { status: val }); onSaved({ status: val }); }
    catch (e) { console.error('[InlineIvStatus]', e); }
    finally { setSaving(false); setEditing(false); }
  }

  if (editing) {
    return (
      <Select.Root onValueChange={handleSelect} defaultOpen onOpenChange={(o) => { if (!o) setEditing(false); }}>
        <Select.Trigger size="1" />
        <Select.Content>
          {IV_STATUS_ORDER.map((s) => (
            <Select.Item key={s} value={s}>{STATUS_CONFIG[s]?.label ?? s}</Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    );
  }

  return (
    <Badge size="1" color={cfg.color} variant="soft"
      style={{ flexShrink: 0, cursor: 'pointer', opacity: saving ? 0.5 : 1 }}
      onClick={() => { if (!saving) setEditing(true); }}
    >
      {saving ? '…' : cfg.label}
    </Badge>
  );
}
