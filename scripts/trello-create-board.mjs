import fs from 'node:fs/promises';

const API_BASE = 'https://api.trello.com/1';
const apiKey = process.env.TRELLO_API_KEY?.trim();
const token = process.env.TRELLO_TOKEN?.trim();
const boardName = process.env.TRELLO_BOARD_NAME?.trim() || 'VisioConnect — Pilotage';
const csvPath = process.env.TRELLO_CSV_PATH?.trim() || 'docs/trello-import-visiconnect.csv';

if (!apiKey || !token) {
  console.error('Définissez TRELLO_API_KEY et TRELLO_TOKEN avant l’exécution.');
  process.exit(1);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else {
        quoted = !quoted;
      }
    } else if (char === ';' && !quoted) {
      row.push(field.trim());
      field = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field.trim());
      if (row.some((value) => value)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }

  row.push(field.trim());
  if (row.some((value) => value)) rows.push(row);

  const headers = rows.shift();
  return rows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] || ''])));
}

function toIsoDate(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return '';
  return `${match[3]}-${match[2]}-${match[1]}T18:00:00.000Z`;
}

async function trello(method, path, params = {}) {
  const url = new URL(API_BASE + path);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('token', token);
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(name, String(value));
  }

  const response = await fetch(url, { method });
  if (!response.ok) {
    throw new Error(`${method} ${path}: ${response.status} ${await response.text()}`);
  }
  return response.status === 204 ? null : response.json();
}

const csvText = await fs.readFile(csvPath, 'utf8');
const cards = parseCsv(csvText);

const board = await trello('POST', '/boards/', { name: boardName, defaultLists: false, prefs_permissionLevel: 'private' });
const listNames = [...new Set(cards.map((card) => card['Liste']))];
const lists = {};

for (const name of listNames) {
  const list = await trello('POST', '/lists', { name, idBoard: board.id, pos: 'bottom' });
  lists[name] = list;
}

const members = await trello('GET', `/boards/${board.id}/members`, { fields: 'fullName,username' });
const responsibleIds = new Map();
for (const member of members) {
  responsibleIds.set(member.fullName.trim().toLowerCase(), member.id);
  responsibleIds.set(member.username.trim().toLowerCase(), member.id);
}

const labelColors = ['blue', 'green', 'orange', 'purple', 'red', 'yellow'];
const labels = new Map();
const labelNames = [...new Set(cards.map((card) => card['Étiquette']).filter(Boolean))];

for (let i = 0; i < labelNames.length; i += 1) {
  const name = labelNames[i];
  const label = await trello('POST', '/labels', { idBoard: board.id, name, color: labelColors[i % labelColors.length] });
  labels.set(name, label.id);
}

let created = 0;
for (const card of cards) {
  const responsible = card['Responsable']?.trim().toLowerCase();
  const responsibleId = responsibleIds.get(responsible);
  const start = toIsoDate(card['Date de début']);
  const due = toIsoDate(card['Date d\u0027échéance']);
  const labelId = labels.get(card['Étiquette']);

  await trello('POST', '/cards', {
    idList: lists[card['Liste']].id,
    name: card['Nom'],
    desc: card['Description'],
    start,
    due,
    idMembers: responsibleId,
    idLabels: labelId,
  });
  created += 1;
}

console.log(`Board créé: ${board.url}`);
console.log(`${created} cartes créées dans ${listNames.length} listes.`);
