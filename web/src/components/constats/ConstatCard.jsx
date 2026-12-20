/**
 * Carte « Constat » d'une demande issue d'un constat : réponses détaillées et lien vers
 * l'intervention d'origine. Au-dessus de la demande, qui ne garde que son résumé.
 * @module components/constats/ConstatCard
 */
import PropTypes from 'prop-types';
import { Card, Flex, Heading } from '@radix-ui/themes';
import { Flag } from 'lucide-react';
import ConstatAnswers from '@/components/constats/ConstatAnswers';
import { ConstatOrigin, useRequestConstat } from '@/components/intervention-requests/RequestConstatBlock';

export default function ConstatCard({ request }) {
  const constat = useRequestConstat(request);
  if (!request?.source_intervention_id) return null;
  return (
    <Card>
      <Flex align="center" gap="2" mb="2">
        <Flag size={14} color="var(--accent-9)" />
        <Heading size="2">Constat</Heading>
      </Flex>
      {constat && <ConstatAnswers answers={constat.answers} />}
      <ConstatOrigin detail={request} constat={constat} />
    </Card>
  );
}

ConstatCard.propTypes = { request: PropTypes.object };
