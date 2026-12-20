/**
 * @fileoverview Vue « Plans » de la page Préventif — master-detail (liste plans + détail gamme/occurrences)
 * @module components/preventive/PreventivePlansView
 */

import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useSearchParams } from 'react-router-dom';
import { Box, Code, Flex, Switch, Text } from '@radix-ui/themes';
import PlanInactiveBadge from '@/components/preventive/PlanInactiveBadge';
import { ClipboardCheck } from 'lucide-react';
import MasterDetailLayout from '@/components/ui/MasterDetailLayout';
import ErrorState from '@/components/ui/ErrorState';
import PlanDeactivateDialog from '@/components/preventive/PlanDeactivateDialog';
import StatusCallout from '@/components/ui/StatusCallout';
import { usePlanActionError } from '@/hooks/preventive/usePlanActionError';
import { usePreventivePlans } from '@/hooks/preventive/usePreventivePlans';
import { useDebounce } from '@/hooks/useDebounce';
import { fetchPreventivePlan } from '@/api/preventivePlans';
import PreventivePlanForm from '@/components/preventive/PreventivePlanForm';
import PreventivePlanDetail from '@/components/preventive/PreventivePlanDetail';
import { triggerLabel } from '@/config/preventiveConfig';

function PlanItem({ plan, isSelected, onClick }) {
  return (
    <Box
      px="3" py="2"
      onClick={onClick}
      style={{
        cursor: 'pointer',
        borderBottom: '1px solid var(--gray-4)',
        background: isSelected ? 'var(--accent-3)' : 'transparent',
        boxShadow: isSelected ? 'inset 3px 0 0 var(--accent-9)' : 'none',
      }}
    >
      <Flex align="center" justify="between" gap="2">
        <Flex direction="column" gap="1" style={{ minWidth: 0 }}>
          <Flex align="center" gap="2">
            <Code size="1" style={{ flexShrink: 0 }}>{plan.code}</Code>
            <Text size="2" weight="medium" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{plan.label}</Text>
            <PlanInactiveBadge plan={plan} />
          </Flex>
          <Text size="1" color="gray">{triggerLabel(plan)}</Text>
        </Flex>
        <Text size="1" color="gray" style={{ flexShrink: 0 }}>{(plan.steps ?? []).length} ét.</Text>
      </Flex>
    </Box>
  );
}

export default function PreventivePlansView({ createRequest = 0, onCreateHandled }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeOnly, setActiveOnly] = useState(true);
  const [search, setSearchState] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(50);
  const debouncedSearch = useDebounce(search, 400);
  const setSearch = useCallback((v) => { setSearchState(v); setPage(1); }, []);
  const changePageSize = useCallback((size) => { setPageSizeState(size); setPage(1); }, []);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [mode, setMode] = useState(null); // null | 'create' | 'edit'
  const [saving, setSaving] = useState(false);
  const [toDeactivate, setToDeactivate] = useState(null);
  const { actionError, setActionError, reportFailure } = usePlanActionError();

  const { plans, total, loading, error, refresh, createPlan, updatePlan, deactivatePlan, reactivatePlan, saveSteps } =
    usePreventivePlans({ active_only: activeOnly, page, pageSize, search: debouncedSearch });

  // Sélectionner le plan depuis l'URL une fois les données chargées
  // (hors de la page affichée : lu par son identifiant)
  useEffect(() => {
    if (loading) return;
    const planId = searchParams.get('plan');
    if (!planId || selectedPlan?.id === planId) return;
    const found = plans.find((p) => p.id === planId);
    if (found) setSelectedPlan(found);
    else fetchPreventivePlan(planId).then((plan) => { if (plan?.id) setSelectedPlan(plan); }).catch(() => {});
  }, [plans, loading]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectPlan = useCallback((plan) => {
    setSelectedPlan(plan);
    setMode(null);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (plan) next.set('plan', plan.id);
      else next.delete('plan');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  // « Nouveau plan » de l'en-tête de page (le droit y est contrôlé) : ouvre la création.
  useEffect(() => {
    if (createRequest === 0) return;
    selectPlan(null);
    setMode('create');
    onCreateHandled?.();
  }, [createRequest]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreate = async (data) => {
    try { setSaving(true); await createPlan(data); setMode(null); } finally { setSaving(false); }
  };

  const handleEdit = async (data) => {
    try {
      setSaving(true);
      const updated = await updatePlan(selectedPlan.id, data);
      setSelectedPlan(updated ?? selectedPlan);
      setMode(null);
    } finally { setSaving(false); }
  };

  const handleDeactivate = useCallback(async () => {
    if (!toDeactivate) return;
    const plan = toDeactivate;
    setToDeactivate(null); // la confirmation se ferme avant que la fenêtre de motif s'ouvre
    setActionError(null);
    try {
      await deactivatePlan(plan.id);
    } catch (err) {
      reportFailure(err, 'Impossible de désactiver le plan');
      return;
    }
    if (selectedPlan?.id === plan.id) selectPlan(null);
  }, [toDeactivate, deactivatePlan, selectedPlan, selectPlan, reportFailure]);

  const handleReactivate = useCallback(async (plan) => {
    setActionError(null);
    try {
      const updated = await reactivatePlan(plan.id);
      if (selectedPlan?.id === plan.id) setSelectedPlan(updated ?? { ...plan, active: true });
    } catch (err) {
      reportFailure(err, 'Impossible de réactiver le plan');
    }
  }, [reactivatePlan, selectedPlan, reportFailure]);

  const handleSaveSteps = useCallback(async (id, steps) => {
    try {
      setSaving(true);
      setActionError(null);
      const updated = await saveSteps(id, steps);
      setSelectedPlan((prev) => (prev?.id === id ? { ...prev, steps: updated } : prev));
    } catch (err) {
      reportFailure(err, "Impossible d'enregistrer les étapes");
    } finally { setSaving(false); }
  }, [saveSteps, reportFailure]);

  const masterList = plans.map((p) => (
    <PlanItem
      key={p.id}
      plan={p}
      isSelected={selectedPlan?.id === p.id && !mode}
      onClick={() => selectPlan(p)}
    />
  ));

  let detailContent = null;
  if (mode === 'create') {
    detailContent = (
      <Box p="4">
        <PreventivePlanForm plan={null} onSubmit={handleCreate} onCancel={() => setMode(null)} saving={saving} />
      </Box>
    );
  } else if (mode === 'edit' && selectedPlan) {
    detailContent = (
      <Box p="4">
        <PreventivePlanForm plan={selectedPlan} onSubmit={handleEdit} onCancel={() => setMode(null)} saving={saving} />
      </Box>
    );
  } else if (selectedPlan) {
    detailContent = (
      <PreventivePlanDetail
        plan={selectedPlan}
        onEdit={(p) => { setSelectedPlan(p); setMode('edit'); setSearchParams((prev) => { const n = new URLSearchParams(prev); n.set('plan', p.id); return n; }, { replace: true }); }}
        onDeactivate={setToDeactivate}
        onReactivate={handleReactivate}
        onSaveSteps={handleSaveSteps}
        saving={saving}
      />
    );
  }

  if (error) return <ErrorState error={error} onRetry={refresh} />;

  return (
    <Flex direction="column" style={{ height: '100%', minHeight: 0 }}>
      {actionError && <Box px="4"><StatusCallout type="error">{actionError}</StatusCallout></Box>}
      <Box px="4" style={{ flex: 1, minHeight: 500, overflow: 'hidden' }}>
        <MasterDetailLayout
          freeDetail
          ratio="35% 1fr"
          masterProps={{
            icon: ClipboardCheck,
            title: 'Plans préventifs',
            count: total,
            pagination: {
              currentPage: page,
              totalPages: Math.max(1, Math.ceil(total / pageSize)),
              onPageChange: setPage,
              pageSize,
              onPageSizeChange: changePageSize,
            },
            search,
            onSearchChange: setSearch,
            loading,
            children: masterList,
            headerExtra: (
              <Flex align="center" gap="1" mt="2">
                <Switch
                  checked={activeOnly}
                  onCheckedChange={(v) => { setActiveOnly(v); setPage(1); setSelectedPlan(null); }}
                  size="1"
                />
                <Text size="1" color="gray">Actifs seulement</Text>
              </Flex>
            ),
          }}
          detailChildren={detailContent}
          emptyLabel="Sélectionnez un plan pour voir sa gamme et ses occurrences"
        />
      </Box>

      <PlanDeactivateDialog plan={toDeactivate} onConfirm={handleDeactivate} onClose={() => setToDeactivate(null)} />
    </Flex>
  );
}
PreventivePlansView.propTypes = { createRequest: PropTypes.number, onCreateHandled: PropTypes.func };
