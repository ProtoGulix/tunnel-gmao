/**
 * @fileoverview Section « Fiche » de l'équipement : propriétés modifiables sur place (ADR 0012)
 * @module components/equipements/EquipementFicheSection
 */

import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Box, Button, Flex, Text } from '@radix-ui/themes';
import { CornerLeftUp } from 'lucide-react';
import EditableProperty from '@/components/equipements/EditableProperty';
import ParentPicker from '@/components/equipements/ParentPicker';
import { Section, formatDate, equipementUrl } from '@/components/equipements/EquipementDetailSections';
import { isBlank, splitFields } from '@/components/equipements/ficheFields';

const optionList = (items, labelOf) => items.map((i) => ({ value: String(i.id), label: labelOf(i) }));

/**
 * @param {Object} eq
 * @param {boolean} [editable] - droit de modifier (ADR 0012)
 * @param {Function} [onSave] - async (champ, valeur) ; rejette en cas d'erreur
 * @param {Array} [classes] - classes d'équipement (liste du select)
 * @param {Array} [statuts] - statuts du cycle de vie (liste du select)
 */
const TEXT_FIELDS = [
  ['N° machine', 'no_machine'],
  ['Emplacement', 'affectation'],
  ['Fabricant', 'fabricant'],
  ['N° série', 'numero_serie'],
];

function ParentPath({ eq }) {
  const ancestors = eq.ancestors ?? [];
  const parent = ancestors[ancestors.length - 1];
  if (!parent) return null;
  const path = ancestors.slice(0, -1).map((a) => a.code || a.name);
  path.push(parent.code ? `${parent.code} – ${parent.name}` : parent.name);
  const stop = (e) => e.stopPropagation();
  return (
    <Flex align="center" gap="2" style={{ minWidth: 0 }}>
      <Text size="2" weight="medium" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {path.join(' › ')}
      </Text>
      {/* Lien de navigation : ne doit pas ouvrir l'édition du rattachement */}
      <Link
        to={equipementUrl(parent.id)}
        replace
        onClick={stop}
        onKeyDown={stop}
        aria-label={`Aller à ${parent.code || parent.name}`}
        title="Aller au parent"
        style={{ display: 'inline-flex', color: 'var(--gray-10)' }}
      >
        <CornerLeftUp size={14} />
      </Link>
    </Flex>
  );
}
ParentPath.propTypes = { eq: PropTypes.object.isRequired };

function ParentProperty({ eq, editable, onSave }) {
  const parent = eq.parent;
  return (
    <EditableProperty
      label="Rattachement"
      type="custom"
      value={parent ? String(parent.id) : null}
      display={parent ? <ParentPath eq={eq} /> : undefined}
      editable={editable}
      onSave={(v) => onSave('parent_id', v)}
      renderEditor={({ onCommit, onCancel }) => (
        <ParentPicker equipementId={String(eq.id)} onCommit={onCommit} onCancel={onCancel} />
      )}
    />
  );
}
ParentProperty.propTypes = { eq: PropTypes.object.isRequired, editable: PropTypes.bool, onSave: PropTypes.func };

function SelectProperty({ label, field, current, display, options, editable, onSave, convert, required = false }) {
  return (
    <EditableProperty
      label={label}
      type="select"
      value={current == null ? null : String(current)}
      display={display}
      options={options}
      editable={editable}
      required={required}
      onSave={(v) => onSave(field, v == null ? null : convert(v))}
    />
  );
}
SelectProperty.propTypes = {
  label: PropTypes.string.isRequired, field: PropTypes.string.isRequired, current: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  display: PropTypes.string, options: PropTypes.array.isRequired, editable: PropTypes.bool, onSave: PropTypes.func, convert: PropTypes.func.isRequired,
  required: PropTypes.bool,
};

/**
 * @param {Object} eq
 * @param {boolean} [editable] - droit de modifier (ADR 0012)
 * @param {Function} [onSave] - async (champ, valeur) ; rejette en cas d'erreur
 * @param {Array} [classes] - classes d'équipement (liste du select)
 * @param {Array} [statuts] - statuts du cycle de vie (liste du select)
 */
// Deux colonnes dès que le panneau est assez large ; les notes gardent toute la largeur.
const FICHE_GRID = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', columnGap: 24 };

// Classe, statut, rattachement. `empty` range le champ dans le groupe « Compléter la fiche ».
function identityFields(eq, editable, onSave, classes, statuts) {
  const cls = eq.equipement_class;
  return [
    { key: 'classe', empty: !cls, node: (
      <SelectProperty
        key="classe" label="Classe" field="equipement_class_id" current={cls?.id} display={cls ? (cls.label ?? cls.code) : undefined}
        options={optionList(classes, (c) => `${c.code} — ${c.label}`)} editable={editable} onSave={onSave} convert={String}
      />
    ) },
    { key: 'statut', empty: !eq.statut, node: (
      <SelectProperty
        key="statut" label="Statut" field="statut_id" current={eq.statut?.id} display={eq.statut?.label}
        options={optionList(statuts, (st) => st.label)} editable={editable} onSave={onSave} convert={Number} required
      />
    ) },
    { key: 'parent', empty: !eq.parent, node: <ParentProperty key="parent" eq={eq} editable={editable} onSave={onSave} /> },
  ];
}

// Champs libres, date, nœud de regroupement et notes (pleine largeur).
function detailFields(eq, editable, onSave) {
  const prop = (label, field, extra) => (
    <EditableProperty key={field} label={label} value={eq[field]} editable={editable} onSave={(v) => onSave(field, v)} {...extra} />
  );
  return [
    ...TEXT_FIELDS.map(([label, field]) => ({ key: field, empty: isBlank(eq[field]), node: prop(label, field) })),
    { key: 'date', empty: !eq.date_mise_service, node: prop('Mise en service', 'date_mise_service', { type: 'date', display: formatDate(eq.date_mise_service) ?? undefined }) },
    { key: 'mere', empty: eq.is_mere !== true, node: prop('Nœud de regroupement', 'is_mere', { type: 'checkbox', value: eq.is_mere === true }) },
    { key: 'notes', empty: isBlank(eq.notes), wide: true, node: prop('Notes', 'notes', { type: 'textarea' }) },
  ];
}

export default function FicheSection({ eq, editable = false, onSave, classes = [], statuts = [] }) {
  const [showEmpty, setShowEmpty] = useState(false);
  useEffect(() => { setShowEmpty(false); }, [eq.id]); // replié à chaque changement d'équipement

  const fields = [...identityFields(eq, editable, onSave, classes, statuts), ...detailFields(eq, editable, onSave)];
  const place = (f) => (f.wide ? <Box key={f.key} style={{ gridColumn: '1 / -1' }}>{f.node}</Box> : f.node);
  const { filled, empty } = splitFields(fields, editable);

  return (
    <Section title="Fiche">
      <Box style={FICHE_GRID}>
        {filled.map(place)}
        {showEmpty && empty.map(place)}
      </Box>
      {empty.length > 0 && (
        <Button size="1" variant="ghost" color="gray" mt="2" onClick={() => setShowEmpty((v) => !v)} aria-expanded={showEmpty}>
          {showEmpty ? 'Masquer les champs vides' : `Compléter la fiche (${empty.length})`}
        </Button>
      )}
    </Section>
  );
}
FicheSection.propTypes = {
  eq: PropTypes.object.isRequired,
  editable: PropTypes.bool,
  onSave: PropTypes.func,
  classes: PropTypes.array,
  statuts: PropTypes.array,
};

