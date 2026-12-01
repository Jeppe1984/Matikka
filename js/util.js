// Yleiset apufunktiot: arvonta, muotoilu, murtoluvut, lukusanat.

export const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const chance = (p) => Math.random() < p;

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

// Suomalainen tuhaterotin (ohut väli ei rikkoudu rivinvaihdossa).
export function fmt(n) {
  const s = String(Math.abs(n));
  const out = s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s;
  return (n < 0 ? '−' : '') + out;
}

export const BLANK = '<span class="blank">?</span>';
// Korvaa □ tyhjällä laatikolla.
export const blanks = (s) => s.replace(/□/g, BLANK);

export const frac = (a, b) =>
  `<span class="frac"><span>${a}</span><span>${b}</span></span>`;

// ---- Kysymysrakentajat ----

// Numerovastaus.
export function numQ(text, answer, opts = {}) {
  return { kind: 'num', text: blanks(text), answer, answerText: fmt(answer), ...opts };
}

// Monivalinta. distractors: väärät vaihtoehdot (duplikaatit ja oikea poistetaan).
export function choiceQ(text, correct, distractors, opts = {}) {
  const c = String(correct);
  const uniq = [];
  for (const d of distractors.map(String)) {
    if (d !== c && !uniq.includes(d)) uniq.push(d);
  }
  const max = opts.max ?? 4;
  let choices = [c, ...shuffle(uniq).slice(0, max - 1)];
  choices = opts.keepOrder ? orderLike(choices, [c, ...distractors.map(String)]) : shuffle(choices);
  return { kind: 'choice', text: blanks(text), choices, answer: c, answerText: c, ...opts };
}

function orderLike(choices, order) {
  return order.filter((x, i) => choices.includes(x) && order.indexOf(x) === i);
}

// Murtolukuvastaus. simplest = vaaditaan supistettu muoto, exact = vaaditaan täsmälleen sama.
export function fracQ(text, num, den, opts = {}) {
  const { simplest = false, exact = false } = opts;
  return {
    kind: 'fields',
    layout: 'frac',
    text: blanks(text),
    fields: [{ answer: num }, { answer: den }],
    answerText: frac(num, den),
    check: ([a, b]) => {
      if (!b) return false;
      if (exact) return a === num && b === den;
      if (a * den !== num * b) return false;
      if (simplest) return gcd(a, b) === 1;
      return true;
    },
    ...opts,
  };
}

// Jakolasku jakojäännöksellä.
export function divremQ(text, q, r, opts = {}) {
  return {
    kind: 'fields',
    layout: 'divrem',
    text: blanks(text),
    fields: [{ answer: q }, { answer: r, label: 'jj' }],
    answerText: `${fmt(q)} jj ${r}`,
    ...opts,
  };
}

// ---- Suomen lukusanat ----
const UNITS = ['nolla', 'yksi', 'kaksi', 'kolme', 'neljä', 'viisi', 'kuusi', 'seitsemän', 'kahdeksan', 'yhdeksän'];

function under1000(n) {
  const h = Math.floor(n / 100);
  const r = n % 100;
  let s = h === 0 ? '' : h === 1 ? 'sata' : UNITS[h] + 'sataa';
  if (r === 0) return s;
  if (r < 10) return s + UNITS[r];
  if (r === 10) return s + 'kymmenen';
  if (r < 20) return s + UNITS[r - 10] + 'toista';
  const t = Math.floor(r / 10);
  const o = r % 10;
  return s + UNITS[t] + 'kymmentä' + (o ? UNITS[o] : '');
}

export function words(n) {
  if (n === 0) return 'nolla';
  const m = Math.floor(n / 1e6);
  const t = Math.floor(n / 1000) % 1000;
  const rest = n % 1000;
  const parts = [];
  if (m === 1) parts.push('miljoona');
  else if (m > 1) parts.push(under1000(m) + ' miljoonaa');
  if (t === 1) parts.push('tuhat');
  else if (t > 1) parts.push(under1000(t) + 'tuhatta');
  if (rest) parts.push(under1000(rest));
  return parts.join(' ');
}

// ---- Nimet sanallisiin tehtäviin (nominatiivi, adessiivi, allatiivi) ----
export const KIDS = [
  ['Aino', 'Ainolla', 'Ainolle'],
  ['Eetu', 'Eetulla', 'Eetulle'],
  ['Lumi', 'Lumilla', 'Lumille'],
  ['Onni', 'Onnilla', 'Onnille'],
  ['Siiri', 'Siirillä', 'Siirille'],
  ['Väinö', 'Väinöllä', 'Väinölle'],
  ['Ella', 'Ellalla', 'Ellalle'],
  ['Leo', 'Leolla', 'Leolle'],
  ['Iida', 'Iidalla', 'Iidalle'],
  ['Niilo', 'Niilolla', 'Niilolle'],
];

export function twoKids() {
  const a = pick(KIDS);
  let b = pick(KIDS);
  while (b === a) b = pick(KIDS);
  return [a, b];
}

// ---- Päivämäärät (paikallinen aika, muoto VVVV-KK-PP) ----
export function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseKey(k) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(k, n) {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

export function daysBetween(a, b) {
  return Math.round((parseKey(b) - parseKey(a)) / 86400000);
}

const WEEKDAYS = ['su', 'ma', 'ti', 'ke', 'to', 'pe', 'la'];
export function niceDate(k, withDay = true) {
  const d = parseKey(k);
  const s = `${d.getDate()}.${d.getMonth() + 1}.`;
  return withDay ? `${WEEKDAYS[d.getDay()]} ${s}` : s;
}
