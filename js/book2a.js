// 2. luokka, kirja A. Kappaleiden numerot vastaavat kirjan sisällysluetteloa.
// Tehtävät ovat itse tehtyjä ja arvotaan joka kerta uudelleen.
// gen(level): level 1 = helppo, 2 = perus, 3 = haastava.
import { ri, pick, chance, shuffle, numQ, choiceQ, twoKids, KIDS } from './util.js';
import * as S from './svg.js';

const OBJ = ['tarraa', 'kiveä', 'nappia', 'helmeä', 'korttia', 'karkkia', 'simpukkaa', 'kirjaa', 'kynää'];

// Kaksinumeroiset laskut ehdoilla
function addNoCarry(kind) {
  // kind: 'ones' | 'tens' | 'both'
  for (;;) {
    const a = ri(11, 88);
    let b;
    if (kind === 'ones') b = ri(1, 8);
    else if (kind === 'tens') b = ri(1, 8) * 10;
    else b = ri(11, 88);
    const sum = a + b;
    if (sum > 99) continue;
    if ((a % 10) + (b % 10) > 9) continue;
    return [a, b];
  }
}

function subNoBorrow(kind) {
  for (;;) {
    const a = ri(12, 99);
    let b;
    if (kind === 'ones') b = ri(1, 9);
    else if (kind === 'tens') b = ri(1, 9) * 10;
    else b = ri(11, 89);
    if (b >= a) continue;
    if (a % 10 < b % 10) continue;
    return [a, b];
  }
}

function addCarry(onesOnly, level) {
  for (;;) {
    const a = ri(level === 1 ? 11 : 15, 89);
    const b = onesOnly ? ri(2, 9) : ri(11, level === 3 ? 79 : 49);
    if (a + b > 100) continue;
    if ((a % 10) + (b % 10) < 10) continue;
    return [a, b];
  }
}

function subBorrow(onesOnly, level) {
  for (;;) {
    const a = ri(level === 1 ? 11 : 21, 99);
    const b = onesOnly ? ri(2, 9) : ri(11, level === 3 ? 89 : 49);
    if (b >= a) continue;
    if (a % 10 >= b % 10) continue;
    return [a, b];
  }
}

function plusMinus(a, b, op) {
  return op === '+' ? numQ(`${a} + ${b} = □`, a + b) : numQ(`${a} − ${b} = □`, a - b);
}

// Sanallinen yhteen- tai vähennyslasku
function story(a, b, op) {
  const obj = pick(OBJ);
  const [k1, k2] = twoKids();
  if (op === '+') {
    if (chance(0.5)) {
      return numQ(`${k1[1]} on ${a} ${obj}. Hän saa ${b} ${obj} lisää. Montako ${obj} ${k1[1]} on nyt?`, a + b, { story: true });
    }
    return numQ(`${k1[1]} on ${a} ${obj} ja ${k2[1]} on ${b} ${obj}. Montako ${obj} heillä on yhteensä?`, a + b, { story: true });
  }
  if (chance(0.5)) {
    return numQ(`${k1[1]} on ${a} ${obj}. Hän antaa ${b} ${obj} ${k2[2]}. Montako ${obj} ${k1[1]} jää?`, a - b, { story: true });
  }
  return numQ(`${k1[1]} on ${a} ${obj} ja ${k2[1]} on ${b} ${obj}. Montako ${obj} enemmän ${k1[1]} on?`, a - b, { story: true });
}

const GEN = {
  // ---------- LUKUALUE 0–100 ----------
  1: (lv) => {
    const max = lv === 1 ? 10 : 20;
    const t = ri(0, 3);
    if (t === 0 || t === 1) {
      const nums = shuffle([...Array(max + 1).keys()]).slice(0, 4);
      const big = t === 0;
      const ans = big ? Math.max(...nums) : Math.min(...nums);
      return choiceQ(`Mikä luvuista on ${big ? 'suurin' : 'pienin'}?`, ans, nums, { keepOrder: true });
    }
    if (t === 2) {
      const n = ri(1, max - 1);
      return chance(0.5)
        ? numQ(`Mikä luku tulee heti luvun ${n} jälkeen?`, n + 1)
        : numQ(`Mikä luku tulee juuri ennen lukua ${n}?`, n - 1);
    }
    const n = ri(1, max - 1);
    return numQ(`Mikä luku on lukujen ${n - 1} ja ${n + 1} välissä?`, n);
  },

  2: (lv) => {
    const n = lv === 1 ? ri(3, 6) : lv === 2 ? ri(5, 10) : 10;
    const a = ri(0, n);
    const t = ri(0, 2);
    if (t === 0) return numQ(`${n} = ${a} + □`, n - a, { hint: `Mikä luku ja ${a} ovat yhdessä ${n}?` });
    if (t === 1) return numQ(`□ + ${a} = ${n}`, n - a);
    return numQ(`Luvun ${n} kaveripari: ${a} ja □`, n - a);
  },

  3: (lv) => {
    const max = lv === 1 ? 10 : 20;
    const a = ri(lv === 3 ? 5 : 0, max - 1);
    const b = ri(lv === 3 ? 4 : 1, max - a);
    if (lv === 3 && chance(0.4)) return numQ(`${a} + □ = ${a + b}`, b);
    return numQ(`${a} + ${b} = □`, a + b);
  },

  4: (lv) => {
    const max = lv === 1 ? 10 : 20;
    const a = ri(lv === 1 ? 2 : 8, max);
    const b = ri(1, lv === 1 ? a : Math.min(a, 9));
    if (lv === 3 && chance(0.4)) return numQ(`${a} − □ = ${a - b}`, b);
    return numQ(`${a} − ${b} = □`, a - b);
  },

  5: (lv) => {
    const max = lv === 1 ? 10 : 20;
    if (chance(0.5)) {
      const a = ri(2, max - 2);
      const b = ri(2, max - a);
      return story(a, b, '+');
    }
    const a = ri(4, max);
    const b = ri(2, a - 1);
    return story(a, b, '−');
  },

  6: (lv) => {
    const n = ri(11, 99);
    const t = Math.floor(n / 10);
    const o = n % 10;
    const k = ri(0, lv === 1 ? 1 : 3);
    if (k === 0) return numQ(`Montako kymppiä on luvussa ${n}?`, t);
    if (k === 1) return numQ(`Montako ykköstä on luvussa ${n}?`, o);
    if (k === 2) return numQ(`${t} kymppiä ja ${o} ykköstä on yhteensä □`, n);
    return numQ(`${n} = ${t * 10} + □`, o);
  },

  7: (lv) => {
    const t = ri(0, lv === 1 ? 1 : 3);
    if (t === 0) return numQ('10 kymppiä = □', 100);
    if (t === 1) {
      const a = ri(1, 9) * 10;
      return numQ(`${a} + □ = 100`, 100 - a);
    }
    if (t === 2) {
      const a = ri(91, 99);
      return numQ(`${a} + □ = 100`, 100 - a);
    }
    return numQ('Montako kymppiä on luvussa 100?', 10);
  },

  8: (lv) => {
    if (chance(0.5)) {
      const a = ri(10, 99);
      let b = chance(0.15) ? a : ri(10, 99);
      if (lv === 3 && chance(0.5)) b = (a % 10) * 10 + Math.floor(a / 10) || a; // vaihdetut numerot
      const sign = a < b ? '<' : a > b ? '>' : '=';
      return choiceQ(`Valitse oikea merkki: ${a} □ ${b}`, sign, ['<', '>', '='], { keepOrder: true, compact: true });
    }
    const step = pick(lv === 1 ? [1, 2, 10] : lv === 2 ? [2, 5, 10, -1, -2] : [3, 5, -5, -10, 4]);
    const len = 5;
    let start = step > 0 ? ri(0, 100 - step * (len - 1)) : ri(-step * (len - 1), 100);
    const seq = Array.from({ length: len }, (_, i) => start + i * step);
    const hide = ri(lv === 1 ? 3 : 1, len - 1);
    const shown = seq.map((v, i) => (i === hide ? '□' : v)).join(', ');
    return numQ(`Mikä luku puuttuu lukujonosta?<br><b class="seq">${shown}</b>`, seq[hide]);
  },

  9: (lv) => {
    let n;
    do n = ri(lv === 1 ? 11 : 1, lv === 1 ? 59 : 99); while (n % 10 === 0);
    const lo = Math.floor(n / 10) * 10;
    const askLow = chance(0.5);
    return numQ(
      askLow ? `Mikä kymppiluku tulee ennen lukua ${n}?` : `Mikä kymppiluku tulee luvun ${n} jälkeen?`,
      askLow ? lo : lo + 10,
      { visual: S.numberLine(lo, lo + 10, n, !askLow, askLow) },
    );
  },

  10: (lv) => {
    let c;
    do c = ri(12, 89); while (c % 10 === 0 || c % 10 === 1);
    const dirs = lv === 1 ? [1, -1] : lv === 2 ? [1, -1, 10, -10] : [11, 9, -9, -11, 10, -10];
    const d = pick(dirs);
    const name = { 1: 'oikealla', '-1': 'vasemmalla', 10: 'alapuolella', '-10': 'yläpuolella' }[d];
    const text = name ? `Satataulussa: mikä luku on luvun ${c} ${name}?` : `Satataulussa: mikä luku on kysymysmerkin kohdalla?`;
    return numQ(text, c + d, { visual: S.hundredWindow(c, [c], c + d) });
  },

  11: (lv) => {
    const sets = [
      { title: 'Lempieläimet', items: [['🐱', 'kissan'], ['🐶', 'koiran'], ['🐴', 'hevosen'], ['🐰', 'kanin']] },
      { title: 'Lempihedelmät', items: [['🍎', 'omenan'], ['🍌', 'banaanin'], ['🍓', 'mansikan'], ['🍇', 'viinirypäleen']] },
      { title: 'Lempiurheilu', items: [['⚽', 'jalkapallon'], ['⛸️', 'luistelun'], ['🏊', 'uinnin'], ['🚴', 'pyöräilyn']] },
    ];
    const set = pick(sets);
    const k = lv === 1 ? 3 : 4;
    let vals;
    do vals = Array.from({ length: k }, () => ri(1, lv === 1 ? 6 : 10)); while (new Set(vals).size < k);
    const items = set.items.slice(0, k).map((it, i) => ({ emoji: it[0], name: it[1], value: vals[i] }));
    const visual = S.barChart(items, set.title);
    const t = ri(0, lv === 1 ? 1 : 3);
    const i = ri(0, k - 1);
    if (t === 0) return numQ(`Montako oppilasta valitsi ${items[i].name}? ${items[i].emoji}`, items[i].value, { visual });
    if (t === 1) {
      const max = items.reduce((a, b) => (b.value > a.value ? b : a));
      return choiceQ('Mikä sai eniten ääniä?', max.emoji, items.map((x) => x.emoji), { visual, keepOrder: true, emojiChoices: true });
    }
    if (t === 2) {
      let j;
      do j = ri(0, k - 1); while (j === i);
      const [a, b] = items[i].value > items[j].value ? [items[i], items[j]] : [items[j], items[i]];
      return numQ(`Montako ääntä enemmän ${a.emoji} sai kuin ${b.emoji}?`, a.value - b.value, { visual });
    }
    return numQ('Montako oppilasta äänesti yhteensä?', vals.reduce((a, b) => a + b), { visual });
  },

  // ---------- GEOMETRIA ----------
  12: (lv) => {
    const shapes = [
      { name: 'kolmio', n: 3, pts: S.regular(3) },
      { name: 'neliö', n: 4, pts: [[40, 40], [160, 40], [160, 160], [40, 160]] },
      { name: 'suorakulmio', n: 4, pts: [[20, 60], [190, 60], [190, 150], [20, 150]] },
      { name: 'viisikulmio', n: 5, pts: S.regular(5) },
      { name: 'kuusikulmio', n: 6, pts: S.regular(6, 70, 0) },
    ];
    const sh = pick(shapes);
    const visual = S.polygon(sh.pts);
    const t = ri(0, lv === 1 ? 0 : 2);
    if (t === 0) {
      if (chance(0.15)) return choiceQ('Mikä kuvio tämä on?', 'ympyrä', ['kolmio', 'neliö', 'suorakulmio'], { visual: S.circleShape() });
      return choiceQ('Mikä kuvio tämä on?', sh.name, shapes.map((s) => s.name), { visual });
    }
    if (t === 1) return numQ('Montako kärkipistettä kuviossa on?', sh.n, { visual });
    return numQ('Montako sivua kuviossa on?', sh.n, { visual });
  },

  13: (lv) => {
    const solids = ['kuutio', 'pallo', 'lieriö', 'kartio', 'pyramidi', 'särmiö'];
    const flats = ['ympyrä', 'neliö', 'kolmio', 'suorakulmio', 'viisikulmio'];
    const things = [
      ['jalkapallo ⚽', 'pallo'], ['appelsiini 🍊', 'pallo'], ['noppa 🎲', 'kuutio'],
      ['säilyketölkki 🥫', 'lieriö'], ['jäätelötötterö 🍦', 'kartio'], ['tiiliskivi 🧱', 'särmiö'],
      ['puunrunko 🪵', 'lieriö'], ['joulupukin hattu 🎅', 'kartio'],
    ];
    const t = ri(0, lv === 1 ? 1 : 2);
    if (t === 0) return choiceQ('Mikä näistä on <b>kappale</b>?', pick(solids), shuffle(flats));
    if (t === 1) return choiceQ('Mikä näistä on <b>tasokuvio</b>?', pick(flats), shuffle(solids));
    const th = pick(things);
    return choiceQ(`Minkä kappaleen muotoinen on ${th[0]}?`, th[1], ['pallo', 'kuutio', 'lieriö', 'kartio', 'särmiö']);
  },

  14: (lv) => {
    const n = lv === 1 ? 2 : lv === 2 ? 3 : 4;
    const hs = Array.from({ length: n }, () => ri(1, lv === 1 ? 3 : 5));
    const visual = S.cubeTowers(hs);
    if (lv > 1 && chance(0.35)) {
      const mx = Math.max(...hs);
      const mn = Math.min(...hs);
      if (mx !== mn) return numQ('Montako palikkaa korkeimmassa tornissa on enemmän kuin matalimmassa?', mx - mn, { visual });
    }
    return numQ('Montako palikkaa kuvassa on yhteensä?', hs.reduce((a, b) => a + b), { visual });
  },

  15: (lv) => {
    const icons = ['🐞', '⭐', '🍄', '🐸', '🏠', '🌳', '💎'];
    const em = pick(icons);
    const c = ri(0, 4);
    const r = ri(0, 4);
    const name = (cc, rr) => S.COLS[cc] + (rr + 1);
    const distract = [name(r, c), name(4 - c, r), name(c, 4 - r), name((c + 1) % 5, r), name(c, (r + 1) % 5)];
    if (lv === 1 || chance(0.4)) {
      return choiceQ(`Missä ruudussa on ${em}?`, name(c, r), distract, { visual: S.mapGrid([{ c, r, emoji: em }]) });
    }
    const moves = [];
    let cc = c;
    let rr = r;
    const steps = lv === 2 ? 1 : 2;
    for (let i = 0; i < steps; i++) {
      const opts = [];
      for (const [dc, dr, word] of [[1, 0, 'oikealle'], [-1, 0, 'vasemmalle'], [0, 1, 'ylös'], [0, -1, 'alas']]) {
        const room = dc > 0 ? 4 - cc : dc < 0 ? cc : dr > 0 ? 4 - rr : rr;
        if (room < 1) continue;
        const k = ri(1, Math.min(3, room));
        opts.push([dc * k, dr * k, `${k} ${word}`]);
      }
      const m = pick(opts);
      cc += m[0];
      rr += m[1];
      moves.push(m[2]);
    }
    return choiceQ(
      `${em} liikkuu ${moves.join(' ja sitten ')}. Mihin ruutuun se päätyy?`,
      name(cc, rr),
      [name(c, r), name(cc, (rr + 1) % 5), name((cc + 1) % 5, rr), name(rr, cc), name((cc + 4) % 5, rr)],
      { visual: S.mapGrid([{ c, r, emoji: em }]) },
    );
  },

  // ---------- LASKUT 0–100 ----------
  16: () => (chance(0.5) ? plusMinus(...addNoCarry('ones'), '+') : plusMinus(...subNoBorrow('ones'), '−')),
  17: () => (chance(0.5) ? plusMinus(...addNoCarry('tens'), '+') : plusMinus(...subNoBorrow('tens'), '−')),
  18: () => (chance(0.5) ? plusMinus(...addNoCarry('both'), '+') : plusMinus(...subNoBorrow('both'), '−')),
  19: () => (chance(0.5) ? story(...addNoCarry(pick(['ones', 'tens', 'both'])), '+') : story(...subNoBorrow(pick(['ones', 'tens', 'both'])), '−')),

  20: (lv) => {
    if (chance(0.5)) {
      let a;
      do a = ri(11, 98); while (a % 10 === 0);
      const next = Math.ceil(a / 10) * 10;
      return numQ(`${a} + □ = ${next}`, next - a);
    }
    const t = ri(1, 9) * 10;
    const o = ri(1, 9);
    return lv === 3 && chance(0.5) ? numQ(`${t} + □ = ${t + o}`, o) : numQ(`${t} + ${o} = □`, t + o);
  },

  21: (lv) => plusMinus(...addCarry(true, lv), '+'),

  22: (lv) => {
    if (chance(0.5)) {
      const t = ri(2, 10) * 10;
      const o = ri(1, 9);
      return numQ(`${t} − ${o} = □`, t - o);
    }
    const t = ri(1, 9) * 10;
    const o = ri(1, 9);
    return lv === 3 && chance(0.5) ? numQ(`${t + o} − □ = ${t}`, o) : numQ(`${t + o} − ${o} = □`, t);
  },

  23: (lv) => plusMinus(...subBorrow(true, lv), '−'),
  24: (lv) => (chance(0.5) ? story(...addCarry(lv < 3, lv), '+') : story(...subBorrow(lv < 3, lv), '−')),
  25: (lv) => plusMinus(...addCarry(false, lv), '+'),
  26: (lv) => plusMinus(...subBorrow(false, lv), '−'),

  27: (lv) => {
    const t = ri(0, lv === 1 ? 1 : 3);
    if (t === 0) return numQ('1 € = □ snt', 100);
    if (t === 1) {
      const a = ri(1, 9) * 10;
      return numQ(`${a} snt + □ snt = 1 €`, 100 - a);
    }
    const items = [['omena', '🍎', 'omenan'], ['banaani', '🍌', 'banaanin'], ['tikkari', '🍭', 'tikkarin'], ['pulla', '🥐', 'pullan'], ['pallo', '⚽', 'pallon'], ['kynä', '✏️', 'kynän']];
    const [i1, i2] = shuffle(items);
    if (t === 2) {
      const a = ri(10, 60);
      const b = ri(10, 100 - a);
      return numQ(`${i1[1]} ${i1[0]} maksaa ${a} snt ja ${i2[1]} ${i2[0]} ${b} snt. Paljonko ne maksavat yhteensä (snt)?`, a + b, { story: true });
    }
    const a = ri(5, 95);
    return numQ(`Sinulla on 1 €. Ostat ${i1[2]} ${i1[1]}, joka maksaa ${a} snt. Paljonko rahaa jää (snt)?`, 100 - a, { story: true });
  },

  // ---------- MITTAAMINEN ----------
  28: (lv) => {
    const things = [
      ['kynä ✏️', 15, 'cm'], ['ovi 🚪', 2, 'm'], ['kirja 📕', 25, 'cm'], ['auto 🚗', 4, 'm'],
      ['kirahvi 🦒', 5, 'm'], ['lusikka 🥄', 18, 'cm'], ['muurahainen 🐜', 1, 'cm'], ['bussi 🚌', 12, 'm'],
      ['kumi', 4, 'cm'], ['sänky 🛏️', 2, 'm'],
    ];
    const t = ri(0, lv === 1 ? 0 : 2);
    if (t === 0) {
      const th = pick(things);
      const other = th[2] === 'cm' ? 'm' : 'cm';
      return choiceQ(`Kuinka pitkä on ${th[0]}?`, `${th[1]} ${th[2]}`, [`${th[1]} ${other}`], { keepOrder: false });
    }
    if (t === 1) {
      const m = ri(1, 5);
      return numQ(`${m} m = □ cm`, m * 100);
    }
    const m = ri(1, 3);
    const cm = ri(1, 9) * 10;
    return numQ(`${m} m ${cm} cm = □ cm`, m * 100 + cm);
  },

  29: (lv) => {
    const start = lv === 3 ? ri(1, 5) : 0;
    const len = ri(lv === 1 ? 2 : 3, lv === 1 ? 10 : 15 - start);
    return numQ('Kuinka pitkä jana on? (cm)', len, { visual: S.ruler(start, start + len) });
  },

  30: (lv) => {
    const things = [
      ['omena 🍎', '150 g', '150 kg'], ['kissa 🐈', '4 kg', '4 g'], ['karkki 🍬', '5 g', '5 kg'],
      ['koululaukku 🎒', '3 kg', '3 g'], ['jauhopussi', '2 kg', '2 g'], ['kynä ✏️', '10 g', '10 kg'],
      ['vesimeloni 🍉', '5 kg', '5 g'], ['lautanen 🍽️', '300 g', '300 kg'],
    ];
    if (lv > 1 && chance(0.35)) return numQ('1 kg = □ g', 1000);
    const th = pick(things);
    return choiceQ(`Paljonko painaa ${th[0]}?`, th[1], [th[2]]);
  },

  31: (lv) => {
    const things = [
      ['maitopurkki 🥛', '1 l', '1 dl'], ['kahvikuppi ☕', '2 dl', '2 l'], ['ämpäri 🪣', '10 l', '10 dl'],
      ['juomalasi', '2 dl', '2 l'], ['kylpyamme 🛁', '200 l', '200 dl'], ['jugurttipurkki', '2 dl', '2 l'],
    ];
    const t = ri(0, lv === 1 ? 0 : 2);
    if (t === 0) {
      const th = pick(things);
      return choiceQ(`Paljonko mahtuu: ${th[0]}?`, th[1], [th[2]]);
    }
    if (t === 1) return numQ('1 l = □ dl', 10);
    const l = ri(2, 5);
    return numQ(`${l} l = □ dl`, l * 10);
  },

  // ---------- LISÄTEHTÄVÄT ----------
  32: (lv) => {
    const t = ri(0, lv === 1 ? 1 : 3);
    if (t === 0) {
      const x = ri(1, 15);
      const a = ri(2, 9);
      return numQ(`Ajattelen lukua. Kun lisään siihen ${a}, saan ${x + a}. Mitä lukua ajattelen?`, x, { story: true });
    }
    if (t === 1) {
      const x = ri(5, 20);
      const a = ri(2, x - 1);
      return numQ(`Ajattelen lukua. Kun vähennän siitä ${a}, saan ${x - a}. Mitä lukua ajattelen?`, x, { story: true });
    }
    if (t === 2) {
      const n = ri(3, 8);
      return numQ(`Pöydässä on ${n} lasta. Jokaisella on 2 kättä. Montako kättä pöydän ääressä on?`, n * 2, { story: true });
    }
    const big = ri(6, 15);
    const d = ri(1, 4);
    const small = big - d * 2 > 0 ? big - d * 2 : big - 2;
    return numQ(`Kahden luvun summa on ${big + small} ja suurempi luku on ${big}. Mikä on pienempi luku?`, small, { story: true });
  },
};

export const BOOK_2A = {
  id: '2A',
  name: 'Matikka 2A',
  grade: 2,
  sections: [
    {
      name: 'Lukualue 0–100', color: '#1f9d7a',
      chapters: [
        [1, 'Luvut 0–20'], [2, 'Lukujen 3–10 kaveriparit'], [3, 'Yhteenlasku 0–20'], [4, 'Vähennyslasku 0–20'],
        [5, 'Sanalliset tehtävät 0–20'], [6, 'Kympit ja ykköset'], [7, 'Luku 100'], [8, 'Lukujonot ja vertailu'],
        [9, 'Kymppiluvut lukusuoralla'], [10, 'Satataulu'], [11, 'Taulukot ja diagrammit'],
      ],
    },
    {
      name: 'Geometria', color: '#d6457a',
      chapters: [[12, 'Tasokuviot'], [13, 'Kappaleet'], [14, 'Palikkarakennelmat'], [15, 'Karttaruudukko']],
    },
    {
      name: 'Laskut 0–100', color: '#6656c9',
      chapters: [
        [16, 'Ykköset lisääntyvät ja vähenevät'], [17, 'Kympit lisääntyvät ja vähenevät'],
        [18, 'Ykköset ja kympit, ei kymmenylitystä'], [19, 'Sanalliset, ei kymmenylitystä'],
        [20, 'Täydentäminen kymppilukuun'], [21, 'Kymmenylitys yhteenlaskussa'],
        [22, 'Vähentäminen kymppiluvusta'], [23, 'Kymmenylitys vähennyslaskussa'],
        [24, 'Sanalliset, kymmenylitys'], [25, 'Ykköset ja kympit lisääntyvät, ylitys'],
        [26, 'Ykköset ja kympit vähenevät, ylitys'], [27, 'Eurot ja sentit'],
      ],
    },
    {
      name: 'Mittaaminen', color: '#ef8a1f',
      chapters: [[28, 'Metri ja senttimetri'], [29, 'Mittaaminen viivaimella'], [30, 'Gramma ja kilogramma'], [31, 'Litra ja desilitra']],
    },
    {
      name: 'Lisätehtävät', color: '#1f9d7a',
      chapters: [[32, 'Pulmatehtävät']],
    },
  ],
  gen: GEN,
};
