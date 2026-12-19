import { useState } from 'react';
import PropTypes from 'prop-types';
import { Badge, Box, Flex, Text, Card, Button } from '@radix-ui/themes';
import { Plus, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { useInterventionTypeRefs } from '@/hooks/shared/useInterventionTypeRefs';
import { useActionForm } from './useActionForm';
import { useActionSubmit } from './useActionSubmit';
import ActionFormFields from './ActionFormFields';
import ActionFormDescription from './ActionFormDescription';
import ActionFormComplexity from './ActionFormComplexity';
import ActionTaskSection from './ActionTaskSection';
import { ContextSection } from './ActionFormContext';
import CloseInterventionOverlay from './CloseInterventionOverlay';

function ActionForm({
  initialState = {},
  metadata = {},
  onCancel,
  onSubmit,
  onSuccess,
  style,
  interventionId = null,
  interventionMeta = null,
  techId = null,
  lockedDate = false,
  gammeValidations = [],
  showContext = true,
  showTasks = true,
  selectedTasks: selectedTasksProp,
  onTasksChange,
}) {
  const { user } = useAuth();
  const form = useActionForm(initialState);

  const [pickedEquipement, setPickedEquipement] = useState(null);
  const [pickedIntervention, setPickedIntervention] = useState(null);
  const [selectedTasksInternal, setSelectedTasksInternal] = useState(
    Array.isArray(initialState?.tasks) ? initialState.tasks
      : (initialState?.task ? [initialState.task] : [])
  );
  // Si contrôlé depuis l'extérieur, utiliser les props ; sinon état interne
  const selectedTasks = selectedTasksProp ?? selectedTasksInternal;
  const setSelectedTasks = onTasksChange ?? setSelectedTasksInternal;

  const handleInterventionChange = (intervention) => {
    setPickedIntervention(intervention);
    // Réinitialiser la sélection de tâches quand l'intervention change
    setSelectedTasks([]);
  };
  const [timeRange, setTimeRange] = useState({
    start: initialState?.actionStart ?? null,
    end: initialState?.actionEnd ?? null,
  });
  const [manualTimeSpent, setManualTimeSpent] = useState('');

  const typeInterCode = interventionMeta?.type_inter ?? pickedIntervention?.type_inter ?? null;
  const isPreventif = typeInterCode === 'PRE';
  const { types: interventionTypes } = useInterventionTypeRefs();
  const typeConfig = typeInterCode ? interventionTypes.find((t) => t.id === typeInterCode) : null;

  const resolvedInterventionId = interventionId ?? pickedIntervention?.id;
  const resolvedTechId = techId ?? user?.id ?? null;

  const { submitError, pendingPayload, setPendingPayload, handleSubmit } = useActionSubmit({
    form, resolvedInterventionId, resolvedTechId,
    timeRange, manualTimeSpent, selectedTasks,
    interventionMeta, onSubmit, onSuccess,
  });

  const allErrors = [...form.validation.errors, ...(submitError ? [submitError] : [])];

  const cardStyle = isPreventif
    ? { backgroundColor: 'var(--green-2)', border: '1px solid var(--green-6)', borderLeft: '3px solid var(--green-9)', ...style }
    : { backgroundColor: 'var(--accent-2)', border: '1px solid var(--accent-6)', ...style };

  if (!metadata) {
    return (
      <Card style={{ backgroundColor: 'var(--red-2)', border: '1px solid var(--red-6)', ...style }}>
        <Text color="red">Erreur : métadonnées manquantes</Text>
      </Card>
    );
  }

  return (
    <Card style={{ ...cardStyle, position: 'relative' }}>
      <Flex direction="column" gap="3">
        <Flex align="center" gap="2">
          {isPreventif ? <ShieldCheck size={20} color="var(--green-9)" /> : <Plus size={20} color="var(--accent-9)" />}
          <Text size="3" weight="bold">Nouvelle action</Text>
          {typeConfig && <Badge size="1" color={typeConfig.color} variant="soft">{typeConfig.title}</Badge>}
        </Flex>

        {allErrors.length > 0 && (
          <Box style={{ background: 'var(--red-3)', border: '1px solid var(--red-7)', borderRadius: '6px', padding: '12px' }}>
            <Text color="red" weight="bold" size="2">Erreurs de validation</Text>
            <Flex direction="column" gap="1" mt="1">
              {allErrors.map((err, i) => <Text key={i} color="red" size="1">• {err}</Text>)}
            </Flex>
          </Box>
        )}

        {showContext && (
          <ContextSection
            interventionId={interventionId}
            pickedEquipement={pickedEquipement}
            onEquipementChange={(eq) => { setPickedEquipement(eq); setPickedIntervention(null); }}
            pickedIntervention={pickedIntervention}
            onInterventionChange={handleInterventionChange}
          />
        )}

        <form onSubmit={handleSubmit}>
          <Flex direction="column" gap="3">
            <ActionFormFields
              formState={form.formState}
              handlers={form.handlers}
              metadata={metadata}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
              manualTimeSpent={manualTimeSpent}
              onManualTimeSpentChange={setManualTimeSpent}
              lockedDate={lockedDate}
            />
            {showTasks && (
              <ActionTaskSection
                key={pickedEquipement?.id ?? resolvedInterventionId ?? 'no-context'}
                interventionId={resolvedInterventionId}
                machineId={pickedEquipement?.id ?? null}
                value={selectedTasks}
                onChange={setSelectedTasks}
                accentColor={isPreventif ? 'green' : 'accent'}
              />
            )}
            <ActionFormComplexity
              formState={form.formState}
              handlers={form.handlers}
              metadata={metadata}
              validation={form.validation}
            />
            <ActionFormDescription formState={form.formState} handlers={form.handlers} />
            <Flex justify="end" gap="2">
              <Button type="button" variant="soft" color="gray" onClick={() => { form.handlers.handleReset(); onCancel(); }} size="2">
                Annuler
              </Button>
              <Button type="submit" color={isPreventif ? 'green' : undefined} size="2">
                <Plus size={16} /> Enregistrer
              </Button>
            </Flex>
          </Flex>
        </form>
      </Flex>

      {pendingPayload && (
        <CloseInterventionOverlay
          interventionId={resolvedInterventionId}
          interventionCode={interventionMeta?.code ?? pickedIntervention?.code}
          interventionTitle={interventionMeta?.title ?? pickedIntervention?.title}
          onSubmitAction={() => onSubmit(pendingPayload)}
          onSuccess={(result) => { setPendingPayload(null); onSuccess?.(result); }}
          onCancel={() => setPendingPayload(null)}
        />
      )}
    </Card>
  );
}

ActionForm.displayName = 'ActionForm';

ActionForm.propTypes = {
  initialState: PropTypes.shape({
    date: PropTypes.string,
    category: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    description: PropTypes.string,
    complexity: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    complexityFactors: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.number])),
  }),
  metadata: PropTypes.shape({
    subcategories: PropTypes.array,
    complexityFactors: PropTypes.arrayOf(PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      label: PropTypes.string,
    })),
  }),
  onCancel: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  style: PropTypes.object,
  interventionId: PropTypes.string,
  interventionMeta: PropTypes.shape({
    type_inter: PropTypes.string,
    plan_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    code: PropTypes.string,
    title: PropTypes.string,
    status_actual: PropTypes.string,
    is_locked: PropTypes.bool,
  }),
  techId: PropTypes.string,
  lockedDate: PropTypes.bool,
  showContext: PropTypes.bool,
  showTasks: PropTypes.bool,
  selectedTasks: PropTypes.array,
  onTasksChange: PropTypes.func,
  gammeValidations: PropTypes.array,
};

export default ActionForm;
