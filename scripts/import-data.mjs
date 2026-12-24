#!/usr/bin/env node
/**
 * Imports the pay tables into src/services/publicServiceCalculatorService/data/.
 *
 * Source: https://oeffentlicher-dienst.info. Its terms of use (/info/nutzung/) allow
 * reusing the table data with a clear reference to the source.
 *
 * Usage:  npm run import-data            (uses the cache in .cache/import)
 *         npm run import-data -- --fresh (downloads everything again)
 *
 * For a new pay round, add the new table id to TARIFF_CONTRACTS or EMPLOYERS below.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = 'https://oeffentlicher-dienst.info';
const CACHE_DIR = process.env.CACHE_DIR ?? '.cache/import';
const OUT_DIR = 'src/services/publicServiceCalculatorService/data';
const FRESH = process.argv.includes('--fresh');
const CONCURRENCY = 4;

// ---------------------------------------------------------------- configuration

const T = (id, validFrom, validTo, extra = {}) => ({ id, validFrom, validTo, ...extra });

const TV_L_HOURS = {
  'Baden-Württemberg': 39.5, Bayern: 40, Berlin: 39.4, Brandenburg: 40, Bremen: 39.2,
  Hamburg: 39, 'Mecklenburg-Vorpommern': 40, Niedersachsen: 39.8, 'Nordrhein-Westfalen': 39.83,
  'Rheinland-Pfalz': 39, Saarland: 39.5, Sachsen: 40, 'Sachsen-Anhalt': 40,
  'Schleswig-Holstein': 38.7, 'Thüringen': 40,
};
const TV_L_STATES = Object.keys(TV_L_HOURS);
const ALL_STATES = [...TV_L_STATES, 'Hessen'].sort((a, b) => a.localeCompare(b, 'de'));

const tvoed = (path, idPrefix) => [
  T(`${idPrefix}-2025`, '2025-04-01', '2026-04-30', { path }),
  T(`${idPrefix}-2026`, '2026-05-01', '2027-03-31', { path }),
];
const tvl = (path, idPrefix, years = ['2025', '2026', '2027', '2028']) => {
  const dates = {
    2025: ['2025-02-01', '2026-03-31'], 2026: ['2026-04-01', '2027-02-28'],
    2027: ['2027-03-01', '2027-12-31'], 2028: ['2028-01-01', '2028-01-31'],
  };
  return years.map((y) => T(`${idPrefix}-${y}`, ...dates[y], { path }));
};

const TARIFF_CONTRACTS = {
  'tvoed-vka': { name: 'TVöD Kommunen (VKA)', weeklyHours: 39, states: ALL_STATES, tables: tvoed('tvoed/vka', 'tvoed-vka') },
  'tvoed-bund': { name: 'TVöD Bund', weeklyHours: 39, states: ALL_STATES, tables: tvoed('tvoed/bund', 'tvoed-bund') },
  'tvoed-sue': { name: 'TVöD Sozial- und Erziehungsdienst', weeklyHours: 39, states: ALL_STATES, tables: tvoed('tvoed/sue', 'tvoed-sue') },
  'tvoed-p': { name: 'TVöD Pflege (P)', weeklyHours: 39, states: ALL_STATES, tables: tvoed('tvoed/p', 'tvoed-p') },
  'tv-l': { name: 'TV-L Länder', weeklyHours: 39.5, weeklyHoursByState: TV_L_HOURS, states: TV_L_STATES, tables: tvl('tv-l/allg', 'tv-l') },
  'tv-l-kr': { name: 'TV-L Pflege (KR)', weeklyHours: 38.5, states: TV_L_STATES, tables: tvl('tv-l/kr', 'tv-l-kr') },
  'tv-l-s': { name: 'TV-L Sozial- und Erziehungsdienst', weeklyHours: 39.5, weeklyHoursByState: TV_L_HOURS, states: TV_L_STATES, tables: tvl('tv-l/s', 'tv-l-sue', ['2026', '2027', '2028']) },
  'tv-h': {
    name: 'TV-H Hessen', weeklyHours: 40, states: ['Hessen'],
    tables: [
      T('tv-h-2025b', '2025-08-01', '2026-06-30', { path: 'tv-h' }),
      T('tv-h-2026', '2026-07-01', '2027-09-30', { path: 'tv-h' }),
      T('tv-h-2027', '2027-10-01', '2028-02-29', { path: 'tv-h' }),
    ],
  },
};

const triple = (prefix) => [
  T(`${prefix}-2026`, '2026-04-01', '2027-02-28'),
  T(`${prefix}-2027`, '2027-03-01', '2027-12-31'),
  T(`${prefix}-2028`, '2028-01-01', null),
];

// weeklyHours: regular full time of civil servants, editable in the app
const EMPLOYERS = {
  Bund: { land: 'bund', weeklyHours: 41, tables: [T('beamte-bund-2026x', '2026-05-01', null, { status: 'Abschlagszahlung nach BMI-Rundschreiben, Gesetz noch nicht beschlossen' })] },
  'Baden-Württemberg': { land: 'bw', weeklyHours: 41, tables: triple('beamte-bawue') },
  Bayern: {
    land: 'by', weeklyHours: 40,
    tables: [
      T('beamte-bayern-2026', '2026-10-01', '2027-08-31'),
      T('beamte-bayern-2027', '2027-09-01', '2027-12-31'),
      T('beamte-bayern-2028', '2028-01-01', null),
    ],
  },
  Berlin: { land: 'be', weeklyHours: 40, tables: [T('beamte-berlin-2026b', '2026-04-01', '2027-02-28'), T('beamte-berlin-2027', '2027-03-01', null)] },
  Brandenburg: { land: 'br', weeklyHours: 40, tables: [T('beamte-brandenburg-2026', '2026-01-01', null)] },
  Bremen: { land: 'hb', weeklyHours: 40, tables: [T('beamte-bremen-2025b', '2024-12-01', null, { status: 'Stand: Gesetzentwurf' })] },
  Hamburg: { land: 'hh', weeklyHours: 40, tables: triple('beamte-hamburg') },
  Hessen: { land: 'he', weeklyHours: 41, tables: [T('beamte-hessen-2026', '2026-07-01', '2027-09-30'), T('beamte-hessen-2027', '2027-10-01', null)] },
  'Mecklenburg-Vorpommern': { land: 'mv', weeklyHours: 40, tables: triple('beamte-mv') },
  Niedersachsen: { land: 'ni', weeklyHours: 40, tables: [T('beamte-nds-2026', '2026-04-01', null)] },
  'Nordrhein-Westfalen': {
    land: 'nw', weeklyHours: 41,
    tables: [
      T('beamte-nrw-2026', '2026-04-01', '2026-12-31'),
      T('beamte-nrw-2027a', '2027-01-01', '2027-02-28'),
      T('beamte-nrw-2027b', '2027-03-01', '2027-12-31'),
    ],
  },
  'Rheinland-Pfalz': { land: 'rp', weeklyHours: 40, tables: triple('beamte-rlp') },
  Saarland: { land: 'sl', weeklyHours: 40, tables: triple('beamte-saar') },
  Sachsen: { land: 'sn', weeklyHours: 40, tables: triple('beamte-sachsen') },
  'Sachsen-Anhalt': { land: 'st', weeklyHours: 40, tables: triple('beamte-st') },
  'Schleswig-Holstein': { land: 'sh', weeklyHours: 41, tables: [T('beamte-sh-2026', '2026-01-01', '2026-12-31'), T('beamte-sh-2027', '2027-01-01', null)] },
  'Thüringen': { land: 'th', weeklyHours: 40, tables: triple('beamte-thueringen') },
};

// ---------------------------------------------------------------- download

let downloads = 0;
const warnings = [];

async function fetchText(url) {
  const file = path.join(CACHE_DIR, createHash('sha1').update(url).digest('hex') + '.html');
  if (!FRESH) {
    try { return await readFile(file, 'utf8'); } catch { /* not cached yet */ }
  }
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = new TextDecoder('iso-8859-15').decode(await res.arrayBuffer());
      await writeFile(file, text, 'utf8');
      downloads++;
      if (downloads % 200 === 0) console.log(`  ... ${downloads} pages downloaded`);
      await new Promise((r) => setTimeout(r, 120));
      return text;
    } catch (error) {
      if (attempt >= 5) throw new Error(`${url}: ${error.message}`);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

async function mapPool(items, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  }));
  return results;
}

// ---------------------------------------------------------------- parsing

const ENTITIES = { nbsp: ' ', euro: '€', uuml: 'ü', auml: 'ä', ouml: 'ö', Uuml: 'Ü', Auml: 'Ä', Ouml: 'Ö', szlig: 'ß', sect: '§', amp: '&' };
const decodeEntities = (s) => s.replace(/&(\w+);/g, (m, e) => ENTITIES[e] ?? m);
const stripTags = (s) => decodeEntities(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** steps are numbers, some tables split one into 1a and 1b */
const sortSteps = (steps) => [...steps].sort((a, b) => a.localeCompare(b, 'de', { numeric: true }));

const groupName = (id) => id.replace(/_/g, ' ').trim();

function parseMatrix(html) {
  const groups = {};
  const cell = /[?&]g=([^&"]+)&(?:amp;)?s=(\d+[a-z]?)(?![\da-z])[^"]*"[^>]*>(?:\s*<[^>]+>)*\s*([\d.]+)\s*</g;
  for (const m of html.matchAll(cell)) {
    const [, g, s, value] = m;
    const name = groupName(g.replace(/\+/g, ' ').replace(/%([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))));
    (groups[name] ??= {})[s] = Number(value);
  }
  return groups;
}

/** Lines "label: amount €" of the monthly or yearly block of one calculation */
function parseBlock(html, title) {
  const block = new RegExp(`<u>${title}[^<]*</u>([\\s\\S]*?)</pre>`).exec(html);
  if (!block) return [];
  const lines = [];
  for (const raw of decodeEntities(block[1].replace(/<[^>]+>/g, '')).split('\n')) {
    const m = /^\s*(.+?):?\s+(-?\s*[\d.]+)\s*€/.exec(raw);
    if (m) lines.push({ label: m[1].replace(/:$/, '').trim(), value: Number(m[2].replace(/\s/g, '')) });
  }
  return lines;
}

async function calculation(tablePath, tableId, group, step, { zulageid = [], ...params } = {}) {
  const query = new URLSearchParams({ id: tableId, g: group.replace(/ /g, '_'), s: step, z: 100, stkl: 1, ...params });
  for (const z of zulageid) query.append('zulageid', z);
  // the site expects ISO-8859-15 in the query string (groups like "E 2Ü")
  const encoded = query.toString().replace(/%C3%([89AB][0-9A-F])/g, (_, hex) => '%' + (parseInt(hex, 16) + 0x40).toString(16).toUpperCase());
  const html = await fetchText(`${BASE}/c/t/rechner/${tablePath}?${encoded}`);
  return { html, month: parseBlock(html, 'Monatsbetr'), year: parseBlock(html, 'Jahresbetr') };
}

const KIND = {
  base: /^(Grundgehalt|Anwärter|Entgelt|Tabellenentgelt)/,
  holiday: /^Urlaubsgeld/,
  deduction: /§8 SächsBesG/,
  supplement: /^Landesanteil/,
  childSpecial: /(Sonderzahlung Kinder|Sonderbetrag Kinder|kinderbezogene Sonderzahlung)/,
  familySpecial: /^Sonderzahlung Familie/,
  specialExtra: /^Erhöhungsbetrag Sonderz/,
  special: /(sonderzahlung|sonderzuwendung)/i,
  family: /(Familienzuschlag|verheiratet|Kind|Ortsklasse|Mietenst)/,
  allowance: /(Strukturzulage|Stellenzulage|allgemeine Zulage|allg\. Zulage|Zulage gD|Zulage mD)/,
};

function classify(lines, context) {
  const sum = {};
  for (const { label, value } of lines) {
    const kind = Object.keys(KIND).find((k) => KIND[k].test(label));
    if (!kind) {
      warnings.push(`unknown line "${label}" (${context})`);
      continue;
    }
    sum[kind] = round2((sum[kind] ?? 0) + value);
  }
  return sum;
}

// ---------------------------------------------------------------- collective agreements

/** monthly child allowance of employees for 1 to 8 children */
async function importChildAllowance(table, group, groups) {
  const step = sortSteps(Object.keys(groups[group]))[0];
  const amounts = [];
  for (let children = 1; children <= 8; children++) {
    const { month } = await calculation(table.path, table.id, group, step, { f: `K${children}` });
    const line = month.find((l) => /^Kinderzulage/.test(l.label));
    if (!line) {
      warnings.push(`no child allowance for ${table.id} with ${children} children`);
      return null;
    }
    amounts.push(line.value);
  }
  return amounts;
}

async function importTariffTable(contract, table) {
  const matrix = await fetchText(`${BASE}/c/t/rechner/${table.path}?id=${table.id}&matrix=1`);
  const groups = parseMatrix(matrix);
  if (Object.keys(groups).length === 0) throw new Error(`no matrix for ${table.id}`);

  const specialPaymentPercent = {};
  const specialPaymentPercentByStep = {}; // only groups where the step matters, e.g. E 13Ü
  const percentOfStep = async (group, step) => {
    const { month, year } = await calculation(table.path, table.id, group, step);
    const base = classify(month, `${table.id} ${group}`).base;
    if (!base) {
      warnings.push(`no calculation for ${table.id} ${group} ${step}`);
      return null;
    }
    if (Math.abs(base - groups[group][step]) > 0.01) warnings.push(`${table.id} ${group} ${step}: matrix ${groups[group][step]} != calculator ${base}`);
    return round2(((classify(year, `${table.id} ${group}`).special ?? 0) / base) * 100);
  };

  await mapPool(Object.keys(groups), async (group) => {
    const steps = sortSteps(Object.keys(groups[group]));
    const usual = steps[Math.min(2, steps.length - 1)];
    const percent = await percentOfStep(group, usual);
    if (percent === null) return;
    specialPaymentPercent[group] = percent;
    const differs = [await percentOfStep(group, steps[0]), await percentOfStep(group, steps[steps.length - 1])]
      .some((other) => other !== null && Math.abs(other - percent) > 0.05);
    if (!differs) return;
    specialPaymentPercentByStep[group] = {};
    for (const step of steps) specialPaymentPercentByStep[group][step] = await percentOfStep(group, step);
  });

  // only Hesse pays an allowance per child to employees (TV-H § 23a)
  const childAllowance = table.id.startsWith('tv-h') ? await importChildAllowance(table, Object.keys(groups)[0], groups) : null;

  return {
    validFrom: table.validFrom,
    validTo: table.validTo,
    source: `${BASE}/c/t/rechner/${table.path}?id=${table.id}&matrix=1`,
    groups,
    ...(childAllowance ? { childAllowance } : {}),
    specialPaymentPercent: Object.fromEntries(Object.keys(groups).filter((g) => g in specialPaymentPercent).map((g) => [g, specialPaymentPercent[g]])),
    ...(Object.keys(specialPaymentPercentByStep).length ? { specialPaymentPercentByStep } : {}),
  };
}

// ---------------------------------------------------------------- civil servants

const GROUP_PATTERN = /^(A \d+|B \d+|R \d+|W \d+|AW A \d+Z?)$/;
const MAX_CHILDREN = 4;

function formOptions(html, name) {
  const select = new RegExp(`<select name="${name}"[^>]*>([\\s\\S]*?)</select>`).exec(html);
  return select ? [...select[1].matchAll(/<option value="([^"]*)"[^>]*>([^<]*)/g)].map((m) => ({ value: m[1], label: stripTags(m[2]) })) : [];
}

/** Optional allowances of the calculator form, e.g. police or fire service allowance */
function formAllowances(html) {
  const result = [];
  const pattern = /<input type="checkbox" name="zulageid" value="([^"]+)"( checked)?>[\s\S]*?overlib\('<u>([\s\S]*?)<\/u><p>\s*(-?[\d.,]+)\s*(?:&euro;|€)\s*monatlich/g;
  for (const m of html.matchAll(pattern)) {
    result.push({ id: m[1], standard: Boolean(m[2]), label: stripTags(m[3]), amount: Number(m[4].replace(/\./g, '').replace(',', '.')) });
  }
  return result;
}

/** Returns the queries that describe how the calculator of a state encodes the family status */
function familyScheme(options) {
  const values = options.map((o) => o.value);
  if (values.includes('K1')) {
    // Bavaria: V = married without children, K<n> = n children
    return { type: 'bayern', married: ['V', 'K1', 'K2', 'K3', 'K4'], single: ['0', 'K1', 'K2', 'K3', 'K4'] };
  }
  if (values.includes('n2')) {
    // Saxony, Saxony-Anhalt, Schleswig-Holstein report one total per family status
    return { type: 'totals', married: ['1', '2', '3', '4', '5'], single: ['0', 'n2', 'n3', 'n4', 'n5'] };
  }
  if (values.includes('1') && !values.includes('oed')) {
    // Brandenburg: 1 = no children, 2.. = children, no marital status
    return { type: 'items', items: { married: { f: '5' }, single: { f: '5' } } };
  }
  return { type: 'items', items: { married: { f: '5', fstand: 'v' }, single: { f: '5', fstand: 'nv' } } };
}

const FAMILY_LINE = /(Familienzuschlag|verheiratet|Kind|Ortsklasse|Mietenst)/;
const isFamilyLine = (label) => FAMILY_LINE.test(label) && !/Sonder/.test(label);

/** Monthly totals for 0..4 children from one itemised calculation with four children */
function totalsFromItems(lines, context) {
  let marriage = 0;
  const children = [0, 0, 0, 0];
  for (const { label, value } of lines.filter((l) => isFamilyLine(l.label))) {
    const child = /(\d)\. Kind/.exec(label);
    if (child) children[Number(child[1]) - 1] += value;
    else if (/Ehe/.test(label)) marriage += value;
    else warnings.push(`unknown family line "${label}" (${context})`);
  }
  const totals = [marriage];
  for (let i = 0; i < MAX_CHILDREN; i++) totals.push(round2(totals[i] + children[i]));
  return totals.map(round2);
}

async function importBesoldungTable(employer, table) {
  const calcPath = `beamte/${employer.land}`;
  const matrix = await fetchText(`${BASE}/c/t/rechner/${calcPath}?id=${table.id}&matrix=1`);
  const allGroups = parseMatrix(matrix);
  const groups = Object.fromEntries(Object.entries(allGroups).filter(([g]) => GROUP_PATTERN.test(g)));
  if (Object.keys(groups).length === 0) throw new Error(`no matrix for ${table.id}`);

  const steps = (g) => sortSteps(Object.keys(groups[g]));
  const aGroups = Object.keys(groups).filter((g) => /^A \d+$/.test(g));

  // the form page of the calculator lists the family options and allowances of this table
  const form = await fetchText(`${BASE}/c/t/rechner/${calcPath}?id=${table.id}`);
  const fOptions = formOptions(form, 'f');
  if (fOptions.length === 0) throw new Error(`no calculator form for ${table.id}`);
  const levels = formOptions(form, 'mst').map((o) => o.value);
  const optional = formAllowances(form);
  const standardIds = optional.filter((z) => z.standard).map((z) => z.id);
  const scheme = familyScheme(fOptions);

  const familyByGroup = {}; // group -> level -> {married, single}
  const allowanceByGroup = {};
  const special = { annualPercent: {}, annualFlat: {}, annualExtra: {}, holiday: {} };
  let monthlySpecialPercent = 0;
  const percentCandidates = [];
  let supplementPercent = 0;
  let deductionPercent = 0;
  const withoutMonthlySpecial = []; // e.g. trainees in Saxony
  const withoutSupplement = [];
  let familySpecialPercent = 0;
  let perChildSpecial = 0;

  // Allowances, special payments and supplements per group
  await mapPool(aGroups.concat(Object.keys(groups).filter((g) => !/^A \d+$/.test(g))), async (group) => {
    const list = steps(group);
    const context = `${table.id} ${group}`;
    const first = await calculation(calcPath, table.id, group, list[0], { f: '0', fstand: 'nv', zulageid: standardIds });
    const last = list.length > 1 ? await calculation(calcPath, table.id, group, list[list.length - 1], { f: '0', fstand: 'nv', zulageid: standardIds }) : first;
    const month = classify(first.month, context);
    const year = classify(first.year, context);
    const monthLast = classify(last.month, context);
    const yearLast = classify(last.year, context);
    if (!month.base) {
      warnings.push(`no calculation for ${context}`);
      return;
    }
    if (month.allowance) allowanceByGroup[group] = month.allowance;
    if (month.special) monthlySpecialPercent = round2((month.special / month.base) * 100);
    if (month.supplement) supplementPercent = round2((month.supplement / month.base) * 100);
    if (month.deduction) deductionPercent = round2((-month.deduction / month.base) * 100);
    if (!month.special) withoutMonthlySpecial.push(group);
    if (!month.supplement) withoutSupplement.push(group);
    if (year.specialExtra) special.annualExtra[group] = year.specialExtra;
    if (year.holiday) special.holiday[group] = year.holiday;
    const amount = (year.special ?? 0) - (month.special ?? 0) * 12;
    const amountLast = (yearLast.special ?? 0) - (monthLast.special ?? 0) * 12;
    if (amount > 0.01) {
      if (list.length > 1 && Math.abs(amount - amountLast) < 0.01) special.annualFlat[group] = round2(amount);
      else if (list.length === 1 && Number.isInteger(amount)) special.annualFlat[group] = amount;
      else {
        percentCandidates.push({ group, ofBase: (amount / month.base) * 100, ofBoth: (amount / (month.base + (month.allowance ?? 0))) * 100 });
      }
    }
  });

  // Some states pay the percentage of the base salary plus the general allowance. One group
  // where only that reading gives a round number decides for the whole table.
  const offRound = (p) => Math.abs(p * 10 - Math.round(p * 10));
  const isRound = (p) => offRound(p) <= 0.05;
  const specialIncludesAllowance = percentCandidates.some((c) => offRound(c.ofBase) > 0.05 && isRound(c.ofBoth));
  for (const c of percentCandidates) {
    special.annualPercent[c.group] = round2(specialIncludesAllowance && isRound(c.ofBoth) ? c.ofBoth : c.ofBase);
  }

  // Family allowance for the A groups (other groups reuse the closest one where it matches)
  const stepFamilies = {}; // group -> step -> level -> {married, single}, only where the step matters
  const familyOf = async (group, step, level, recordSpecial = true) => {
    const context = `${table.id} ${group} ${level}`;
    const base = { mst: level };
    let married;
    let single;
    let kidsCalculation;
    if (scheme.type === 'items') {
      const m = await calculation(calcPath, table.id, group, step, { ...base, ...scheme.items.married });
      const s = await calculation(calcPath, table.id, group, step, { ...base, ...scheme.items.single });
      married = totalsFromItems(m.month, context);
      single = totalsFromItems(s.month, context);
      single[0] = 0;
      kidsCalculation = m;
    } else {
      const total = async (f) => {
        if (f === '0') return { total: 0 };
        const c = await calculation(calcPath, table.id, group, step, { ...base, f });
        return { total: round2(c.month.filter((l) => isFamilyLine(l.label)).reduce((a, l) => a + l.value, 0)), c };
      };
      const m = [];
      const s = [];
      for (const f of scheme.married) m.push(await total(f));
      for (const f of scheme.single) s.push(await total(f));
      married = m.map((x) => x.total);
      single = s.map((x) => x.total);
      kidsCalculation = m[MAX_CHILDREN].c;
    }

    // Child related parts of the yearly special payment
    const year = classify(kidsCalculation.year, context);
    const month = classify(kidsCalculation.month, context);
    if (!recordSpecial) return { married, single, perChild: round2((year.childSpecial ?? 0) / MAX_CHILDREN) };
    if (year.childSpecial) perChildSpecial = round2(year.childSpecial / MAX_CHILDREN);
    if (year.familySpecial && month.family) familySpecialPercent = round2((year.familySpecial / month.family) * 100);
    return { married, single };
  };

  /** total for a married civil servant with four children, to see if the step matters */
  const largestFamily = async (group, step, level) => {
    const params = scheme.type === 'items' ? scheme.items.married : { f: scheme.married[MAX_CHILDREN] };
    const { month } = await calculation(calcPath, table.id, group, step, { mst: level, ...params });
    return round2(month.filter((l) => isFamilyLine(l.label)).reduce((a, l) => a + l.value, 0));
  };

  for (const level of levels.length ? levels : ['']) {
    await mapPool(aGroups, async (group) => {
      const list = steps(group);
      const first = await familyOf(group, list[0], level);
      (familyByGroup[group] ??= {})[level] = first;
      if ((await largestFamily(group, list[list.length - 1], level)) !== first.married[MAX_CHILDREN]) {
        for (const step of list) {
          (((stepFamilies[group] ??= {})[step] ??= {}))[level] = step === list[0] ? first : await familyOf(group, step, level);
        }
      }
    });
  }

  // Trainees and the B, R, W orders: own sets where the calculator differs from the reused one
  const groupNumber = (g) => Number(/\d+/.exec(g)[0]);
  const ranked = [...aGroups].sort((a, b) => groupNumber(a) - groupNumber(b));
  const reusedFor = (group) => {
    if (!group.startsWith('AW')) return ranked[ranked.length - 1];
    const career = `A ${groupNumber(group)}`;
    return aGroups.includes(career) ? career : ranked[0];
  };
  const firstLevel = levels[0] ?? '';
  const others = Object.keys(groups).filter((g) => !/^A \d+$/.test(g));
  const perChildByGroup = {}; // groups with another child related special payment
  await mapPool(others, async (group) => {
    const reused = familyByGroup[reusedFor(group)];
    if (!reused) return;
    const list = steps(group);
    const probes = [await largestFamily(group, list[0], firstLevel), await largestFamily(group, list[list.length - 1], firstLevel)];
    if (probes.every((total) => total === reused[firstLevel].married[MAX_CHILDREN])) return;
    for (const level of levels.length ? levels : ['']) {
      const ownFamily = async (step) => {
        const { perChild, ...family } = await familyOf(group, step, level, false);
        if (perChild !== perChildSpecial) perChildByGroup[group] = perChild;
        return family;
      };
      const first = await ownFamily(list[0]);
      (familyByGroup[group] ??= {})[level] = first;
      if (probes[0] === probes[1]) continue;
      for (const step of list) {
        ((stepFamilies[group] ??= {})[step] ??= {})[level] = step === list[0] ? first : await ownFamily(step);
      }
    }
  });

  // Deduplicate identical family allowance sets
  const sets = [];
  const indexOfSet = (byLevel) => {
    const value = levels.length ? byLevel : byLevel[''];
    const key = JSON.stringify(value);
    const index = sets.findIndex((s) => JSON.stringify(s) === key);
    return index < 0 ? sets.push(value) - 1 : index;
  };
  const setByGroup = {};
  const setByStep = {};
  for (const group of Object.keys(groups)) {
    if (!familyByGroup[group]) continue;
    setByGroup[group] = indexOfSet(familyByGroup[group]);
    if (stepFamilies[group]) {
      setByStep[group] = Object.fromEntries(Object.entries(stepFamilies[group]).map(([step, byLevel]) => [step, indexOfSet(byLevel)]));
    }
  }

  const prune = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => (typeof v === 'object' ? Object.keys(v).length : v)));

  return {
    validFrom: table.validFrom,
    validTo: table.validTo,
    ...(table.status ? { status: table.status } : {}),
    source: `${BASE}/c/t/rechner/${calcPath}?id=${table.id}&matrix=1`,
    groups,
    familyAllowance: { ...(levels.length ? { levels } : {}), sets, setByGroup, ...(Object.keys(setByStep).length ? { setByStep } : {}) },
    allowances: {
      standard: allowanceByGroup,
      optional: optional.filter((z) => !z.standard && z.amount > 0).map(({ id, label, amount }) => ({ id, label, amount })),
    },
    specialPayment: prune({ ...special, monthlyExcluded: monthlySpecialPercent ? withoutMonthlySpecial.sort() : [], monthlyPercent: monthlySpecialPercent, familyPercent: familySpecialPercent, perChild: perChildSpecial, perChildByGroup, includesAllowance: specialIncludesAllowance }),
    ...(supplementPercent ? { supplementPercent } : {}),
    ...(supplementPercent && withoutSupplement.length ? { supplementExcluded: withoutSupplement.sort() } : {}),
    ...(deductionPercent ? { deductionPercent } : {}),
  };
}

// ---------------------------------------------------------------- supplementary pension

/** Funds offered by the TVöD calculator with their rates, read from the option tooltips */
async function importPensionFunds() {
  const form = await fetchText(`${BASE}/c/t/rechner/tvoed/vka?id=tvoed-vka-2026`);
  const select = /<select name="zv"[^>]*>([\s\S]*?)<\/select>/.exec(form);
  if (!select) throw new Error('no pension fund list');
  const funds = [];
  for (const [, id, title] of select[1].matchAll(/<option value="([^"]*)" title="([^"]*)"/g)) {
    if (id === 'keine') continue;
    const lines = decodeEntities(title.replace(/&#\d+;/g, '\n')).split('\n').map((l) => l.trim()).filter(Boolean);
    const rate = (label) => {
      const line = lines.find((l) => l.startsWith(`${label}:`));
      return line ? Number(line.replace(/^[^:]*:\s*/, '').replace('%', '').replace(',', '.')) : 0;
    };
    let method = 'employee-only';
    if (lines.includes('Umlageverfahren')) method = 'levy';
    if (lines.includes('Kapitaldeckung')) method = 'funded';
    if (lines.some((l) => l.startsWith('Mischverfahren'))) method = 'mixed';
    funds.push({
      id,
      name: lines[1] ?? id,
      method,
      employer: rate('Arbeitgeber'),
      employee: rate('Arbeitnehmer'),
      surcharge: rate('Zusatzbeitrag Arbeitgeber'),
    });
  }
  return funds;
}

// ---------------------------------------------------------------- main

async function main() {
  await mkdir(CACHE_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });
  const only = process.env.ONLY?.split(',');

  const tariffs = {};
  for (const [id, contract] of Object.entries(TARIFF_CONTRACTS)) {
    if (only && !only.includes(id)) continue;
    const tables = {};
    for (const table of contract.tables) {
      console.log(`Tarif ${table.id}`);
      tables[table.id.slice(-5).replace(/^-/, '')] = await importTariffTable(contract, table);
    }
    const { tables: _, ...meta } = contract;
    tariffs[id] = { ...meta, tables };
  }

  const employers = {};
  for (const [name, employer] of Object.entries(EMPLOYERS)) {
    if (only && !only.includes(name)) continue;
    const tables = {};
    for (const table of employer.tables) {
      console.log(`Besoldung ${table.id}`);
      tables[table.id.split('-').pop()] = await importBesoldungTable(employer, table);
    }
    employers[name] = { weeklyHours: employer.weeklyHours, tables };
  }

  const importedAt = new Date().toISOString().slice(0, 10);
  if (Object.keys(tariffs).length) await writeFile(path.join(OUT_DIR, only ? 'tarifdaten.partial.json' : 'tarifdaten.json'), JSON.stringify(tariffs, null, 1) + '\n');
  if (Object.keys(employers).length) await writeFile(path.join(OUT_DIR, only ? 'besoldungsdaten.partial.json' : 'besoldungsdaten.json'), JSON.stringify(employers, null, 1) + '\n');
  if (!only) {
    const funds = await importPensionFunds();
    await writeFile(path.join(OUT_DIR, 'zusatzversorgung.json'), JSON.stringify(funds, null, 1) + '\n');
  }
  if (!only) await writeFile(path.join(OUT_DIR, 'importInfo.json'), JSON.stringify({ source: BASE, importedAt }, null, 1) + '\n');

  const unique = [...new Set(warnings)];
  console.log(`\nDone, ${downloads} pages downloaded, ${unique.length} warnings`);
  for (const w of unique.slice(0, 60)) console.log('  ! ' + w);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
