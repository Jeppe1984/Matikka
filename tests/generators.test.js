// Ajaa jokaista tehtävägeneraattoria monta kertaa jokaisella tasolla ja tarkistaa,
// että vastaukset ovat järkeviä. Käynnistys: npm test
import { BOOK_2A } from '../js/book2a.js';
import { BOOK_5A } from '../js/book5a.js';

let fails = 0;
const fail = (msg) => { fails++; if (fails < 40) console.error('VIRHE', msg); };

for (const book of [BOOK_2A, BOOK_5A]) {
  for (const sec of book.sections) {
    for (const [n, title] of sec.chapters) {
      const gen = book.gen[n];
      if (!gen) { fail(`${book.id} kpl ${n} puuttuu`); continue; }
      for (const lv of [1, 2, 3]) {
        for (let i = 0; i < 400; i++) {
          let q;
          try { q = gen(lv); } catch (e) { fail(`${book.id}-${n} L${lv} kaatui: ${e.stack}`); break; }
          const id = `${book.id}-${n} L${lv} "${String(q.text).slice(0, 80)}"`;
          if (!q.text) fail(`${id}: ei tekstiä`);
          if (q.kind === 'num') {
            if (!Number.isInteger(q.answer) || q.answer < 0) fail(`${id}: vastaus ${q.answer}`);
            if (q.answer > 99999999) fail(`${id}: liian iso ${q.answer}`);
          } else if (q.kind === 'choice') {
            if (!q.choices.includes(q.answer)) fail(`${id}: oikea ei vaihtoehdoissa`);
            if (new Set(q.choices).size !== q.choices.length) fail(`${id}: tuplavaihtoehto`);
            if (q.choices.length < 2) fail(`${id}: alle 2 vaihtoehtoa`);
          } else if (q.kind === 'fields') {
            for (const f of q.fields) if (!Number.isInteger(f.answer) || f.answer < 0) fail(`${id}: kenttä ${f.answer}`);
            const vals = q.fields.map((f) => f.answer);
            if (q.check && !q.check(vals)) fail(`${id}: oma vastaus ei kelpaa tarkistukseen`);
            if (q.layout === 'frac' && vals[1] <= 0) fail(`${id}: nimittäjä ${vals[1]}`);
            if (q.layout === 'divrem' && vals[1] <= 0) fail(`${id}: jakojäännös ${vals[1]}`);
          } else fail(`${id}: tuntematon tyyppi ${q.kind}`);
          if (/undefined|NaN/.test(q.text + (q.visual || ''))) fail(`${id}: undefined/NaN tekstissä`);
          if (lv === 2 && i === 0 && process.argv.includes('-v')) console.log(`${book.id}-${n}: ${q.text.replace(/<[^>]+>/g, ' ')} => ${q.answerText}`);
        }
      }
    }
  }
}
if (fails) { console.error(`${fails} virhettä`); process.exit(1); }
console.log('Kaikki generaattorit OK');
