/**
 * @fileoverview Règles pures de l'accueil direction « Ce qui attend votre décision » (ADR 0047) :
 * regroupement des demandes, causes d'un blocage achats, phrases du bilan. L'ordre des demandes
 * et les seuils (tranches d'âge, durée de blocage) viennent de l'API.
 * @module hooks/home/decisionQueue
 */

const DAY_MS = 86400000;

/** Statuts d'une demande à trancher */
export const TO_QUALIFY_STATUSES = ['nouvelle', 'en_attente'];

/** Lignes affichées avant « Voir les N autres » (demandes anciennes, cartes de blocage) */
export const LIST_LIMIT = 5;

/** Âge en jours entiers depuis une date ISO (0 si absente ou future) */
export function ageInDays(iso, now = Date.now()) {
  if (!iso) return 0;
  const days = Math.floor((now - new Date(iso).getTime()) / DAY_MS);
  return Number.isFinite(days) && days > 0 ? days : 0;
}

/** Le backend reste juge : un bouton n'apparaît que si sa transition est permise */
export function canTransition(request, statusTo) {
  return (request?.allowed_transitions ?? []).includes(statusTo);
}

/** Tranche la plus ancienne de l'API (la dernière), ou null */
export function oldestBucket(buckets) {
  return buckets?.length ? buckets[buckets.length - 1] : null;
}

/**
 * Groupes de « À trancher », dans l'ordre de l'API : urgentes, puis tranche la plus ancienne,
 * puis les autres. Une urgente ancienne reste dans les urgentes.
 * @returns {{urgent: Array, old: Array, rest: Array, oldTitle: string}}
 */
export function groupToDecide(requests, buckets, now = Date.now()) {
  const bucket = oldestBucket(buckets);
  const groups = { urgent: [], old: [], rest: [], oldTitle: bucket ? `Plus de ${bucket.from_days} jours` : '' };
  for (const r of requests ?? []) {
    if (!TO_QUALIFY_STATUSES.includes(r.statut)) continue;
    if (r.priorite === 'urgent') groups.urgent.push(r);
    else if (bucket && ageInDays(r.created_at, now) >= bucket.from_days) groups.old.push(r);
    else groups.rest.push(r);
  }
  return groups;
}

/** Lignes visibles : tronquées à LIST_LIMIT sauf si dépliées */
export function visibleItems(items, expanded) {
  return expanded ? items : items.slice(0, LIST_LIMIT);
}

// Causes d'achat qui bloquent, par statut dérivé : [singulier, pluriel]. « reçue » ne bloque pas.
const PURCHASE_CAUSES = [
  ['to_qualify', 'à qualifier', 'à qualifier'],
  ['no_supplier_ref', 'sans réf. fournisseur', 'sans réf. fournisseur'],
  ['pending_dispatch', 'à envoyer', 'à envoyer'],
  ['rejected', 'rejetée', 'rejetées'],
  ['consultation', 'en consultation', 'en consultation'],
  ['quoted', 'chiffrée, pas commandée', 'chiffrées, pas commandées'],
  ['open', 'ouverte', 'ouvertes'],
  ['partial', 'reçue en partie', 'reçues en partie'],
  ['ordered', 'commandée', 'commandées'],
];

/** Pastilles de cause d'une intervention en attente de pièces : « 2 DA à qualifier » */
export function purchaseCauses(counts) {
  const causes = PURCHASE_CAUSES
    .filter(([key]) => (counts?.[key] ?? 0) > 0)
    .map(([key, one, many]) => `${counts[key]} DA ${counts[key] > 1 ? many : one}`);
  return causes.length > 0 ? causes : ['Aucune demande d’achat'];
}

/** Note de production entre guillemets, sinon « Aucun motif saisi » */
export function productionCause(note) {
  const text = typeof note === 'string' ? note.trim() : '';
  return text ? `« ${text} »` : 'Aucun motif saisi';
}

/** Durée de blocage : « 9 j » */
export function daysLabel(days) {
  return `${days ?? 0} j`;
}

/** Sous-titre d'une carte de blocage, seuil lu dans la réponse de l'API */
export function thresholdLabel(days) {
  return `Bloquées depuis ${days} jour${days > 1 ? 's' : ''} ou plus`;
}

/** Phrase sur une carte vide, selon l'interlocuteur ; seuil lu dans la réponse */
export function emptyBlockLabel(subject, days) {
  const who = subject === 'parts' ? 'attend une pièce' : 'attend la production';
  return `Aucune intervention ${who} depuis ${days} jour${days > 1 ? 's' : ''} ou plus.`;
}

/** Phrase de tendance du stock ; null si l'API ne donne pas de sens */
export function trendSentence(direction) {
  const sentences = { up: 'Le stock augmente', down: 'Le stock baisse', stable: 'Stock stable' };
  return sentences[direction] ?? null;
}

/**
 * Chiffres du bilan pour l'en-tête de page (champ `stats` de PageHeader) : à qualifier et sens
 * de la tendance (`trend`, dessiné en flèche par la vue), tranche la plus ancienne si non vide,
 * entrées et sorties sur la période.
 */
export function headerStats(stats) {
  if (!stats) return [];
  const oldest = oldestBucket(stats.age_buckets);
  const weeks = stats.flow?.length ?? 0;
  // Sens inconnu ou absent : pas de flèche
  const trend = trendSentence(stats.trend_direction) ? stats.trend_direction : undefined;
  return [
    { label: 'À qualifier', value: stats.stock, trend },
    oldest?.count > 0 && { label: `Plus de ${oldest.from_days} j`, value: oldest.count, color: 'red' },
    { label: `Entrées (${weeks} sem.)`, value: flowTotal(stats.flow, 'created') },
    { label: `Sorties (${weeks} sem.)`, value: flowTotal(stats.flow, 'accepted', 'rejected') },
  ].filter(Boolean);
}

/**
 * Ligne de « Où ça s'entasse » : âge de la plus ancienne, en rouge à partir du début de la
 * tranche la plus ancienne de l'API (`oldFromDays`, borne incluse).
 */
export function pileUpItem(place, oldFromDays) {
  const age = place.oldest_days;
  return {
    key: place.id, label: placeLabel(place), count: place.count,
    note: age == null ? '' : `${age} j`,
    noteColor: oldFromDays != null && age != null && age >= oldFromDays ? 'red' : undefined,
  };
}

/** Somme d'une ou plusieurs colonnes du flux hebdomadaire */
export function flowTotal(flow, ...keys) {
  return (flow ?? []).reduce((sum, w) => sum + keys.reduce((s, k) => s + (w[k] ?? 0), 0), 0);
}

/** Une valeur de la série par semaine, dans l'ordre de l'API */
export function flowSeries(flow, key) {
  return (flow ?? []).map((w) => w[key]);
}

/** « code – nom » ; l'un des deux seul s'il manque l'autre, les valeurs de l'API telles quelles */
export function placeLabel({ code, name }) {
  const c = code == null ? '' : String(code);
  const n = name == null ? '' : String(name);
  return c && n ? `${c} – ${n}` : n || c;
}

/** « équipement » d'une ligne : « code – nom » ; vide sans équipement */
export function equipmentLabel(equipement) {
  return equipement ? placeLabel(equipement) : '';
}
