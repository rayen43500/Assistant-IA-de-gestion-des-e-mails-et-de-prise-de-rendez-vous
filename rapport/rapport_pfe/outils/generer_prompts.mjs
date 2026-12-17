/**
 * Génère rapport/PROMPTS_CONCEPTION.md : un prompt par diagramme du rapport, construit à partir
 * du contenu exact des figures TikZ (classes, acteurs, cas d'utilisation, messages de séquence).
 *
 * Usage : node rapport/rapport_pfe/outils/generer_prompts.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RAPPORT = path.resolve(HERE, '..');
const SORTIE = path.resolve(RAPPORT, '..', 'PROMPTS_CONCEPTION.md');
const CHAPITRES = ['chapitre1', 'chapitre2', 'chapitre3', 'chapitre4', 'chapitre5', 'chapitre6'];

/** Nettoie un texte LaTeX pour le rendre lisible dans un prompt */
function texte(s = '') {
  return s
    .replace(/\\(centering|footnotesize|scriptsize|small|tiny|itshape|bfseries)(?![a-zA-Z])/g, '')
    .replace(/-\\\\(\[[^\]]*\])?\s*/g, '-')
    .replace(/\\nodepart\{second\}/g, '\n')
    .replace(/\\\\(\[[^\]]*\])?/g, '\n')
    .replace(/\\newline/g, ' ')
    .replace(/\\(textbf|textit|emph|texttt|underline|centering)\{([^{}]*)\}/g, '$2')
    .replace(/\\(centering|footnotesize|scriptsize|small|tiny|itshape|bfseries)\b/g, '')
    .replace(/\\\{/g, '{').replace(/\\\}/g, '}')
    .replace(/\\_/g, '_').replace(/\\&/g, '&').replace(/\\%/g, '%').replace(/~/g, ' ')
    .replace(/\\ldots|\\dots/g, '…')
    .replace(/[{}]/g, '')
    .replace(/[ \t]+/g, ' ')
    .split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
}

/** Contenu entre accolades équilibrées à partir de l'index i (sur l'accolade ouvrante) */
function groupe(s, i) {
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '{') depth++;
    else if (s[j] === '}') { depth--; if (depth === 0) return [s.slice(i + 1, j), j + 1]; }
  }
  return ['', s.length];
}
function argsApres(s, i, n) {
  const out = [];
  let k = i;
  for (let a = 0; a < n; a++) {
    while (k < s.length && s[k] !== '{') k++;
    const [g, next] = groupe(s, k);
    out.push(g);
    k = next;
  }
  return out;
}

/** Tous les \node[...] (nom) at (...) {texte} */
function noeuds(src) {
  const res = [];
  const re = /\\node(\[[^\]]*\])?\s*(\([^)]*\))?\s*(at\s*\([^)]*\))?\s*\{/g;
  let m;
  while ((m = re.exec(src))) {
    const [contenu] = groupe(src, re.lastIndex - 1);
    res.push({ style: m[1] || '', nom: (m[2] || '').replace(/[()]/g, ''), texte: texte(contenu) });
  }
  return res;
}

function analyserSequence(src) {
  const participants = [];
  for (const m of src.matchAll(/\\new(thread|inst)(\[[^\]]*\])?\{([^}]*)\}\{([^}]*)\}/g)) participants.push(texte(m[4]));
  const messages = [];
  const re = /\\begin\{(call|callself|sdblock)\}|\\mess|\\end\{sdblock\}/g;
  let m;
  while ((m = re.exec(src))) {
    if (m[0] === '\\end{sdblock}') { messages.push('  (fin du bloc)'); continue; }
    if (m[1] === 'sdblock') { const [t, c] = argsApres(src, re.lastIndex, 2); messages.push(`[bloc ${texte(t)} : ${texte(c)}]`); continue; }
    if (m[1] === 'callself') { const [de, msg] = argsApres(src, re.lastIndex, 2); messages.push(`${de} -> ${de} : ${texte(msg)}`); continue; }
    if (m[1] === 'call') {
      const [de, msg, vers, ret] = argsApres(src, re.lastIndex, 4);
      messages.push(`${de} -> ${vers} : ${texte(msg)}${ret ? `   (retour : ${texte(ret)})` : ''}`);
      continue;
    }
    const [de, msg, vers] = argsApres(src, re.lastIndex, 3);
    messages.push(`${de} -> ${vers} : ${texte(msg)}`);
  }
  const alias = {};
  for (const mm of src.matchAll(/\\new(?:thread|inst)(?:\[[^\]]*\])?\{([^}]*)\}\{([^}]*)\}/g)) alias[mm[1]] = texte(mm[2]);
  return {
    participants,
    messages: messages.map((l) => l.replace(/^(\w+) -> (\w+)/, (_, a, b) => `${alias[a] || a} -> ${alias[b] || b}`)),
  };
}

function typeFigure(titre, src) {
  if (/sequencediagram/.test(src)) return 'sequence';
  if (/Diagramme de classes/i.test(titre)) return 'classes';
  if (/cas d'utilisation/i.test(titre)) return 'cas';
  return 'autre';
}

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[«»"']/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60);

const STYLE = `Style attendu (identique pour tous les diagrammes) : notation UML 2.5 stricte, fond blanc, traits noirs, police sans empattement, libellés en français, aucune couleur vive (gris clair autorisé pour les fonds), lisible une fois réduit à la largeur d'une page A4.`;

const figures = [];
for (const ch of CHAPITRES) {
  const src = fs.readFileSync(path.join(RAPPORT, 'chapitres', `${ch}.tex`), 'utf8');
  for (const m of src.matchAll(/\\begin\{figure\}[\s\S]*?\\end\{figure\}/g)) {
    const bloc = m[0];
    if (!/tikzpicture|sequencediagram/.test(bloc)) continue;
    const cap = bloc.match(/\\caption\{([\s\S]*?)\}\\label\{([^}]*)\}/);
    if (!cap) continue;
    figures.push({ chapitre: ch, titre: texte(cap[1]), label: cap[2], src: bloc, avant: src.slice(Math.max(0, m.index - 2500), m.index) });
  }
}

let md = `# Prompts pour les diagrammes de conception du rapport

Ce fichier contient **un prompt par diagramme** du rapport (${figures.length} au total). Chaque prompt reprend le contenu exact du diagramme actuellement dessiné dans le rapport (classes et attributs, acteurs, cas d'utilisation, messages des séquences), pour que le diagramme refait soit cohérent avec le texte du rapport.

## Comment l'utiliser

1. Copiez un prompt dans l'outil de votre choix (ChatGPT, Claude, Gemini…). Il demande du **code PlantUML**.
2. Collez le code obtenu dans https://www.plantuml.com/plantuml (ou l'extension PlantUML de VS Code, ou draw.io → Arrange → Insert → Advanced → PlantUML) et exportez en **PNG** (ou dessinez-le dans draw.io / StarUML à partir de la liste des éléments).
3. Enregistrez l'image **sous le nom indiqué** dans \`rapport/rapport_pfe/images/conception/\`.
4. Envoyez-moi les images : je remplace le dessin TikZ par l'image dans le bon chapitre, au bon endroit, avec la même légende.

> Vérifiez toujours que le diagramme produit contient **tous** les éléments listés et **rien d'inventé** (pas de classe, d'attribut ou de message absent de la liste).

${STYLE}

## Sommaire

| N° | Chapitre | Diagramme | Fichier à produire |
|---|---|---|---|
`;

figures.forEach((f, i) => {
  f.fichier = `${String(i + 1).padStart(2, '0')}_${slug(f.titre)}.png`;
  md += `| ${i + 1} | ${f.chapitre.replace('chapitre', '')} | ${f.titre} | \`images/conception/${f.fichier}\` |\n`;
});

figures.forEach((f, i) => {
  const type = typeFigure(f.titre, f.src);
  md += `\n---\n\n## ${i + 1}. ${f.titre}\n\n- **Chapitre** : ${f.chapitre.replace('chapitre', '')} (étiquette LaTeX \`${f.label}\`)\n- **Fichier à produire** : \`images/conception/${f.fichier}\`\n\n**Prompt à copier :**\n\n\`\`\`text\n`;
  md += `Tu es un expert UML. Génère le code PlantUML complet (de @startuml à @enduml) du diagramme suivant, pour le rapport de projet « SecrétaireDalenda », un assistant IA de gestion des e-mails et de prise de rendez-vous pour cabinets médicaux et juridiques (frontend React, API Node.js/Express, base MongoDB, service d'IA Python/FastAPI, automatisations n8n, Google Gmail/Calendar).\n\n`;
  md += `Diagramme : ${f.titre}\n\n`;

  if (type === 'classes') {
    const classes = noeuds(f.src).filter((n) => /classe/.test(n.style));
    md += `Type : diagramme de classes UML. Représente exactement les classes ci-dessous, avec ces attributs et ces types (pas de méthodes inventées) :\n\n`;
    for (const c of classes) {
      const [nom, ...attrs] = c.texte.split('\n');
      md += `Classe ${nom}\n${attrs.map((a) => `  - ${a}`).join('\n')}\n`;
    }
    const nomDe = Object.fromEntries(classes.map((c) => [c.nom, c.texte.split('\n')[0]]));
    const assos = [];
    for (const ligne of f.src.split('\n').filter((l) => /\\draw\[asso\]/.test(l))) {
      const ids = [...ligne.matchAll(/([a-z]+)\.(?:north|south|east|west|text|center)/g)].map((m) => m[1]).filter((id) => nomDe[id]);
      if (ids.length < 2) continue;
      const a = ids[0];
      const b = ids.slice(1).find((id) => id !== a);
      if (!b) continue;
      const labels = [...ligne.matchAll(/node\[mult([^\]]*)\]\{([^}]*)\}/g)];
      const mults = labels.filter((m) => !/itshape/.test(m[1])).map((m) => m[2]);
      const role = labels.find((m) => /itshape/.test(m[1]))?.[2];
      // Une seule multiplicité dessinée : elle porte sur l'extrémité d'arrivée, l'autre vaut 1
      const [g, d] = mults.length === 1 ? ['1', mults[0]] : [mults[0] || '1', mults[1] || '*'];
      assos.push(`${nomDe[a]} (${g}) — (${d}) ${nomDe[b]}${role ? `   [rôle : ${role}]` : ''}`);
    }
    if (assos.length) md += `\nAssociations à tracer, avec ces multiplicités exactes (côté gauche — côté droit) :\n${[...new Set(assos)].map((a) => `  - ${a}`).join('\n')}\n`;
    md += `\nLes types en français (Role, StatutCompte, Creneau…) sont des énumérations ou des structures imbriquées : affiche-les comme types d'attributs, sans créer de classes supplémentaires sauf demande.\n`;
  } else if (type === 'cas') {
    const ns = noeuds(f.src);
    const ucs = ns.filter((n) => /uc/.test(n.style) || /ellipse/.test(n.style));
    const acteurs = ns.filter((n) => /below/.test(n.style) && n.texte && !/ellipse|uc|draw/.test(n.style));
    const systeme = ns.find((n) => /bfseries/.test(n.style) || /font=\\small\\bfseries/.test(n.style));
    md += `Type : diagramme de cas d'utilisation UML${systeme ? ` (système : « ${systeme.texte} »)` : ''}.\n\nActeurs :\n${acteurs.map((a) => `  - ${a.texte.replace(/\n/g, ' ')}`).join('\n')}\n\nCas d'utilisation :\n${ucs.map((u) => `  - ${u.texte.replace(/\n/g, ' ')}`).join('\n')}\n`;
    if (/gen\]|Triangle\[open/.test(f.src)) md += `\nUtilise des relations de généralisation entre acteurs lorsqu'un acteur hérite des cas d'un autre (administrateur → praticien, super-administrateur → administrateur).\n`;
    if (/«include»/.test(f.src)) md += `Ajoute les relations «include» indiquées dans le texte du rapport.\n`;
    const note = ns.find((n) => /yellow/.test(n.style));
    if (note) md += `Ajoute une note : « ${note.texte.replace(/\n/g, ' ')} »\n`;
  } else if (type === 'sequence') {
    const { participants, messages } = analyserSequence(f.src);
    md += `Type : diagramme de séquence UML (barres d'activation, messages synchrones avec retour en pointillés, fragments alt/opt/loop).\n\nParticipants, dans cet ordre (le premier est un acteur) :\n${participants.map((p) => `  - ${p}`).join('\n')}\n\nMessages, dans l'ordre :\n${messages.map((x, k) => `  ${k + 1}. ${x}`).join('\n')}\n`;
  } else {
    const ns = noeuds(f.src).filter((n) => n.texte);
    const nomDe = Object.fromEntries(ns.filter((n) => n.nom).map((n) => [n.nom, n.texte.replace(/\n/g, ' / ')]));
    const liens = [];
    for (const ligne of f.src.split('\n').filter((l) => /\\draw/.test(l) && /->|-\{|Stealth|Latex|>\]/.test(l))) {
      const ids = [...ligne.matchAll(/\(\[?[^()]*?\]?([a-zA-Z][\w]*)(?:\.[\w ]+)?\)/g)].map((m) => m[1]).filter((id) => nomDe[id]);
      if (ids.length < 2) continue;
      const etiquette = [...ligne.matchAll(/node\[[^\]]*\]\s*\{([^}]*)\}/g)].map((m) => texte(m[1])).filter(Boolean).join(' / ');
      liens.push(`${nomDe[ids[0]]} -> ${nomDe[ids[ids.length - 1]]}${etiquette ? ` : ${etiquette}` : ''}`);
    }
    const genre = /Cycle de vie/i.test(f.titre) ? `diagramme d'états-transitions UML (états, transitions et leurs événements)`
      : /Architecture/i.test(f.titre) ? `diagramme de composants / de déploiement UML`
      : `diagramme d'activité UML (ou schéma de flux) selon le plus lisible`;
    md += `Type : ${genre}.\n\nÉléments présents dans le schéma actuel (boîtes et étiquettes) :\n${ns.map((n) => `  - ${n.texte.replace(/\n/g, ' / ')}`).join('\n')}\n`;
    if (liens.length) md += `\nLiaisons repérées (flèches et libellés) :\n${[...new Set(liens)].map((l) => `  - ${l}`).join('\n')}\n`;
    const tikz = (f.src.match(/\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}/) || [''])[0];
    md += `\nVoici le code TikZ du schéma actuel, qui fait foi : reproduis exactement les mêmes éléments, liaisons et libellés (traduis-le, n'ajoute rien).\n\n${tikz}\n`;
  }
  md += `\n${STYLE}\nRéponds uniquement avec le code PlantUML.\n\`\`\`\n`;
});

fs.writeFileSync(SORTIE, md, 'utf8');
console.log(`${figures.length} prompts écrits dans ${SORTIE}`);
