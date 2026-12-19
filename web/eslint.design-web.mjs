// Règle d'apparence du front web (docs/guides/design-web.md, section 1) : pas de couleur
// ni de taille de texte en dur dans un composant. Plugin local, sans dépendance.
const COLOR = /#[0-9a-f]{3,8}\b|\brgba?\(/i;

function report(context, node, text) {
  if (COLOR.test(text)) {
    context.report({ node, message: 'Couleur en dur : prop color de Radix ou var(--<couleur>-<n>) (design-web 1.1).' });
  }
}

const noHardcodedStyle = {
  meta: { type: 'suggestion', schema: [] },
  create(context) {
    return {
      Literal(node) {
        if (typeof node.value === 'string') report(context, node, node.value);
      },
      TemplateElement(node) {
        report(context, node, node.value.raw);
      },
      'Property[key.name="fontSize"], Property[key.value="fontSize"]'(node) {
        context.report({ node, message: 'fontSize en dur : prop size de Text ou Heading (design-web 1.2).' });
      },
    };
  },
};

export default { rules: { 'no-hardcoded-style': noHardcodedStyle } };
