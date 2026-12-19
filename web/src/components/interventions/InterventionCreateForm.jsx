import PropTypes from 'prop-types';
import { Box, Card, Flex, Text } from '@radix-ui/themes';
import { MapPin, Plus } from 'lucide-react';
import { TechDateRow, InterventionRow } from './InterventionFormFields';
import AsyncSearchSelect from '@/components/ui/AsyncSearchSelect';
import DescribedSelect from '@/components/ui/DescribedSelect';
import SelectionSummary from '@/components/ui/SelectionSummary';
import { preventEnterSubmit } from '@/components/ui/SearchableSelect/preventEnterSubmit';
import { useEffect } from 'react';
import { useInterventionTypeRefs } from '@/hooks/shared/useInterventionTypeRefs';
import { usePermittedInterventionTypes } from '@/hooks/shared/usePermittedInterventionTypes';
import { selectableTypes } from '@/lib/interventionTypesStore';

/* ── Sous-composants ───────────────────────────────────────────────────────── */

function LockedField({ icon: Icon, label }) {
  return (
    <Flex align="center" gap="2" style={{ padding: '6px 10px', background: 'var(--gray-2)', borderRadius: 6, border: '1px solid var(--gray-4)' }}>
      <Icon size={13} color="var(--gray-7)" style={{ flexShrink: 0 }} />
      <Text size="2" color="gray">{label}</Text>
    </Flex>
  );
}
LockedField.propTypes = { icon: PropTypes.elementType.isRequired, label: PropTypes.string };

function EquipementField({ locked, equipementId, equipementLabel, fetchEquipementsFn, onSelect, onClear }) {
  if (!equipementId) {
    return (
      <AsyncSearchSelect
        fetchFn={fetchEquipementsFn}
        onSelect={onSelect}
        renderItem={(eq) => <Flex align="center" gap="2"><Text size="2" weight="bold">{eq.code}</Text><Text size="2">{eq.name}</Text></Flex>}
        placeholder="Rechercher par code, nom ou affectation..."
        minChars={1}
      />
    );
  }
  if (locked) return <LockedField icon={MapPin} label={equipementLabel} />;
  return (
    <SelectionSummary
      badgeText={equipementLabel?.split(' — ')[0] ?? ''}
      mainText={equipementLabel?.split(' — ').slice(1).join(' — ') || equipementLabel}
      onClear={onClear}
    />
  );
}
EquipementField.propTypes = {
  locked: PropTypes.bool, equipementId: PropTypes.string, equipementLabel: PropTypes.string,
  fetchEquipementsFn: PropTypes.func, onSelect: PropTypes.func, onClear: PropTypes.func,
};

// Largeur fixe : la description du type passe à la ligne au lieu d'élargir le formulaire
const TYPE_FIELD_WIDTH = 300;

function TypeField({ locked: lockedType, value, onChange, equipementId }) {
  const { types, activeTypes, colorOf } = useInterventionTypeRefs();
  const permitted = usePermittedInterventionTypes(equipementId);
  // Un type imposé ou désactivé reste proposé (accepté par l'API) ; un type devenu non permis est vidé
  const { options: listed, mustClear } = selectableTypes({
    activeTypes, allTypes: types, permitted, value, locked: lockedType,
  });
  useEffect(() => { if (mustClear) onChange(''); }, [mustClear, onChange]);
  const options = listed.map((t) => ({
    value: t.id, label: t.title, badge: t.id, color: colorOf(t.id), description: t.description,
  }));
  return (
    <DescribedSelect
      value={value} options={options} onChange={onChange}
      width={TYPE_FIELD_WIDTH} placeholder="Choisir un type…"
      locked={lockedType} lockedHint="Type imposé par la demande"
    />
  );
}
TypeField.propTypes = { locked: PropTypes.bool, value: PropTypes.string, onChange: PropTypes.func, equipementId: PropTypes.string };

/* ── Composant principal ───────────────────────────────────────────────────── */

export default function InterventionCreateForm({
  formData, set, locked = false, lockedType = false, embedded = false,
  diDetail = null, diSection = null,
  fetchEquipementsFn, users, saving, error, onSubmit, onCancel,
}) {
  const handleSubmit = (event) => { event?.preventDefault?.(); onSubmit(event); };

  const fields = (
    <Flex direction="column" gap="3">
      {/* Section DI : soit le slot injecté (avec création inline), soit le DiSummaryBlock seul */}
      {diSection ?? (diDetail ? null : null)}

      {/* Équipement — uniquement si pas verrouillé et pas encore fixé */}
      {!locked && !formData.equipementId && fetchEquipementsFn && (
        <Box>
          <Text as="label" size="1" weight="bold" mb="1" style={{ display: 'block' }}>Équipement <Text color="red">*</Text></Text>
          <EquipementField
            locked={false}
            equipementId={formData.equipementId}
            equipementLabel={formData.equipementLabel}
            fetchEquipementsFn={fetchEquipementsFn}
            onSelect={(eq) => { set('equipementId', eq.id); set('equipementLabel', `${eq.code ? eq.code + ' — ' : ''}${eq.name}`); }}
            onClear={() => { set('equipementId', null); set('equipementLabel', ''); }}
          />
        </Box>
      )}

      <TechDateRow formData={formData} set={set} users={users} />
      <InterventionRow
        formData={formData} set={set} lockedType={lockedType}
        TypeField={TypeField} saving={saving} embedded={embedded}
        onCancel={onCancel} onSubmit={handleSubmit}
      />
    </Flex>
  );

  const content = (
    <Flex direction="column" gap="3">
      <Flex align="center" gap="2">
        <Plus size={20} color="var(--accent-9)" />
        <Text size="3" weight="bold">Nouvelle intervention</Text>
      </Flex>
      {error && (
        <Box style={{ backgroundColor: 'var(--red-3)', border: '1px solid var(--red-7)', borderRadius: 4, padding: '0.75rem' }}>
          <Text size="2" color="red" weight="medium">{error}</Text>
        </Box>
      )}
      {fields}
    </Flex>
  );

  return (
    <Card
      onKeyDownCapture={embedded ? preventEnterSubmit : undefined}
      style={{ backgroundColor: 'var(--accent-2)', border: '1px solid var(--accent-6)' }}
    >
      {embedded ? content : <form onSubmit={handleSubmit}>{content}</form>}
    </Card>
  );
}

InterventionCreateForm.propTypes = {
  formData: PropTypes.object.isRequired,
  set: PropTypes.func.isRequired,
  locked: PropTypes.bool,
  lockedType: PropTypes.bool,
  embedded: PropTypes.bool,
  diDetail: PropTypes.object,
  diSection: PropTypes.node,
  fetchEquipementsFn: PropTypes.func,
  users: PropTypes.array,
  saving: PropTypes.bool,
  error: PropTypes.string,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func,
};
