#!/usr/bin/env node
/**
 * Génère le dossier de projet au format PDF à partir des sources Markdown.
 *
 * Chaîne de production :
 *   Markdown  →  HTML (marked)  →  PDF A4 (Chromium via Playwright)
 *
 * Aucun outil externe (LaTeX, pandoc, Word) n'est requis : Chromium est déjà
 * installé pour les tests end-to-end, et il est utilisé ici comme moteur de
 * rendu typographique.
 *
 * Usage :
 *   node scripts/build-pdf.mjs            # dossier complet uniquement
 *   node scripts/build-pdf.mjs --split    # fascicules séparés uniquement
 *   node scripts/build-pdf.mjs --only=uml # un seul document
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { marked } from 'marked';
import { chromium } from '@playwright/test';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = join(ROOT, 'docs', 'pdf');

// ---------------------------------------------------------------------------
//  Composition du dossier
// ---------------------------------------------------------------------------
const DOCUMENTS = [
  {
    id: 'cibles',
    title: 'Cibles et personas',
    subtitle: 'Cible principale, cœur et secondaire — profils socio-démographiques',
    source: 'docs/cibles-et-personas.md',
  },
  {
    id: 'concurrence',
    title: 'Mapping concurrentiel',
    subtitle: 'Choix des concurrents directs et positionnement',
    source: 'docs/mapping-concurrentiel.md',
  },
  {
    id: 'architecture',
    title: 'Architecture globale',
    subtitle: 'Choix de l’architecture et écart assumé avec le modèle MERN',
    source: 'docs/architecture-globale.md',
  },
  {
    id: 'frontend',
    title: 'Technologies front-end',
    subtitle: 'React, Vite, Tailwind CSS et stratégie de référencement',
    source: 'docs/justification-frontend.md',
  },
  {
    id: 'design',
    title: 'Zoning, wireframe et maquette',
    subtitle: 'Structure de l’accueil, wireframe basse fidélité et maquette haute fidélité',
    source: 'docs/design-ux-ui.md',
  },
  {
    id: 'backend',
    title: 'Technologies back-end',
    subtitle: 'Node.js, Express, validation, sécurité et fonctions serverless',
    source: 'docs/justification-backend.md',
  },
  {
    id: 'uml',
    title: 'Modélisation UML et MLD',
    subtitle: 'Cas d’utilisation, activité, séquence, classes, modèle logique de données',
    source: 'docs/uml/README.md',
  },
  {
    id: 'conformite',
    title: 'Conformité W3C et compatibilité navigateurs',
    subtitle: 'Note à destination du client — accessibilité WCAG 2.1 AA',
    source: 'docs/conformite-w3c-compatibilite-navigateurs.md',
  },
  {
    id: 'securite',
    title: 'Tickets de vulnérabilités',
    subtitle: 'Dix vulnérabilités qualifiées selon le Top 10 OWASP',
    source: 'docs/tickets-vulnerabilites.md',
  },
  {
    id: 'methodologie',
    title: 'Méthodologie de projet',
    subtitle: 'Scrum adapté, sprints, backlog et gestion du code',
    source: 'docs/methodologie-projet.md',
  },
  {
    id: 'pilotage-git',
    title: 'Pilotage du projet et gestion Git',
    subtitle: 'Tableau de pilotage, réunions, responsables, deadlines et branches',
    source: 'docs/pilotage-et-git.md',
  },
  {
    id: 'tests-charge',
    title: 'Tests et montée en charge',
    subtitle: 'Tests unitaires, fonctionnels, E2E, couverture et scénarios k6',
    source: 'docs/tests-et-montée-en-charge.md',
  },
  {
    id: 'hebergement',
    title: 'Hébergement et exploitation',
    subtitle: 'Préconisation d’hébergeur et procédures de mise en production',
    source: 'infra/deploy/runbook.md',
  },
  {
    id: 'maintenance',
    title: 'Proposition de maintenance',
    subtitle: 'Niveaux de service, taux journaliers et forfait annuel chiffré',
    source: 'docs/plan-maintenance.md',
  },
];

const DOSSIER = {
  title: 'VisioConnect',
  subtitle: 'Dossier de soutenance',
  author: 'Théo GARCES',
  context: 'Plateforme de visioconférence sécurisée et conforme RGPD',
};

// ---------------------------------------------------------------------------
//  Feuille de style d’impression
// ---------------------------------------------------------------------------
const STYLESHEET = `
  @page { size: A4; margin: 20mm 16mm 20mm 16mm; }

  :root {
    --bleu: #2563eb;
    --encre: #0f172a;
    --gris: #475569;
    --gris-clair: #e2e8f0;
    --fond-doux: #f8fafc;
  }

  * { box-sizing: border-box; }

  body {
    font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
    font-size: 10.5pt;
    line-height: 1.6;
    color: var(--encre);
    margin: 0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* ---------- Page de couverture ---------- */
  .couverture {
    height: 257mm;
    display: flex;
    flex-direction: column;
    justify-content: center;
    page-break-after: always;
    border-top: 6px solid var(--bleu);
    padding-top: 40mm;
  }
  .couverture .marque { font-size: 34pt; font-weight: 800; letter-spacing: -1px; }
  .couverture .sous-titre { font-size: 17pt; color: var(--bleu); font-weight: 600; margin-top: 6px; }
  .couverture .contexte { font-size: 11pt; color: var(--gris); margin-top: 18px; max-width: 120mm; }
  .couverture .meta { margin-top: 40mm; font-size: 10.5pt; color: var(--gris); }
  .couverture .meta strong { color: var(--encre); display: inline-block; min-width: 32mm; }

  /* ---------- Sommaire ---------- */
  .sommaire { page-break-after: always; }
  .sommaire h1 { border: none; margin-bottom: 14mm; }
  .sommaire ol { list-style: none; padding: 0; counter-reset: partie; }
  .sommaire > ol > li {
    counter-increment: partie;
    padding: 9px 0;
    border-bottom: 1px solid var(--gris-clair);
    font-weight: 600;
    font-size: 11.5pt;
  }
  .sommaire > ol > li::before {
    content: counter(partie) ". ";
    color: var(--bleu);
    font-weight: 800;
  }
  .sommaire .detail {
    font-weight: 400;
    font-size: 9.5pt;
    color: var(--gris);
    display: block;
    margin-left: 18px;
  }

  /* ---------- Intercalaires ---------- */
  .intercalaire {
    page-break-before: always;
    page-break-after: always;
    height: 240mm;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .intercalaire .numero {
    font-size: 64pt;
    font-weight: 800;
    color: var(--gris-clair);
    line-height: 1;
  }
  .intercalaire .titre { font-size: 24pt; font-weight: 700; margin-top: 10px; }
  .intercalaire .resume { font-size: 12pt; color: var(--gris); margin-top: 10px; max-width: 130mm; }

  /* ---------- Contenu ---------- */
  h1, h2, h3, h4 { color: var(--encre); page-break-after: avoid; line-height: 1.25; }
  h1 {
    font-size: 19pt;
    border-bottom: 3px solid var(--bleu);
    padding-bottom: 7px;
    margin: 0 0 16px;
  }
  h2 { font-size: 14.5pt; margin: 22px 0 9px; border-bottom: 1px solid var(--gris-clair); padding-bottom: 4px; }
  h3 { font-size: 12pt; margin: 17px 0 7px; color: var(--bleu); }
  h4 { font-size: 10.5pt; margin: 13px 0 5px; }

  p { margin: 0 0 9px; text-align: justify; orphans: 3; widows: 3; }
  ul, ol { margin: 0 0 9px; padding-left: 20px; }
  li { margin-bottom: 3px; }

  a { color: var(--bleu); text-decoration: none; }

  strong { color: var(--encre); }

  blockquote {
    margin: 12px 0;
    padding: 9px 14px;
    border-left: 4px solid var(--bleu);
    background: var(--fond-doux);
    color: var(--gris);
    page-break-inside: avoid;
  }
  blockquote p { margin: 0; }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 11px 0 15px;
    font-size: 8.8pt;
    page-break-inside: avoid;
  }
  thead { display: table-header-group; }
  th {
    background: var(--bleu);
    color: #fff;
    text-align: left;
    padding: 6px 8px;
    font-weight: 600;
  }
  td { padding: 5px 8px; border-bottom: 1px solid var(--gris-clair); vertical-align: top; }
  tbody tr:nth-child(even) { background: var(--fond-doux); }

  code {
    font-family: "Cascadia Mono", Consolas, monospace;
    font-size: 8.8pt;
    background: #f1f5f9;
    padding: 1px 4px;
    border-radius: 3px;
    color: #be123c;
  }
  pre {
    background: #0f172a;
    color: #e2e8f0;
    padding: 11px 14px;
    border-radius: 6px;
    overflow: hidden;
    font-size: 8.2pt;
    line-height: 1.5;
    page-break-inside: avoid;
    white-space: pre-wrap;
    word-break: break-word;
  }
  pre code { background: none; color: inherit; padding: 0; }

  img {
    max-width: 100%;
    /* Un diagramme doit tenir sur une page : hauteur utile A4 moins les marges. */
    max-height: 225mm;
    height: auto;
    display: block;
    margin: 14px auto;
    page-break-inside: avoid;
  }

  hr { border: none; border-top: 1px solid var(--gris-clair); margin: 20px 0; }

  .document { page-break-before: always; }
`;

// ---------------------------------------------------------------------------
//  Transformation Markdown → HTML
// ---------------------------------------------------------------------------

const MIME = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

/** Les images doivent être embarquées : le PDF est un fichier autonome. */
function inlineImages(html, sourceDir) {
  return html.replace(/<img([^>]*?)src="([^"]+)"([^>]*)>/g, (balise, avant, src, apres) => {
    if (/^(https?:|data:)/.test(src)) return balise;

    const chemin = resolve(sourceDir, src);
    if (!existsSync(chemin)) {
      console.warn(`  ⚠ image introuvable, ignorée : ${src}`);
      return '';
    }

    const extension = chemin.slice(chemin.lastIndexOf('.')).toLowerCase();
    const donnees = readFileSync(chemin).toString('base64');
    return `<img${avant}src="data:${MIME[extension] || 'image/png'};base64,${donnees}"${apres}>`;
  });
}

/** Neutralise les liens relatifs : ils n'ont aucun sens dans un document imprimé. */
function neutralizeLocalLinks(html) {
  return html.replace(
    /<a href="(?!https?:|mailto:|#)[^"]*">([\s\S]*?)<\/a>/g,
    '<span class="ref">$1</span>'
  );
}

/**
 * Markdown fusionne les lignes d'un même paragraphe. Les en-têtes de document
 * (« Auteur », « Version »…) s'écrivent une ligne par information : on force
 * le retour à la ligne en ajoutant les deux espaces significatifs de Markdown.
 */
function preserveMetadataLines(markdown) {
  return markdown
    .split('\n')
    .map((ligne) => (/^\*\*[^*]+\s?:?\*\*\s*\S/.test(ligne) ? `${ligne.trimEnd()}  ` : ligne))
    .join('\n');
}

function renderMarkdown(relativePath) {
  const absolute = join(ROOT, relativePath);
  if (!existsSync(absolute)) throw new Error(`Source introuvable : ${relativePath}`);

  const markdown = preserveMetadataLines(readFileSync(absolute, 'utf8'));
  const html = marked.parse(markdown, { gfm: true, breaks: false });
  return neutralizeLocalLinks(inlineImages(html, dirname(absolute)));
}

// ---------------------------------------------------------------------------
//  Assemblage du document HTML
// ---------------------------------------------------------------------------

const aujourdhui = new Date().toLocaleDateString('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const page = (titre, corps) => `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8"><title>${titre}</title><style>${STYLESHEET}</style></head>
<body>${corps}</body>
</html>`;

function buildCover(titre, sousTitre, contexte) {
  return `
  <section class="couverture">
    <div class="marque">${titre}</div>
    <div class="sous-titre">${sousTitre}</div>
    <p class="contexte">${contexte}</p>
    <div class="meta">
      <div><strong>Auteur</strong> ${DOSSIER.author}</div>
      <div><strong>Date</strong> ${aujourdhui}</div>
      <div><strong>Version</strong> 1.0</div>
    </div>
  </section>`;
}

function buildToc() {
  const entrees = DOCUMENTS.map(
    (d) => `<li>${d.title}<span class="detail">${d.subtitle}</span></li>`
  ).join('\n');
  return `<section class="sommaire"><h1>Sommaire</h1><ol>${entrees}</ol></section>`;
}

function buildDossier() {
  const parties = DOCUMENTS.map((doc, index) => {
    console.log(`  • ${doc.title}`);
    return `
      <section class="intercalaire">
        <div class="numero">${String(index + 1).padStart(2, '0')}</div>
        <div class="titre">${doc.title}</div>
        <p class="resume">${doc.subtitle}</p>
      </section>
      <section class="document">${renderMarkdown(doc.source)}</section>`;
  }).join('\n');

  return page(
    `${DOSSIER.title} — ${DOSSIER.subtitle}`,
    buildCover(DOSSIER.title, DOSSIER.subtitle, DOSSIER.context) + buildToc() + parties
  );
}

// ---------------------------------------------------------------------------
//  Rendu PDF
// ---------------------------------------------------------------------------

const footerTemplate = (mention) => `
  <div style="width:100%;font-size:7.5pt;color:#64748b;padding:0 16mm;
              font-family:'Segoe UI',Arial,sans-serif;display:flex;justify-content:space-between;">
    <span>${mention}</span>
    <span>Page <span class="pageNumber"></span> / <span class="totalPages"></span></span>
  </div>`;

async function renderPdf(navigateur, html, fichier, mention) {
  if (gardeHtml) writeFileSync(fichier.replace(/\.pdf$/, '.html'), html);

  const onglet = await navigateur.newPage();
  await onglet.setContent(html, { waitUntil: 'networkidle' });
  await onglet.emulateMedia({ media: 'print' });
  await onglet.pdf({
    path: fichier,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: footerTemplate(mention),
    margin: { top: '18mm', bottom: '20mm', left: '16mm', right: '16mm' },
  });
  await onglet.close();
}

async function appendAnnexes(fichierPrincipal, navigateur, mention) {
  const gantt = join(ROOT, 'gantt-visiconnect.pdf');
  const rapports = [
    gantt,
    join(ROOT, 'k6 report.pdf'),
    join(ROOT, 'k6 report preprod.pdf'),
  ].filter(existsSync);

  if (!rapports.length) return;

  const { PDFDocument } = await import('pdf-lib');
  const dossier = await PDFDocument.load(readFileSync(fichierPrincipal));
  const annexeHtml = page(
    'Annexes — Gantt et rapports k6',
    `<section class="intercalaire">
      <div class="numero">A</div>
      <div class="titre">Annexes — Gantt et rapports k6</div>
      <p class="resume">Preuves de pilotage du projet et résultats des tests de montée en charge.</p>
      <ol>
        ${existsSync(gantt) ? '<li>Diagramme de Gantt VisioConnect</li>' : ''}
        <li>Rapport k6 — exécution du 11 août 2026 à 11:22:59</li>
        <li>Rapport k6 préproduction — exécution du 11 août 2026 à 11:42:53</li>
      </ol>
    </section>`
  );
  const annexeTemp = join(OUTPUT_DIR, '.annexes-gantt-k6.pdf');
  await renderPdf(navigateur, annexeHtml, annexeTemp, mention);

  const annexe = await PDFDocument.load(readFileSync(annexeTemp));
  for (const pageAnnexe of await dossier.copyPages(annexe, annexe.getPageIndices())) {
    dossier.addPage(pageAnnexe);
  }

  for (const rapport of rapports) {
    const rapportPdf = await PDFDocument.load(readFileSync(rapport));
    const indices = rapportPdf.getPageIndices();
    for (const pageRapport of await dossier.copyPages(rapportPdf, indices)) {
      dossier.addPage(pageRapport);
    }
  }

  writeFileSync(fichierPrincipal, await dossier.save());
  rmSync(annexeTemp, { force: true });
  console.log(`  • ${rapports.length} annexe(s) ajouté(s)`);
}

// ---------------------------------------------------------------------------
//  Point d'entrée
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const seulement = args.find((a) => a.startsWith('--only='))?.split('=')[1];
const splitSeul = args.includes('--split');
const gardeHtml = args.includes('--html');

mkdirSync(OUTPUT_DIR, { recursive: true });

const navigateur = await chromium.launch();
const mention = `${DOSSIER.title} — ${DOSSIER.author}`;

try {
  if (!splitSeul && !seulement) {
    console.log('Assemblage du dossier complet…');
    const fichier = join(OUTPUT_DIR, 'Dossier soutenance.pdf');
    await renderPdf(navigateur, buildDossier(), fichier, mention);
    await appendAnnexes(fichier, navigateur, mention);
    console.log(`✓ ${fichier}\n`);
  }

  if (splitSeul && !seulement) console.log('Génération des fascicules…');

  for (const doc of DOCUMENTS) {
    if (!splitSeul && !seulement) break;
    if (seulement && doc.id !== seulement) continue;

    const html = page(
      doc.title,
      buildCover(doc.title, doc.subtitle, DOSSIER.context) + renderMarkdown(doc.source)
    );
    const fichier = join(OUTPUT_DIR, `${doc.id}.pdf`);
    await renderPdf(navigateur, html, fichier, `${mention} — ${doc.title}`);
    console.log(`✓ ${fichier}`);
  }
} finally {
  await navigateur.close();
}

console.log(`\nPDF disponibles dans ${OUTPUT_DIR}`);
