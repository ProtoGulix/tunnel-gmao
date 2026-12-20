/**
 * Étape « Constat » de la frise de création d'intervention : il existe avant la demande.
 * Même maillon que les autres étapes (icône, pointillés, sans cadre) : origine puis réponses.
 * @module components/constats/ConstatStep
 */
import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Flex, Spinner, Text } from '@radix-ui/themes';
import { Flag } from 'lucide-react';
import ConstatAnswers from '@/components/constats/ConstatAnswers';
import { TimelineIcon } from '@/components/interventions/InterventionFormFields';
import { EntityCodeLink } from '@/components/shared/EntityCodeLink';
import { fetchConstatByRequest } from '@/api/constats';

// Hauteur réservée pendant le chargement : l'étape ne saute pas quand les réponses arrivent
const ANSWERS_MIN_HEIGHT = 96;

function useConstat(request) {
  const [state, setState] = useState({ id: null, constat: null, loading: false });
  const id = request?.source_intervention_id ? request.id : null;
  useEffect(() => {
    if (!id) return undefined;
    let alive = true;
    setState({ id, constat: null, loading: true });
    fetchConstatByRequest(id)
      .then((constat) => { if (alive) setState({ id, constat, loading: false }); })
      .catch(() => { if (alive) setState({ id, constat: null, loading: false }); });
    return () => { alive = false; };
  }, [id]);
  // Une demande déjà remplacée par une autre : pas de réponses périmées
  return state.id === id ? state : { id, constat: null, loading: Boolean(id) };
}

export default function ConstatStep({ request }) {
  const { constat, loading } = useConstat(request);
  if (!request?.source_intervention_id) return null;
  const code = request.source_intervention_code ?? constat?.source_intervention_code;
  return (
    <Flex align="stretch" gap="4">
      <TimelineIcon icon={Flag} done />
      <Flex direction="column" gap="2" style={{ flex: 1, minWidth: 0, padding: '10px 0' }}>
        <Flex align="center" gap="2">
          <Text size="1" weight="bold" color="gray">Constat de</Text>
          <EntityCodeLink type="intervention" id={request.source_intervention_id} code={code} size={1} />
        </Flex>
        {loading && (
          <Flex align="center" justify="center" style={{ minHeight: ANSWERS_MIN_HEIGHT }}>
            <Spinner size="2" />
          </Flex>
        )}
        {constat && <ConstatAnswers answers={constat.answers} />}
      </Flex>
    </Flex>
  );
}

ConstatStep.propTypes = { request: PropTypes.object };
