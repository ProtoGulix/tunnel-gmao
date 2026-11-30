import { useState, useEffect } from 'react';
import { fetchEquipements } from '@/api/equipements';
import { fetchInterventions } from '@/api/interventions';
import { fetchInterventionRequests } from '@/api/intervention-requests';

const HEALTH_ORDER = { critical: 0, warning: 1, maintenance: 2, ok: 3 };

export function useCoordinationEquipements() {
  const [equipements, setEquipements] = useState([]);
  const [equipeLoading, setEquipeLoading] = useState(false);

  useEffect(() => {
    setEquipeLoading(true);
    Promise.allSettled([
      fetchEquipements({ limit: 500 }),
      fetchInterventions({ status: 'ouvert,attente_pieces,attente_prod', limit: 500 }),
      fetchInterventionRequests({ statut: 'nouvelle', limit: 200 }),
    ]).then(([eqRes, ivRes, diRes]) => {
      const eqItems = eqRes.status === 'fulfilled' ? (eqRes.value.items ?? []) : [];
      const ivItems = ivRes.status === 'fulfilled' ? ivRes.value : [];
      const diItems = diRes.status === 'fulfilled' ? (diRes.value.items ?? []) : [];

      const ivCountByEquip = {};
      ivItems.forEach((iv) => {
        const eqId = iv.machine?.id ?? iv.equipementId;
        if (eqId) ivCountByEquip[eqId] = (ivCountByEquip[eqId] ?? 0) + 1;
      });

      const diCountByEquip = {};
      diItems.forEach((di) => {
        const eqId = di.equipement?.id ?? di.machine_id;
        if (eqId) diCountByEquip[eqId] = (diCountByEquip[eqId] ?? 0) + 1;
      });

      const enriched = eqItems
        .map((eq) => ({
          ...eq,
          _interventionCount: ivCountByEquip[eq.id] ?? 0,
          _diCount: diCountByEquip[eq.id] ?? 0,
        }))
        .sort((a, b) => {
          const ha = HEALTH_ORDER[a.health?.level] ?? 4;
          const hb = HEALTH_ORDER[b.health?.level] ?? 4;
          if (ha !== hb) return ha - hb;
          const ca = (b._interventionCount + b._diCount) - (a._interventionCount + a._diCount);
          if (ca !== 0) return ca;
          return (a.name ?? '').localeCompare(b.name ?? '');
        });

      setEquipements(enriched);
    }).finally(() => setEquipeLoading(false));
  }, []);
  return { equipements, equipeLoading };
}
