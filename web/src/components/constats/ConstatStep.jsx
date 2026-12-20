/**
 * Étape « Constat » de la frise de création d'intervention : il existe avant la demande.
 * Même maillon que les autres étapes (icône, pointillés, sans cadre) : origine puis réponses.
 * @module components/constats/ConstatStep
 */
import PropTypes from 'prop-types';
import { Flex, Text } from '@radix-ui/themes';
import { Flag } from 'lucide-react';
import ConstatAnswers from '@/components/constats/ConstatAnswers';
import { TimelineIcon } from '@/components/interventions/InterventionFormFields';
import { EntityCodeLink } from '@/components/shared/EntityCodeLink';
import { useRequestConstat } from '@/components/intervention-requests/RequestConstatBlock';

export default function ConstatStep({ request }) {
  const constat = useRequestConstat(request);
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
        {constat && <ConstatAnswers answers={constat.answers} />}
      </Flex>
    </Flex>
  );
}

ConstatStep.propTypes = { request: PropTypes.object };
