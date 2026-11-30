/**
 * @fileoverview « Où ça s'entasse » : demandes à qualifier par site puis par équipement, avec l'âge
 * de la plus ancienne (en rouge dans la tranche d'âge la plus ancienne) ; un clic ouvre l'équipement.
 * @module components/home/PileUp
 */
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { Card, Flex, Heading, Text } from '@radix-ui/themes';
import BarList from '@/components/home/BarList';
import { pileUpItem } from '@/hooks/home/decisionQueue';

/** @param {number} [props.oldFromDays] - début de la tranche d'âge la plus ancienne (API) */
export default function PileUp({ sites, equipments, oldFromDays }) {
  const navigate = useNavigate();
  const open = (id) => navigate(`/equipements?id=${id}`);
  return (
    <Card asChild>
      <section aria-labelledby="pile-up">
        <Heading as="h2" size="3" id="pile-up">Où ça s’entasse</Heading>
        <Text as="p" size="1" color="gray" mb="2">Demandes à qualifier, âge de la plus ancienne</Text>
        {[['Sites', sites], ['Équipements', equipments]].map(([title, list]) => list?.length > 0 && (
          <Flex key={title} direction="column" mb="2">
            <Text as="div" size="1" color="gray" mb="1">{title}</Text>
            <BarList items={list.map((place) => pileUpItem(place, oldFromDays))} onSelect={open} />
          </Flex>
        ))}
      </section>
    </Card>
  );
}

PileUp.propTypes = { sites: PropTypes.array, equipments: PropTypes.array, oldFromDays: PropTypes.number };
