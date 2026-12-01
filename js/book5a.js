// 5. luokka, kirja A. Kappaleiden numerot vastaavat kirjan sisällysluetteloa.
// Tehtävät ovat itse tehtyjä ja arvotaan joka kerta uudelleen.
import { ri, pick, chance, shuffle, gcd, fmt, numQ, choiceQ, fracQ, divremQ, frac, words, twoKids } from './util.js';
import * as S from './svg.js';

const digits = (lv, base) => [base - 1, base, base + 1][lv - 1];
const rnd = (nDigits) => ri(10 ** (nDigits - 1), 10 ** nDigits - 1);

function addSub(lv, vertical = false) {
  const d = digits(lv, vertical ? 4 : 3);
  if (chance(0.5)) {
    const a = rnd(d);
    const b = rnd(chance(0.5) ? d : d - 1);
    return numQ(vertical ? 'Laske allekkain.' : `${fmt(a)} + ${fmt(b)} = □`, a + b, vertical ? { visual: S.vertical('+', a, b) } : {});
  }
  let a = rnd(d);
  let b = rnd(chance(0.5) ? d : d - 1);
  if (b > a) [a, b] = [b, a];
  if (a === b) a += ri(1, 9);
  return numQ(vertical ? 'Laske allekkain.' : `${fmt(a)} − ${fmt(b)} = □`, a - b, vertical ? { visual: S.vertical('−', a, b) } : {});
}

// Murtolukuapurit
function properFrac(maxDen) {
  const d = ri(2, maxDen);
  const n = ri(1, d - 1);
  return [n, d];
}

const GEN = {
  // ---------- YHTEEN- JA VÄHENNYSLASKU ----------
  1: (lv) => addSub(lv),

  2: (lv) => {
    const d = digits(lv, 5);
    let n;
    do n = rnd(d); while (new Set(String(n)).size < String(n).length - 1);
    const s = String(n);
    const t = ri(0, 1);
    if (t === 0) {
      const i = ri(0, s.length - 1);
      const dig = Number(s[i]);
      if (dig === 0) return numQ(`${fmt(n)}: mikä numero on ${['ykkösten', 'kymppien', 'satojen', 'tuhansien', 'kymmenentuhansien', 'satojentuhansien'][s.length - 1 - i]} paikalla?`, 0);
      const val = dig * 10 ** (s.length - 1 - i);
      return numQ(`Mikä on numeron <b>${dig}</b> arvo luvussa ${fmt(n)}?`, val, {
        hint: 'Katso, monesko numero se on oikealta: ykköset, kympit, sadat, tuhannet…',
        check: ([v]) => v === val,
      });
    }
    const parts = s.split('').map((c, i) => Number(c) * 10 ** (s.length - 1 - i)).filter((x) => x > 0);
    return numQ(`${shuffle(parts).map(fmt).join(' + ')} = □`, n);
  },

  3: (lv) => {
    const t = ri(0, 2);
    const max = [9999, 999999, 9999999][lv - 1];
    if (t === 0) {
      let n;
      do n = ri(1000, max); while (n % 10 === 0 && chance(0.5));
      return numQ(`Kirjoita numeroin:<br><i>${words(n)}</i>`, n);
    }
    if (t === 1) {
      const n = ri(1000, max);
      const step = pick([1000, 10000, 100, 100000].filter((x) => x <= max / 10));
      const up = n < step * 2 || chance(0.5);
      return numQ(`Mikä luku on ${fmt(step)} ${up ? 'suurempi' : 'pienempi'} kuin ${fmt(n)}?`, up ? n + step : n - step);
    }
    const base = ri(1000, max);
    const nums = shuffle([base, base + ri(1, 9) * 10 ** ri(0, 2), Number(String(base).split('').reverse().join('')), base - ri(1, 900)]);
    const big = chance(0.5);
    const ans = big ? Math.max(...nums) : Math.min(...nums);
    return choiceQ(`Mikä luvuista on ${big ? 'suurin' : 'pienin'}?`, fmt(ans), nums.map(fmt), { keepOrder: true });
  },

  4: (lv) => {
    const t = ri(0, 2);
    if (t === 0) {
      const near = pick(lv === 1 ? [9, 19, 99] : [99, 199, 299, 98, 999]);
      const a = ri(lv === 1 ? 20 : 120, lv === 3 ? 4000 : 900);
      return numQ(`${fmt(a)} + ${near} = □`, a + near, { hint: `Lisää ensin ${near + (near % 10 === 9 ? 1 : 2)} ja korjaa lopuksi.` });
    }
    if (t === 1) {
      const pairs = [[25, 75], [36, 64], [48, 52], [150, 50], [125, 75], [250, 750], [19, 81]];
      const [a, b] = pick(pairs);
      const c = ri(11, lv === 3 ? 999 : 99);
      return numQ(`${a} + ${c} + ${b} = □`, a + b + c, { hint: `Etsi kaverit, jotka tekevät tasaluvun: ${a} + ${b}.` });
    }
    const a = ri(10, 99) * (lv === 3 ? 100 : 10);
    const b = ri(10, 99) * (lv === 3 ? 100 : 10);
    return numQ(`${fmt(a)} + ${fmt(b)} = □`, a + b);
  },

  5: (lv) => {
    const t = ri(0, 2);
    if (t === 0) {
      const near = pick(lv === 1 ? [9, 19, 99] : [98, 99, 199, 299]);
      const a = ri(near + 50, lv === 3 ? 5000 : 1000);
      return numQ(`${fmt(a)} − ${near} = □`, a - near, { hint: `Vähennä ensin tasaluku ja korjaa lopuksi.` });
    }
    if (t === 1) {
      const a = pick(lv === 1 ? [100, 200, 500] : [500, 1000, 2000, 10000]);
      const b = ri(Math.floor(a / 10), a - 1);
      return numQ(`${fmt(a)} − ${fmt(b)} = □`, a - b, { hint: 'Täydennä: kuinka paljon pitää lisätä pienempään, että saat suuremman?' });
    }
    const a = ri(301, 999);
    const b = ri(a - 40, a - 2);
    return numQ(`${a} − ${b} = □`, a - b, { hint: 'Luvut ovat lähellä toisiaan – laske erotus täydentämällä.' });
  },

  6: (lv) => addSub(lv, true),

  // ---------- KERTO- JA JAKOLASKU ----------
  8: (lv) => {
    const tables = lv === 1 ? [2, 3, 4, 5, 10] : [2, 3, 4, 5, 6, 7, 8, 9];
    const a = pick(tables);
    const b = ri(lv === 1 ? 1 : 2, 10);
    if (lv === 3 && chance(0.5)) return numQ(`${a} · □ = ${a * b}`, b);
    return chance(0.5) ? numQ(`${a} · ${b} = □`, a * b) : numQ(`${b} · ${a} = □`, a * b);
  },

  9: (lv) => {
    const t = ri(0, 2);
    if (t === 0) {
      const a = ri(2, 9) * pick([10, 100]);
      const b = ri(2, 9) * (lv === 1 ? 1 : 10);
      return numQ(`${fmt(a)} · ${b} = □`, a * b);
    }
    if (t === 1) {
      const a = ri(11, lv === 1 ? 30 : 99);
      const b = ri(2, lv === 3 ? 9 : 5);
      return numQ(`${b} · ${a} = □`, a * b);
    }
    const [x, y] = pick([[25, 4], [50, 2], [20, 5], [125, 8], [250, 4]]);
    const c = ri(2, 9) * (lv === 3 ? 7 : 1);
    return numQ(`${x} · ${c} · ${y} = □`, x * y * c, { hint: `Laske ensin ${x} · ${y}.` });
  },

  10: (lv) => {
    const a = lv === 3 ? ri(12, 99) : ri(lv === 1 ? 12 : 102, lv === 1 ? 99 : 999);
    const b = lv === 3 ? ri(12, 49) : ri(2, 9);
    return numQ('Laske allekkain.', a * b, { visual: S.vertical('·', a, b) });
  },

  11: (lv) => {
    const [k1] = twoKids();
    const t = ri(0, 5);
    if (t === 0) {
      const n = ri(2, 6);
      const k = ri(18, 52);
      return numQ(`Retkelle lähtee ${n} bussia. Jokaisessa bussissa on ${k} oppilasta. Montako oppilasta lähtee retkelle?`, n * k, { story: true });
    }
    if (t === 1) {
      const n = ri(2, 8);
      const p = ri(3, lv === 1 ? 12 : 25);
      return numQ(`${k1[1]} on ${n * p} €. Hän ostaa ${n} samanhintaista kirjaa, ja rahat loppuvat tasan. Paljonko yksi kirja maksaa (€)?`, p, { story: true });
    }
    if (t === 2) {
      const k = pick([6, 10, 12]);
      const total = ri(30, 150);
      return numQ(`Kananmunat pakataan ${k} munan kennoihin. Munia on ${total}. Montako <b>täyttä</b> kennoa saadaan?`, Math.floor(total / k), { story: true });
    }
    if (t === 3) {
      const p = ri(4, 15);
      const n = ri(3, lv === 3 ? 28 : 9);
      return numQ(`Konserttilippu maksaa ${p} €. Paljonko maksaa ${n} lippua (€)?`, p * n, { story: true });
    }
    if (t === 4) {
      const g = ri(3, 8);
      const s = ri(4, 12);
      return numQ(`Leirille tulee ${g * s} lasta. Heidät jaetaan ${g} yhtä suureen ryhmään. Montako lasta on yhdessä ryhmässä?`, s, { story: true });
    }
    const n = ri(2, 6);
    const p = ri(2, 6);
    const money = n * p + ri(1, 20);
    return numQ(`${k1[1]} on ${money} €. Hän ostaa ${n} vihkoa, jotka maksavat ${p} € kappale. Paljonko rahaa jää (€)?`, money - n * p, { story: true });
  },

  12: (lv) => {
    const divs = lv === 1 ? [2, 5, 10] : lv === 2 ? [2, 3, 5, 10] : [3, 4, 6, 9];
    const d = pick(divs);
    if (chance(0.6)) {
      const yes = chance(0.5);
      let n;
      do n = ri(20, lv === 3 ? 999 : 200); while ((n % d === 0) !== yes);
      return choiceQ(`Onko luku ${n} jaollinen luvulla ${d}?`, yes ? 'Kyllä' : 'Ei', ['Kyllä', 'Ei'], { keepOrder: true });
    }
    let ans;
    do ans = ri(20, 200); while (ans % d !== 0);
    const others = [];
    while (others.length < 3) {
      const x = ri(20, 200);
      if (x % d !== 0 && !others.includes(x)) others.push(x);
    }
    return choiceQ(`Mikä luvuista on jaollinen luvulla ${d}?`, ans, others);
  },

  13: (lv) => {
    const d = ri(2, 9);
    const q = ri(2, 10);
    if (lv === 1 || (lv === 2 && chance(0.5))) return numQ(`${d * q} : ${d} = □`, q);
    if (lv === 2 || chance(0.5)) {
      const r = ri(1, d - 1);
      return divremQ(`${d * q + r} : ${d} = □`, q, r, { hint: 'Kuinka monta kertaa jakaja mahtuu lukuun? Mitä jää yli?' });
    }
    const [k] = twoKids();
    const per = ri(3, 9);
    const n = ri(3, 9);
    return chance(0.5)
      ? numQ(`${k[0]} jakaa ${per * n} tarraa tasan ${n} kaverilleen. Montako tarraa kukin saa?`, per, { story: true })
      : numQ(`${per * n} tarraa pakataan pusseihin, ${per} tarraa pussiin. Montako pussia tarvitaan?`, n, { story: true });
  },

  14: (lv) => {
    const t = ri(0, 2);
    if (t === 0) {
      const div = pick([10, 100]);
      const n = ri(2, lv === 1 ? 99 : 999) * div * (lv === 3 ? 10 : 1);
      return numQ(`${fmt(n)} : ${div} = □`, n / div);
    }
    if (t === 1) {
      const d = ri(2, 9);
      const q = ri(2, 9);
      const z = pick([10, 100]);
      return numQ(`${fmt(d * q * z)} : ${d} = □`, q * z);
    }
    const d = ri(2, 9) * 10;
    const q = ri(2, 9) * (lv === 3 ? 10 : 1);
    return numQ(`${fmt(d * q)} : ${d} = □`, q);
  },

  15: (lv) => {
    const d = ri(2, lv === 1 ? 3 : 4);
    const nd = lv === 1 ? 2 : 3;
    const qd = Array.from({ length: nd }, (_, i) => ri(i === 0 ? 1 : 0, Math.floor(9 / d)));
    const q = Number(qd.join(''));
    return numQ(`${q * d} : ${d} = □`, q, { hint: 'Jaa jokainen numero erikseen: sadat, kympit ja ykköset.' });
  },

  16: (lv) => {
    const d = ri(2, lv === 1 ? 5 : 9);
    const q = ri(lv === 1 ? 12 : 21, lv === 1 ? 49 : 199);
    if (lv === 3 && chance(0.5)) {
      const r = ri(1, d - 1);
      return divremQ(`Laske allekkain: ${q * d + r} : ${d} = □`, q, r);
    }
    return numQ(`Laske allekkain: ${q * d} : ${d} = □`, q);
  },

  17: (lv) => {
    const t = ri(0, lv === 1 ? 1 : 4);
    const a = ri(2, 12);
    const b = ri(2, 9);
    const c = ri(2, 9);
    if (t === 0) return numQ(`${a} + ${b} · ${c} = □`, a + b * c, { hint: 'Kertolasku lasketaan ennen yhteenlaskua.' });
    if (t === 1) return numQ(`(${a} + ${b}) · ${c} = □`, (a + b) * c, { hint: 'Sulkeissa oleva lasketaan ensin.' });
    if (t === 2) {
      const x = b * c + ri(1, 30);
      return numQ(`${x} − ${b} · ${c} = □`, x - b * c);
    }
    if (t === 3) {
      const q = ri(2, 9);
      return numQ(`${a} + ${b * q} : ${b} = □`, a + q);
    }
    const s = b * c;
    const p = ri(2, 6);
    return numQ(`(${s + p} − ${p}) : ${b} = □`, c);
  },

  // ---------- GEOMETRIA ----------
  19: (lv) => {
    if (lv === 1 || chance(0.4)) {
      const n = ri(3, 8);
      const names = { 3: 'kolmio', 4: 'nelikulmio', 5: 'viisikulmio', 6: 'kuusikulmio', 7: 'seitsenkulmio', 8: 'kahdeksankulmio' };
      const pts = S.regular(n, 70, -Math.PI / 2 + ri(0, 30) / 100).map(([x, y]) => [x + ri(-8, 8), y + ri(-8, 8)]);
      return choiceQ('Mikä monikulmio tämä on?', names[n], Object.values(names), { visual: S.polygon(pts) });
    }
    const quads = [
      ['neliö', [[50, 30], [170, 30], [170, 150], [50, 150]]],
      ['suorakulmio', [[20, 50], [200, 50], [200, 140], [20, 140]]],
      ['suunnikas', [[60, 40], [220, 40], [180, 140], [20, 140]]],
      ['puolisuunnikas', [[70, 40], [170, 40], [220, 140], [20, 140]]],
      ['neljäkäs', [[120, 20], [190, 90], [120, 160], [50, 90]]],
    ];
    const [name, pts] = pick(quads);
    return choiceQ('Mikä nelikulmio tämä on?', name, quads.map((q) => q[0]), { visual: S.polygon(pts) });
  },

  20: (lv) => {
    const t = ri(0, lv === 1 ? 1 : 3);
    if (t === 0) {
      const a = ri(3, 12);
      const b = ri(2, 9);
      return numQ('Mikä on suorakulmion piiri? (cm)', 2 * (a + b), {
        visual: S.polygon([[0, 0], [a * 16, 0], [a * 16, b * 16], [0, b * 16]], [`${a} cm`, `${b} cm`, `${a} cm`, `${b} cm`]),
      });
    }
    if (t === 1) {
      const s = [ri(3, 9), ri(3, 9), ri(3, 9)];
      if (s[0] + s[1] <= s[2] || s[0] + s[2] <= s[1] || s[1] + s[2] <= s[0]) return GEN[20](lv);
      return numQ('Mikä on kolmion piiri? (cm)', s[0] + s[1] + s[2], {
        visual: S.polygon([[0, 140], [180, 140], [ri(40, 140), 10]], s.map((x) => `${x} cm`)),
      });
    }
    if (t === 2) {
      const a = ri(3, 12);
      const b = ri(2, 9);
      return numQ('Mikä on suorakulmion piiri? (cm)', 2 * (a + b), {
        visual: S.polygon([[0, 0], [a * 16, 0], [a * 16, b * 16], [0, b * 16]], [`${a} cm`, `${b} cm`, '', '']),
        hint: 'Vastakkaiset sivut ovat yhtä pitkiä.',
      });
    }
    const a = ri(3, 15);
    return numQ(`Neliön sivu on ${a} cm. Mikä on neliön piiri? (cm)`, 4 * a);
  },

  21: (lv) => {
    const a = ri(2, lv === 1 ? 9 : 14);
    const b = ri(2, lv === 1 ? 6 : 9);
    const visual = S.polygon([[0, 0], [a * 15, 0], [a * 15, b * 15], [0, b * 15]], [`${a} cm`, `${b} cm`, '', ''], { fill: 'filled' });
    if (lv === 3 && chance(0.5)) {
      return numQ(`Suorakulmion pinta-ala on ${a * b} cm² ja toinen sivu ${a} cm. Kuinka pitkä on toinen sivu? (cm)`, b);
    }
    return numQ('Mikä on suorakulmion pinta-ala? (cm²)', a * b, { visual, hint: 'Pinta-ala = kanta · korkeus' });
  },

  22: (lv) => {
    const a = ri(4, 10);
    const h = ri(3, 8);
    const sl = ri(1, Math.min(4, a - 1));
    const sx = sl * 20;
    const side = Math.round(Math.hypot(sl, h)) + (lv === 3 ? 1 : 0);
    const k = 20;
    const pts = [[sx, 0], [sx + a * k, 0], [a * k, h * k], [0, h * k]];
    const labels = ['', lv > 1 ? `${side} cm` : '', `${a} cm`, ''];
    const visual = S.polygon(pts, labels, {
      fill: 'filled',
      extra: (mx, my) => `<line x1="${sx - mx}" y1="${-my}" x2="${sx - mx}" y2="${h * k - my}" class="height"/>` +
        `<text x="${sx - mx + 8}" y="${(h * k) / 2 - my}" dominant-baseline="central" class="label">${h} cm</text>`,
    });
    return numQ('Mikä on suunnikkaan pinta-ala? (cm²)', a * h, { visual, hint: 'Pinta-ala = kanta · korkeus (katkoviiva on korkeus)' });
  },

  23: (lv) => {
    let a;
    let h;
    do {
      a = ri(4, 14);
      h = ri(2, 10);
    } while ((a * h) % 2);
    const k = 18;
    const top = ri(Math.ceil(a / 4), Math.floor((3 * a) / 4)) * k;
    const visual = S.polygon([[0, h * k], [a * k, h * k], [top, 0]], [`${a} cm`, '', ''], {
      fill: 'filled',
      extra: (mx, my) => `<line x1="${top - mx}" y1="${-my}" x2="${top - mx}" y2="${h * k - my}" class="height"/>` +
        `<text x="${top - mx + 8}" y="${(h * k) / 2 - my}" dominant-baseline="central" class="label">${h} cm</text>`,
    });
    return numQ('Mikä on kolmion pinta-ala? (cm²)', (a * h) / 2, { visual, hint: 'Pinta-ala = kanta · korkeus : 2' });
  },

  24: () => {
    const type = pick(['terävä', 'terävä', 'suora', 'tylppä', 'tylppä', 'oikokulma']);
    const deg = { terävä: ri(2, 8) * 10, suora: 90, tylppä: ri(10, 17) * 10, oikokulma: 180 }[type];
    return choiceQ('Millainen kulma on?', type, ['terävä', 'suora', 'tylppä', 'oikokulma'], {
      visual: S.angle(deg, { rot: ri(0, 4) * 10 }), keepOrder: true,
    });
  },

  25: (lv) => {
    const deg = lv === 1 ? ri(1, 17) * 10 : ri(2, 34) * 5;
    return numQ('Kuinka suuri kulma on? Lue astelevyltä. (°)', deg, { visual: S.angle(deg, { protractor: true }) });
  },

  26: (lv) => {
    const t = ri(0, 3);
    if (t === 0) {
      const a = ri(1, 17) * 5;
      return numQ(`Suora kulma jaetaan kahteen osaan. Toinen osa on ${a}°. Kuinka suuri toinen osa on? (°)`, 90 - a);
    }
    if (t === 1) {
      const a = ri(1, 35) * 5;
      return numQ(`Oikokulma jaetaan kahteen osaan. Toinen osa on ${a}°. Kuinka suuri toinen osa on? (°)`, 180 - a);
    }
    if (t === 2) {
      const a = lv === 1 ? ri(1, 17) * 10 : ri(1, 35) * 5;
      const type = a < 90 ? 'terävä' : a === 90 ? 'suora' : 'tylppä';
      return choiceQ(`Piirrät ${a}° kulman. Millainen kulma siitä tulee?`, type, ['terävä', 'suora', 'tylppä'], { keepOrder: true });
    }
    return choiceQ('Kuinka suuri on täysi kulma?', '360°', ['90°', '180°', '360°', '100°'], { keepOrder: true });
  },

  27: (lv) => {
    if (lv === 1 || chance(0.6)) {
      const a = ri(3, 12) * 5;
      const b = ri(3, Math.min(24, 33 - a / 5)) * 5;
      const c = 180 - a - b;
      const pts = [[0, 150], [220, 150], [ri(60, 160), 0]];
      return numQ('Kolmion kulmien summa on 180°. Kuinka suuri on kulma <b>?</b> (°)', c, {
        visual: S.polygon(pts, [], {
          extra: (mx, my) => `<text x="${pts[0][0] - mx + 28}" y="${pts[0][1] - my - 14}" class="label">${a}°</text>` +
            `<text x="${pts[1][0] - mx - 62}" y="${pts[1][1] - my - 16}" class="label">${b}°</text>` +
            `<text x="${pts[2][0] - mx - 6}" y="${pts[2][1] - my + 30}" class="label accent">?</text>`,
        }),
      });
    }
    const a = ri(12, 24) * 5;
    const b = ri(12, 24) * 5;
    const c = ri(12, 24) * 5;
    const d = 360 - a - b - c;
    if (d <= 20 || d >= 180) return GEN[27](lv);
    return numQ(`Nelikulmion kolme kulmaa ovat ${a}°, ${b}° ja ${c}°. Kuinka suuri on neljäs kulma? (°)`, d, { hint: 'Nelikulmion kulmien summa on 360°.' });
  },

  28: (lv) => {
    if (lv === 1 || chance(0.5)) {
      const part = pick(['säde', 'halkaisija', 'keskipiste', 'kehä', 'jänne']);
      return choiceQ('Mikä ympyrän osa on korostettu?', part, ['säde', 'halkaisija', 'keskipiste', 'kehä', 'jänne'], { visual: S.circleParts(part) });
    }
    const r = ri(2, 25);
    return chance(0.5)
      ? numQ(`Ympyrän säde on ${r} cm. Kuinka pitkä on halkaisija? (cm)`, 2 * r)
      : numQ(`Ympyrän halkaisija on ${2 * r} cm. Kuinka pitkä on säde? (cm)`, r);
  },

  29: () => {
    const r = ri(2, 9);
    return chance(0.5)
      ? numQ(`Haluat piirtää harpilla ympyrän, jonka halkaisija on ${2 * r} cm. Kuinka leveälle avaat harpin? (cm)`, r, { hint: 'Harpin kärkien väli on ympyrän säde.' })
      : numQ(`Avaat harpin ${r} cm leveäksi ja piirrät ympyrän. Kuinka pitkä on ympyrän halkaisija? (cm)`, 2 * r);
  },

  // ---------- MURTOLUVUT ----------
  31: (lv) => {
    const [n, d] = properFrac(lv === 1 ? 6 : 10);
    const visual = chance(0.5) || d > 8 ? S.fractionBar(n, d) : S.fractionPie(n, d);
    if (lv === 3 && chance(0.4)) return fracQ('Mikä murtoluku kuvaa <b>värittämätöntä</b> osaa?', d - n, d, { visual, exact: true });
    return fracQ('Mikä murtoluku kuvaa väritettyä osaa?', n, d, { visual, exact: true });
  },

  32: (lv) => {
    if (chance(0.5)) {
      const [n, d] = properFrac(lv === 1 ? 5 : 9);
      const g = gcd(n, d);
      const n0 = n / g;
      const d0 = d / g;
      const k = ri(2, lv === 1 ? 4 : 6);
      return chance(0.5)
        ? numQ(`${frac(n0, d0)} = ${frac('□', d0 * k)}`, n0 * k, { hint: `Millä luvulla nimittäjä ${d0} on lavennettu?` })
        : numQ(`${frac(n0, d0)} = ${frac(n0 * k, '□')}`, d0 * k);
    }
    let n0;
    let d0;
    do [n0, d0] = properFrac(lv === 3 ? 9 : 6); while (gcd(n0, d0) !== 1);
    const k = ri(2, lv === 1 ? 3 : 6);
    return fracQ(`Supista mahdollisimman pitkälle: ${frac(n0 * k, d0 * k)}`, n0, d0, { simplest: true, hint: 'Jaa osoittaja ja nimittäjä samalla luvulla – niin monta kertaa kuin pystyt.' });
  },

  33: (lv) => {
    const d = ri(3, lv === 1 ? 8 : 12);
    let a = ri(1, d - 1);
    let b = ri(1, d - 1);
    if (chance(0.5)) {
      if (lv < 3 && a + b > d) b = d - a;
      return fracQ(`${frac(a, d)} + ${frac(b, d)} = □`, a + b, d, { hint: 'Samannimisissä lasketaan yhteen vain osoittajat.' });
    }
    if (b > a) [a, b] = [b, a];
    if (a === b) a = Math.min(d, a + 1);
    return fracQ(`${frac(a, d)} − ${frac(b, d)} = □`, a - b, d);
  },

  34: (lv) => {
    const d1 = ri(2, lv === 1 ? 4 : 6);
    const k = ri(2, lv === 1 ? 2 : 3);
    const d2 = d1 * k;
    const a = ri(1, d1 - 1);
    const b = ri(1, d2 - 1);
    const A = a * k;
    if (chance(0.5) && A + b <= (lv === 3 ? 2 * d2 : d2)) {
      return fracQ(`${frac(a, d1)} + ${frac(b, d2)} = □`, A + b, d2, { hint: `Lavenna ${frac(a, d1)} nimittäjään ${d2}.` });
    }
    if (A > b) return fracQ(`${frac(a, d1)} − ${frac(b, d2)} = □`, A - b, d2, { hint: `Lavenna ${frac(a, d1)} nimittäjään ${d2}.` });
    if (b > A) return fracQ(`${frac(b, d2)} − ${frac(a, d1)} = □`, b - A, d2, { hint: `Lavenna ${frac(a, d1)} nimittäjään ${d2}.` });
    return GEN[34](lv);
  },

  35: (lv) => {
    let n;
    let d;
    let m;
    do {
      [n, d] = properFrac(lv === 1 ? 6 : 10);
      m = ri(2, lv === 1 ? 3 : 6);
    } while ((n * m) % d === 0);
    return fracQ(`${m} · ${frac(n, d)} = □`, n * m, d, { hint: 'Kerro osoittaja, nimittäjä pysyy samana.' });
  },

  36: (lv) => {
    const d = ri(2, lv === 1 ? 5 : 10);
    let n = lv === 1 ? 1 : ri(1, d - 1);
    while (gcd(n, d) !== 1) n = ri(1, d - 1);
    const unit = ri(2, lv === 3 ? 15 : 9);
    const total = d * unit;
    if (chance(0.5)) return numQ(`${frac(n, d)} luvusta ${total} = □`, n * unit, { hint: `Jaa ensin ${total} : ${d}, kerro sitten ${n}:llä.` });
    const [k] = twoKids();
    const stories = [
      `Luokalla on ${total} oppilasta. ${frac(n, d)} heistä käy kerhossa. Montako oppilasta käy kerhossa?`,
      `${k[1]} on ${total} €. Hän käyttää ${frac(n, d)} rahoistaan. Paljonko hän käyttää (€)?`,
      `Pussissa on ${total} karkkia. ${frac(n, d)} niistä on punaisia. Montako punaista karkkia on?`,
    ];
    return numQ(pick(stories), n * unit, { story: true });
  },
};

// Jakson kertaus: arvotaan kappale jakson muista kappaleista.
const review = (from, to) => (lv) => {
  const n = ri(from, to);
  const q = GEN[n](lv);
  q.fromChapter = n;
  return q;
};
GEN[7] = review(1, 6);
GEN[18] = review(8, 17);
GEN[30] = review(19, 29);
GEN[37] = review(31, 36);

export const BOOK_5A = {
  id: '5A',
  name: 'Matikka 5A',
  grade: 5,
  sections: [
    {
      name: 'Yhteen- ja vähennyslasku', color: '#3f9b4a',
      chapters: [
        [1, 'Yhteen- ja vähennyslaskun kertaus'], [2, 'Kymmenjärjestelmä'], [3, 'Suuria lukuja'],
        [4, 'Yhteenlaskun keinoja'], [5, 'Vähennyslaskun keinoja'], [6, 'Allekkain yhteen ja vähennys'],
        [7, 'Jakson kertaus'],
      ],
    },
    {
      name: 'Kerto- ja jakolasku', color: '#2f6fb3',
      chapters: [
        [8, 'Kertotaulut'], [9, 'Kertolasku suurilla luvuilla'], [10, 'Kertolasku allekkain'],
        [11, 'Sanalliset tehtävät'], [12, 'Jaollisuus'], [13, 'Jakolasku'], [14, 'Jakolasku suurilla luvuilla'],
        [15, 'Jakaminen lukuyksiköittäin'], [16, 'Jakolasku allekkain'], [17, 'Laskujärjestys'], [18, 'Jakson kertaus'],
      ],
    },
    {
      name: 'Geometria', color: '#e8890c',
      chapters: [
        [19, 'Monikulmiot'], [20, 'Piiri'], [21, 'Suorakulmion pinta-ala'], [22, 'Suunnikkaan pinta-ala'],
        [23, 'Kolmion pinta-ala'], [24, 'Kulmien luokittelu'], [25, 'Kulman mittaaminen'],
        [26, 'Kulmien suuruudet'], [27, 'Kolmion ja nelikulmion kulmat'], [28, 'Ympyrän osat'],
        [29, 'Ympyrä ja harppi'], [30, 'Jakson kertaus'],
      ],
    },
    {
      name: 'Murtoluvut', color: '#dd4a7c',
      chapters: [
        [31, 'Murtoluku'], [32, 'Laventaminen ja supistaminen'], [33, 'Samannimiset murtoluvut'],
        [34, 'Erinimiset murtoluvut'], [35, 'Murtoluvun kertominen'], [36, 'Osa kokonaisuudesta'], [37, 'Jakson kertaus'],
      ],
    },
  ],
  gen: GEN,
};
