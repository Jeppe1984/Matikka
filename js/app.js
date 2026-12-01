// Matikkatreeni – käyttöliittymä, profiilit, koetreeni ja harjoittelu.
// Kaikki tiedot tallentuvat vain tämän laitteen selaimeen (localStorage).
import { BOOK_2A } from './book2a.js';
import { BOOK_5A } from './book5a.js';
import { pick, shuffle, dateKey, addDays, daysBetween, niceDate } from './util.js';

const BOOKS = { '2A': BOOK_2A, '5A': BOOK_5A };
const KEY = 'matikka:v1';
const EMOJIS = ['🦊', '🐼', '🐸', '🦄', '🐙', '🦁', '🐧', '🐢', '🐯', '🐨', '🦖', '🐝'];
const DAILY = 12;

const $app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ================= Tallennus =================
let store = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.profiles)) return s;
  } catch { /* ei tallennusta */ }
  return { profiles: [], current: null };
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* yksityinen tila tms. */ }
}
const profile = () => store.profiles.find((p) => p.id === store.current);

function newProfile(name, emoji, book) {
  return {
    id: Math.random().toString(36).slice(2, 10),
    name, emoji, book,
    stats: {}, exam: null,
    totals: { answered: 0, correct: 0, best: 0 },
  };
}

// ================= Kirjat ja kappaleet =================
function chapters(bookId) {
  const b = BOOKS[bookId];
  const out = [];
  b.sections.forEach((s, si) => s.chapters.forEach(([n, title]) => out.push({ id: `${bookId}-${n}`, n, title, section: s.name, si, color: s.color })));
  return out;
}
function chapter(id) {
  const [bookId] = id.split('-');
  return chapters(bookId).find((c) => c.id === id);
}

// ================= Tilastot =================
function stat(p, id) {
  p.stats[id] ||= { r: 0, w: 0, recent: [], level: 1, streak: 0, miss: 0 };
  return p.stats[id];
}
function stars(p, id) {
  const st = p.stats[id];
  if (!st || st.recent.length < 5) return 0;
  const acc = st.recent.reduce((a, b) => a + b, 0) / st.recent.length;
  if (acc >= 0.9 && st.recent.length >= 8) return 3;
  if (acc >= 0.75) return 2;
  if (acc >= 0.5) return 1;
  return 0;
}
function accuracy(p, id) {
  const st = p.stats[id];
  if (!st || !st.recent.length) return 0.5;
  return st.recent.reduce((a, b) => a + b, 0) / st.recent.length;
}
function record(p, id, ok) {
  const st = stat(p, id);
  ok ? st.r++ : st.w++;
  st.recent.push(ok ? 1 : 0);
  if (st.recent.length > 10) st.recent.shift();
  if (ok) {
    st.streak++;
    st.miss = 0;
    if (st.streak >= 3 && st.level < 3) { st.level++; st.streak = 0; }
  } else {
    st.miss++;
    st.streak = 0;
    if (st.miss >= 2 && st.level > 1) { st.level--; st.miss = 0; }
  }
}
const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

// Painotettu arvonta: heikommat aiheet tulevat useammin.
function weightedPick(p, ids) {
  const ws = ids.map((id) => 1 + 3 * (1 - accuracy(p, id)) + ((p.stats[id]?.recent.length ?? 0) < 5 ? 1 : 0));
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ids.length; i++) {
    r -= ws[i];
    if (r <= 0) return ids[i];
  }
  return ids[ids.length - 1];
}

// ================= Koetreeni =================
function makePlan(chIds, examDate) {
  const today = dateKey();
  const n = daysBetween(today, examDate);
  const days = Array.from({ length: n }, (_, i) => addDays(today, i));
  if (n === 1) return [{ date: days[0], type: 'mock', chapters: chIds }];
  const learnDays = n - 1;
  const plan = [];
  const groups = [];
  if (chIds.length <= learnDays) chIds.forEach((c) => groups.push([c]));
  else {
    // Jaetaan kappaleet mahdollisimman tasaisesti päiville.
    let i = 0;
    for (let d = 0; d < learnDays; d++) {
      const left = chIds.length - i;
      const size = Math.ceil(left / (learnDays - d));
      groups.push(chIds.slice(i, i + size));
      i += size;
    }
  }
  days.slice(0, learnDays).forEach((date, i) => {
    if (groups[i]) plan.push({ date, type: 'learn', chapters: groups[i] });
    else plan.push({ date, type: 'review', chapters: chIds });
  });
  plan.push({ date: days[n - 1], type: 'mock', chapters: chIds });
  return plan;
}

function examStatus(p) {
  const ex = p.exam;
  if (!ex) return null;
  const today = dateKey();
  const left = daysBetween(today, ex.date);
  const entry = ex.plan.find((e) => e.date === today);
  return { left, entry, doneToday: !!ex.done[today] };
}

function buildDailyPlan(p) {
  const ex = p.exam;
  const today = dateKey();
  const entry = ex.plan.find((e) => e.date === today);
  const all = ex.chapters;
  if (!entry) return shuffle(Array.from({ length: 6 }, () => weightedPick(p, all))); // koepäivän lämmittely
  if (entry.type === 'mock') {
    const base = shuffle(all).slice(0, 20);
    while (base.length < DAILY) base.push(weightedPick(p, all));
    return shuffle(base);
  }
  if (entry.type === 'review') return Array.from({ length: DAILY }, () => weightedPick(p, all));
  // Oppimispäivä: päivän aiheet + väliin jääneet päivät, lisäksi kertausta aiemmista.
  const past = ex.plan.filter((e) => e.date < today && e.type === 'learn');
  const missed = past.filter((e) => !ex.done[e.date]).flatMap((e) => e.chapters);
  const focus = [...new Set([...entry.chapters, ...missed])];
  const earlier = past.filter((e) => ex.done[e.date]).flatMap((e) => e.chapters);
  const out = [];
  const nFocus = earlier.length ? 8 : DAILY;
  for (let i = 0; i < nFocus; i++) out.push(focus[i % focus.length]);
  for (let i = nFocus; i < DAILY; i++) out.push(weightedPick(p, earlier));
  return shuffle(out);
}

// ================= Näkymät =================
function render(html) {
  $app.innerHTML = html;
  window.scrollTo(0, 0);
}
let keyHandler = null;
function setKeys(fn) {
  keyHandler = fn;
}
document.addEventListener('keydown', (e) => keyHandler && keyHandler(e));

// ---------- Profiilit ----------
function screenProfiles() {
  setKeys(null);
  const ps = store.profiles;
  render(`
    <header class="hero">
      <div class="logo">➗</div>
      <h1>Matikkatreeni</h1>
      <p class="muted">${ps.length ? 'Kuka harjoittelee tänään?' : 'Tervetuloa! Aloita lisäämällä harjoittelija.'}</p>
    </header>
    <div class="profiles">
      ${ps.map((p) => {
        const st = examStatus(p);
        const badge = st && st.left >= 0 ? `<span class="pill">Koe ${st.left === 0 ? 'tänään' : `${st.left} pv`}</span>` : '';
        return `<button class="profile-card" data-id="${p.id}"><span class="avatar">${p.emoji}</span><span class="pname">${esc(p.name)}</span><span class="muted small">${BOOKS[p.book].name}</span>${badge}</button>`;
      }).join('')}
      <button class="profile-card add" data-act="add"><span class="avatar">＋</span><span class="pname">Lisää harjoittelija</span></button>
    </div>
    <p class="center"><button class="link" data-act="import">Tuo toiselta laitteelta siirtokoodilla</button></p>
    <p class="center muted tiny">Tiedot tallentuvat vain tälle laitteelle.</p>
  `);
  $app.querySelectorAll('.profile-card[data-id]').forEach((b) => b.onclick = () => { store.current = b.dataset.id; save(); screenHome(); });
  $app.querySelector('[data-act=add]').onclick = () => screenEditProfile();
  $app.querySelector('[data-act=import]').onclick = screenImport;
}

function screenEditProfile(p = null) {
  setKeys(null);
  let emoji = p?.emoji || pick(EMOJIS);
  let book = p?.book || '2A';
  render(`
    <div class="topbar"><button class="icon" data-act="back">←</button><h2>${p ? 'Muokkaa' : 'Uusi harjoittelija'}</h2></div>
    <div class="card form">
      <label>Nimi<input id="name" maxlength="20" autocomplete="off" value="${esc(p?.name || '')}" placeholder="Esim. Aino"></label>
      <div class="label">Hahmo</div>
      <div class="emoji-grid">${EMOJIS.map((e) => `<button class="emoji${e === emoji ? ' sel' : ''}" data-e="${e}">${e}</button>`).join('')}</div>
      <div class="label">Matikkakirja</div>
      <div class="seg">${Object.values(BOOKS).map((b) => `<button data-b="${b.id}" class="${b.id === book ? 'sel' : ''}">${b.name}<small>${b.grade}. luokka</small></button>`).join('')}</div>
      <button class="btn primary big" data-act="save">${p ? 'Tallenna' : 'Valmis!'}</button>
      ${p ? '<button class="btn danger" data-act="delete">Poista harjoittelija</button>' : ''}
    </div>
  `);
  const nameEl = $app.querySelector('#name');
  if (!p) nameEl.focus();
  $app.querySelectorAll('.emoji').forEach((b) => b.onclick = () => {
    emoji = b.dataset.e;
    $app.querySelectorAll('.emoji').forEach((x) => x.classList.toggle('sel', x === b));
  });
  $app.querySelectorAll('.seg button').forEach((b) => b.onclick = () => {
    book = b.dataset.b;
    $app.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('sel', x === b));
  });
  $app.querySelector('[data-act=back]').onclick = () => (p ? screenHome() : screenProfiles());
  $app.querySelector('[data-act=save]').onclick = () => {
    const name = nameEl.value.trim();
    if (!name) { nameEl.classList.add('shake'); nameEl.focus(); setTimeout(() => nameEl.classList.remove('shake'), 500); return; }
    if (p) {
      if (p.book !== book) p.exam = null;
      Object.assign(p, { name, emoji, book });
    } else {
      const np = newProfile(name, emoji, book);
      store.profiles.push(np);
      store.current = np.id;
    }
    save();
    screenHome();
  };
  const del = $app.querySelector('[data-act=delete]');
  if (del) del.onclick = () => {
    if (!confirm(`Poistetaanko ${p.name} ja kaikki hänen tietonsa?`)) return;
    store.profiles = store.profiles.filter((x) => x.id !== p.id);
    store.current = null;
    save();
    screenProfiles();
  };
}

// ---------- Koti ----------
function screenHome() {
  setKeys(null);
  const p = profile();
  if (!p) return screenProfiles();
  const chs = chapters(p.book);
  const totalStars = chs.reduce((a, c) => a + stars(p, c.id), 0);
  const st = examStatus(p);
  let examHtml = '';
  if (p.exam) {
    const ex = p.exam;
    if (st.left < 0) {
      examHtml = `<div class="card exam"><h3>Koe oli ${niceDate(ex.date)}</h3><p>Miten meni? Toivottavasti hyvin! 🌟</p>
        <button class="btn primary" data-act="endexam">Lopeta koetreeni</button></div>`;
    } else {
      const today = dateKey();
      const label = st.left === 0 ? 'Koe on tänään! Tsemppiä! 🍀' : st.left === 1 ? 'Koe on huomenna!' : `Kokeeseen ${st.left} päivää`;
      const entry = st.entry;
      const btn = st.left === 0
        ? '<button class="btn primary big" data-act="daily">Lyhyt lämmittely ☀️</button>'
        : st.doneToday
          ? `<div class="done-today">Päivän treeni tehty ✅</div><button class="btn" data-act="daily">Treenaa vielä lisää</button>`
          : `<button class="btn primary big" data-act="daily">${entry?.type === 'mock' ? 'Harjoituskoe 📝' : 'Päivän treeni 💪'}</button>`;
      examHtml = `
        <div class="card exam">
          <div class="exam-head"><div><div class="muted small">Koe ${niceDate(ex.date)}</div><h3>${label}</h3></div><div class="count">${Math.max(st.left, 0)}</div></div>
          ${btn}
          <details class="plan"><summary>Treenisuunnitelma</summary>
            <ol>${ex.plan.map((e) => {
              const done = ex.done[e.date];
              const icon = done ? '✅' : e.date === today ? '👉' : e.date < today ? '⚪' : '⏳';
              const what = e.type === 'mock' ? 'Harjoituskoe: kaikki aiheet' : e.type === 'review' ? 'Kertaus: hankalimmat aiheet' : e.chapters.map((id) => `${chapter(id).n}. ${chapter(id).title}`).join(', ');
              return `<li class="${e.date === today ? 'today' : ''}"><span>${icon}</span><b>${niceDate(e.date)}</b><span>${esc(what)}${done ? ` <span class="muted">(${done.r}/${done.t})</span>` : ''}</span></li>`;
            }).join('')}<li><span>🏁</span><b>${niceDate(ex.date)}</b><span>KOE</span></li></ol>
            <div class="exam-chs">${ex.chapters.map((id) => `<span class="chip">${chapter(id).n}. ${esc(chapter(id).title)} <span class="stars">${starStr(stars(p, id))}</span></span>`).join('')}</div>
            <button class="link danger" data-act="endexam">Peru koetreeni</button>
          </details>
        </div>`;
    }
  }
  render(`
    <div class="topbar">
      <button class="icon" data-act="switch" title="Vaihda harjoittelijaa">⇄</button>
      <div class="who"><span class="avatar sm">${p.emoji}</span><b>${esc(p.name)}</b><span class="muted small">${BOOKS[p.book].name}</span></div>
      <button class="icon" data-act="settings" title="Asetukset">⚙︎</button>
    </div>
    <div class="stats-row">
      <div><b>${totalStars}</b><span>tähteä ★</span></div>
      <div><b>${p.totals.correct}</b><span>oikein</span></div>
      <div><b>${p.totals.best}</b><span>paras putki 🔥</span></div>
    </div>
    ${examHtml}
    <div class="actions">
      ${p.exam ? '' : '<button class="btn primary big" data-act="newexam">📅 Aloita koetreeni</button>'}
      <button class="btn big" data-act="free">🎯 Vapaa harjoittelu</button>
    </div>
    <h3 class="sec-title">Omat tähdet</h3>
    ${BOOKS[p.book].sections.map((s) => `
      <div class="star-sec" style="--c:${s.color}"><div class="star-sec-name">${s.name}</div>
        ${s.chapters.map(([n, t]) => `<div class="star-row"><span class="num">${n}</span><span>${esc(t)}</span><span class="stars">${starStr(stars(p, `${p.book}-${n}`))}</span></div>`).join('')}
      </div>`).join('')}
  `);
  const on = (act, fn) => $app.querySelectorAll(`[data-act=${act}]`).forEach((b) => b.onclick = fn);
  on('switch', () => { store.current = null; save(); screenProfiles(); });
  on('settings', () => screenSettings());
  on('newexam', () => screenPicker('exam'));
  on('free', () => screenPicker('free'));
  on('daily', () => startSession('daily'));
  on('endexam', () => {
    if (st && st.left >= 0 && !confirm('Perutaanko koetreeni?')) return;
    p.exam = null;
    save();
    screenHome();
  });
}

// ---------- Aiheiden valinta ----------
function screenPicker(mode) {
  setKeys(null);
  const p = profile();
  const book = BOOKS[p.book];
  const sel = new Set(mode === 'free' ? (p.lastFree || []) : []);
  const minDate = addDays(dateKey(), 1);
  const defDate = addDays(dateKey(), 7);
  render(`
    <div class="topbar"><button class="icon" data-act="back">←</button><h2>${mode === 'exam' ? 'Mitä kokeeseen tulee?' : 'Valitse aiheet'}</h2></div>
    <p class="muted center small">${mode === 'exam' ? 'Ruksi kirjasta kokeeseen tulevat kappaleet.' : 'Ruksi yksi tai useampi aihe.'}</p>
    ${book.sections.map((s, si) => `
      <div class="pick-sec" style="--c:${s.color}">
        <button class="pick-head" data-sec="${si}"><span>${s.name}</span><span class="small">valitse kaikki</span></button>
        ${s.chapters.map(([n, t]) => {
          const id = `${p.book}-${n}`;
          return `<label class="pick-row"><input type="checkbox" value="${id}" data-sec="${si}" ${sel.has(id) ? 'checked' : ''}><span class="num">${n}</span><span class="t">${esc(t)}</span><span class="stars">${starStr(stars(p, id))}</span></label>`;
        }).join('')}
      </div>`).join('')}
    <div class="sticky">
      ${mode === 'exam' ? `<label class="date">Kokeen päivä <input type="date" id="date" min="${minDate}" value="${defDate}"></label>` : ''}
      <button class="btn primary big" data-act="go" disabled>Aloita</button>
    </div>
  `);
  const boxes = [...$app.querySelectorAll('input[type=checkbox]')];
  const go = $app.querySelector('[data-act=go]');
  const update = () => {
    const n = boxes.filter((b) => b.checked).length;
    go.disabled = n === 0;
    go.textContent = n === 0 ? 'Valitse aiheet' : mode === 'exam' ? `Tee treenisuunnitelma (${n} aihetta)` : `Aloita (${n} aihetta)`;
  };
  boxes.forEach((b) => b.onchange = update);
  $app.querySelectorAll('.pick-head').forEach((h) => h.onclick = () => {
    const mine = boxes.filter((b) => b.dataset.sec === h.dataset.sec);
    const all = mine.every((b) => b.checked);
    mine.forEach((b) => b.checked = !all);
    update();
  });
  update();
  $app.querySelector('[data-act=back]').onclick = screenHome;
  go.onclick = () => {
    const ids = boxes.filter((b) => b.checked).map((b) => b.value);
    if (mode === 'free') {
      p.lastFree = ids;
      save();
      startSession('free', ids);
      return;
    }
    const date = $app.querySelector('#date').value;
    if (!date || date < minDate) { alert('Valitse kokeen päivä, joka on huomenna tai myöhemmin.'); return; }
    p.exam = { date, chapters: ids, plan: makePlan(ids, date), done: {} };
    save();
    screenHome();
  };
}

// ---------- Asetukset ja siirto ----------
function screenSettings() {
  setKeys(null);
  const p = profile();
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(p))));
  render(`
    <div class="topbar"><button class="icon" data-act="back">←</button><h2>Asetukset</h2></div>
    <div class="card">
      <button class="btn" data-act="edit">✏️ Muokkaa nimeä, hahmoa tai kirjaa</button>
    </div>
    <div class="card">
      <h3>Siirrä toiselle laitteelle</h3>
      <p class="small muted">Kopioi tämä koodi ja liitä se toisella laitteella kohtaan "Tuo toiselta laitteelta siirtokoodilla". Tähdet, tilastot ja koetreeni siirtyvät mukana.</p>
      <textarea readonly id="code" rows="4">${code}</textarea>
      <button class="btn" data-act="copy">📋 Kopioi koodi</button>
    </div>
  `);
  $app.querySelector('[data-act=back]').onclick = screenHome;
  $app.querySelector('[data-act=edit]').onclick = () => screenEditProfile(p);
  $app.querySelector('[data-act=copy]').onclick = async (e) => {
    const ta = $app.querySelector('#code');
    try { await navigator.clipboard.writeText(ta.value); } catch { ta.select(); document.execCommand('copy'); }
    e.target.textContent = '✅ Kopioitu!';
  };
}

function screenImport() {
  setKeys(null);
  render(`
    <div class="topbar"><button class="icon" data-act="back">←</button><h2>Tuo siirtokoodilla</h2></div>
    <div class="card">
      <p class="small muted">Liitä toiselta laitteelta kopioitu koodi (Asetukset → Siirrä toiselle laitteelle).</p>
      <textarea id="code" rows="5" placeholder="Liitä koodi tähän"></textarea>
      <button class="btn primary" data-act="go">Tuo</button>
    </div>
  `);
  $app.querySelector('[data-act=back]').onclick = screenProfiles;
  $app.querySelector('[data-act=go]').onclick = () => {
    try {
      const p = JSON.parse(decodeURIComponent(escape(atob($app.querySelector('#code').value.trim()))));
      if (!p.id || !p.name || !BOOKS[p.book]) throw new Error('bad');
      const i = store.profiles.findIndex((x) => x.id === p.id);
      if (i >= 0) {
        if (!confirm(`${p.name} on jo tällä laitteella. Korvataanko tiedot siirtokoodin tiedoilla?`)) return;
        store.profiles[i] = p;
      } else store.profiles.push(p);
      store.current = p.id;
      save();
      screenHome();
    } catch {
      alert('Koodi ei kelpaa. Tarkista, että kopioit koko koodin.');
    }
  };
}

// ================= Harjoittelu =================
let S = null; // käynnissä oleva harjoitus

function startSession(mode, ids) {
  const p = profile();
  let plan;
  let title;
  if (mode === 'daily') {
    plan = buildDailyPlan(p);
    const st = examStatus(p);
    title = st.left === 0 ? 'Lämmittely' : st.entry?.type === 'mock' ? 'Harjoituskoe' : 'Päivän treeni';
  } else {
    plan = [];
    title = 'Vapaa harjoittelu';
  }
  S = { mode, ids, plan, title, i: 0, right: 0, answered: 0, streak: 0, best: 0, perCh: {}, retries: [] };
  nextQuestion();
}

function chooseNext() {
  // Uusintakysymys, jos sen vuoro on tullut
  const due = S.retries.findIndex((r) => r.at <= S.answered);
  if (due >= 0) return S.retries.splice(due, 1)[0];
  const p = profile();
  let chId;
  if (S.mode === 'free') {
    chId = weightedPick(p, S.ids);
    if (S.ids.length > 1 && chId === S.lastCh && Math.random() < 0.6) chId = weightedPick(p, S.ids);
  } else {
    if (S.i >= S.plan.length) return null;
    chId = S.plan[S.i++];
  }
  const ch = chapter(chId);
  const q = BOOKS[p.book].gen[ch.n](stat(p, chId).level);
  return { chId, q, retry: false };
}

function nextQuestion() {
  const item = chooseNext();
  if (!item && S.retries.length) {
    // suunnitelma loppui, mutta uusintoja jäljellä
    const r = S.retries.shift();
    return showQuestion(r);
  }
  if (!item) return screenSummary();
  S.lastCh = item.chId;
  showQuestion(item);
}

function progressHtml() {
  if (S.mode === 'free') return `<div class="prog-free">✔ ${S.right} / ${S.answered}</div>`;
  const total = S.plan.length;
  const pct = Math.round((Math.min(S.i - 1, total) / total) * 100);
  return `<div class="prog"><div style="width:${pct}%"></div></div><div class="prog-n">${Math.min(S.i, total)}/${total}</div>`;
}

function showQuestion(item) {
  const { q, chId } = item;
  const ch = chapter(chId);
  S.cur = { ...item, tries: 0, values: q.kind === 'fields' ? q.fields.map(() => '') : [''], active: 0, locked: false };
  const sub = q.fromChapter ? ` · ${q.fromChapter}. ${chapter(`${ch.id.split('-')[0]}-${q.fromChapter}`).title}` : '';
  render(`
    <div class="topbar session">
      <button class="icon" data-act="quit" title="Lopeta">✕</button>
      ${progressHtml()}
      <div class="streak ${S.streak >= 3 ? 'hot' : ''}">🔥 ${S.streak}</div>
    </div>
    <div class="qcard" style="--c:${ch.color}">
      <div class="qch">${ch.n}. ${esc(ch.title)}${esc(sub)}${item.retry ? ' · <b>uusintakierros</b>' : ''}</div>
      <div class="qtext ${q.story ? 'story' : /[a-zåäö]{4,}/i.test(q.text.replace(/<[^>]*>/g, '')) ? 'words' : ''}">${q.text}</div>
      ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      <div class="answer" id="answer"></div>
      <div class="feedback" id="fb" aria-live="polite"></div>
    </div>
    <div id="controls"></div>
  `);
  $app.querySelector('[data-act=quit]').onclick = () => {
    if (S.answered === 0 || S.mode === 'free' || confirm('Lopetetaanko harjoitus?')) screenSummary(true);
  };
  renderAnswer();
}

function renderAnswer() {
  const { q } = S.cur;
  const $a = $app.querySelector('#answer');
  const $c = $app.querySelector('#controls');
  if (q.kind === 'choice') {
    $a.innerHTML = `<div class="choices ${q.compact ? 'compact' : ''} ${q.choices.length > 3 ? 'grid' : ''}">${q.choices.map((c, i) => `<button class="choice" data-i="${i}">${esc(c)}</button>`).join('')}</div>`;
    $a.querySelectorAll('.choice').forEach((b) => b.onclick = () => answerChoice(b));
    $c.innerHTML = '';
    setKeys((e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= q.choices.length) $a.querySelectorAll('.choice')[n - 1].click();
      if (e.key === 'Enter' && S.cur.locked) $app.querySelector('[data-act=next]')?.click();
    });
    return;
  }
  drawFields();
  $c.innerHTML = `
    <div class="keypad">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-k="${d}">${d}</button>`).join('')}
      <button data-k="back" class="k-alt" aria-label="Pyyhi">⌫</button>
      <button data-k="0">0</button>
      <button data-k="ok" class="k-ok">${q.fields?.length > 1 ? '→' : 'OK'}</button>
    </div>`;
  $c.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => press(b.dataset.k));
  setKeys((e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('back');
    else if (e.key === 'Enter') { e.preventDefault(); S.cur.locked ? $app.querySelector('[data-act=next]')?.click() : press('ok'); }
    else if (e.key === 'Tab' || e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); moveField(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); moveField(-1); }
    else return;
  });
}

function drawFields() {
  const { q, values, active } = S.cur;
  const $a = $app.querySelector('#answer');
  const box = (i) => `<button class="field${i === active ? ' active' : ''}" data-f="${i}">${values[i] === '' ? '&nbsp;' : values[i]}</button>`;
  if (q.kind === 'num') $a.innerHTML = `<div class="fields">${box(0)}</div>`;
  else if (q.layout === 'frac') $a.innerHTML = `<div class="fields frac-in">${box(0)}<div class="bar"></div>${box(1)}</div>`;
  else if (q.layout === 'divrem') $a.innerHTML = `<div class="fields">${box(0)}<span class="jj">jj</span>${box(1)}</div>`;
  $a.querySelectorAll('.field').forEach((b) => b.onclick = () => {
    if (S.cur.locked) return;
    S.cur.active = Number(b.dataset.f);
    drawFields();
  });
}

function moveField(d) {
  const n = S.cur.values.length;
  if (n < 2 || S.cur.locked) return;
  S.cur.active = (S.cur.active + d + n) % n;
  drawFields();
}

function press(k) {
  const c = S.cur;
  if (c.locked) return;
  const v = c.values;
  if (k === 'back') v[c.active] = v[c.active].slice(0, -1);
  else if (k === 'ok') {
    // Usean kentän tehtävässä OK siirtää ensin seuraavaan tyhjään kenttään
    const empty = v.findIndex((x) => x === '');
    if (empty < 0) return checkFields();
    if (v.length > 1) { c.active = empty; drawFields(); }
    return;
  } else if (v[c.active].length < 9) {
    v[c.active] = (v[c.active] === '0' ? '' : v[c.active]) + k;
  }
  drawFields();
  if (c.values.length > 1) {
    const okBtn = $app.querySelector('.k-ok');
    if (okBtn) okBtn.textContent = c.values.every((x) => x !== '') ? 'OK' : '→';
  }
}

function checkFields() {
  const c = S.cur;
  const { q } = c;
  const vals = c.values.map(Number);
  let ok;
  if (q.check) ok = q.check(vals);
  else if (q.kind === 'num') ok = vals[0] === q.answer;
  else ok = q.fields.every((f, i) => vals[i] === f.answer);
  afterAnswer(ok, () => { c.values = c.values.map(() => ''); c.active = 0; drawFields(); });
}

function answerChoice(btn) {
  const c = S.cur;
  if (c.locked || btn.disabled) return;
  const val = c.q.choices[Number(btn.dataset.i)];
  const ok = val === c.q.answer;
  btn.classList.add(ok ? 'right' : 'wrong');
  afterAnswer(ok, () => { btn.disabled = true; }, c.q.choices.length >= 3);
}

const PRAISE = ['Oikein!', 'Hienoa!', 'Mahtavaa!', 'Loistavaa!', 'Juuri niin!', 'Huippua!', 'Tosi hyvä!'];

function afterAnswer(ok, resetForRetry, canRetry = true) {
  const c = S.cur;
  const p = profile();
  const $fb = $app.querySelector('#fb');
  c.tries++;
  if (!ok && c.tries === 1 && canRetry) {
    // Ensimmäinen virhe: saa yrittää uudelleen
    $fb.className = 'feedback try';
    $fb.innerHTML = `Melkein! Yritä vielä. ${c.q.hint ? `<div class="hint">💡 ${c.q.hint}</div>` : ''}`;
    $app.querySelector('.qcard').classList.add('shake');
    setTimeout(() => $app.querySelector('.qcard')?.classList.remove('shake'), 450);
    resetForRetry();
    return;
  }
  c.locked = true;
  const firstTry = ok && c.tries === 1;
  // Tilastot: vain uusi kysymys lasketaan (uusinta ei sotke tähtiä kahdesti)
  if (!c.retry) {
    record(p, c.chId, firstTry);
    if (c.q.fromChapter) record(p, `${c.chId.split('-')[0]}-${c.q.fromChapter}`, firstTry);
    S.answered++;
    p.totals.answered++;
    if (firstTry) { S.right++; p.totals.correct++; }
    S.perCh[c.chId] ||= { r: 0, t: 0 };
    S.perCh[c.chId].t++;
    if (firstTry) S.perCh[c.chId].r++;
  }
  if (firstTry) {
    S.streak++;
    S.best = Math.max(S.best, S.streak);
    p.totals.best = Math.max(p.totals.best, S.streak);
  } else S.streak = 0;
  if (!ok && !c.retry) S.retries.push({ chId: c.chId, q: c.q, retry: true, at: S.answered + 3 });
  save();

  if (ok) {
    $fb.className = 'feedback ok';
    $fb.innerHTML = `${pick(PRAISE)} ${S.streak >= 3 ? `🔥 ${S.streak} putkeen!` : '🎉'}${c.tries > 1 ? '<div class="small">Toisella yrityksellä – hyvä!</div>' : ''}`;
    showRight(true);
  } else {
    $fb.className = 'feedback bad';
    $fb.innerHTML = `Oikea vastaus: <b class="ans">${c.q.answerText}</b>${c.q.hint ? `<div class="hint">💡 ${c.q.hint}</div>` : ''}<div class="small">Tämä tulee vielä uudestaan.</div>`;
    showRight(false);
  }
  const $c = $app.querySelector('#controls');
  $c.innerHTML = `<button class="btn primary big" data-act="next">${ok ? 'Seuraava →' : 'Selvä, seuraava →'}</button>`;
  const next = $c.querySelector('[data-act=next]');
  next.onclick = () => { clearTimeout(S.auto); nextQuestion(); };
  if (ok && c.q.kind !== 'choice') setKeys((e) => { if (e.key === 'Enter') { e.preventDefault(); next.click(); } });
  if (ok) S.auto = setTimeout(() => { if (S && S.cur === c) next.click(); }, 1300);
  next.focus({ preventScroll: true });
}

function showRight(ok) {
  const c = S.cur;
  if (c.q.kind === 'choice') {
    $app.querySelectorAll('.choice').forEach((b) => {
      b.disabled = true;
      if (c.q.choices[Number(b.dataset.i)] === c.q.answer) b.classList.add('right');
    });
  } else {
    $app.querySelectorAll('.field').forEach((f) => f.classList.add(ok ? 'right' : 'locked'));
  }
}

// ---------- Yhteenveto ----------
function screenSummary(quit = false) {
  setKeys(null);
  clearTimeout(S?.auto);
  const p = profile();
  const s = S;
  S = null;
  if (!s || s.answered === 0) return screenHome();
  const pct = Math.round((s.right / s.answered) * 100);
  if (s.mode === 'daily' && p.exam && !quit) {
    const today = dateKey();
    const prev = p.exam.done[today];
    p.exam.done[today] = { r: (prev?.r || 0) + s.right, t: (prev?.t || 0) + s.answered };
    save();
  }
  const [emoji, msg] = pct >= 90 ? ['🏆', 'Aivan huippua!'] : pct >= 75 ? ['🌟', 'Tosi hienoa!'] : pct >= 50 ? ['👍', 'Hyvää työtä!'] : ['💪', 'Harjoitus tekee mestarin!'];
  const rows = Object.entries(s.perCh).map(([id, v]) => {
    const ch = chapter(id);
    return `<div class="star-row"><span class="num">${ch.n}</span><span>${esc(ch.title)}</span><span class="small">${v.r}/${v.t}</span><span class="stars">${starStr(stars(p, id))}</span></div>`;
  }).join('');
  const st = examStatus(p);
  render(`
    <div class="summary">
      <div class="big-emoji ${pct >= 75 ? 'pop' : ''}">${emoji}</div>
      <h2>${msg}</h2>
      <div class="score">${s.right} / ${s.answered}</div>
      <p class="muted">oikein ensimmäisellä yrityksellä${s.best >= 3 ? ` · paras putki 🔥 ${s.best}` : ''}</p>
      ${s.mode === 'daily' && st && st.left > 0 && !quit ? `<p class="note">Päivän treeni tehty! Kokeeseen ${st.left} ${st.left === 1 ? 'päivä' : 'päivää'}.</p>` : ''}
    </div>
    <div class="card">${rows}</div>
    <div class="actions">
      ${s.mode === 'free' ? '<button class="btn primary big" data-act="again">Jatka harjoittelua</button>' : ''}
      <button class="btn big" data-act="home">Etusivulle</button>
    </div>
  `);
  if (pct >= 75) confetti();
  $app.querySelector('[data-act=home]').onclick = screenHome;
  const again = $app.querySelector('[data-act=again]');
  if (again) again.onclick = () => startSession('free', s.ids);
}

function confetti() {
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#f6c343', '#e0457b', '#2f6fb3', '#1f9d7a', '#ef8a1f', '#6656c9'];
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%';
    s.style.background = colors[i % colors.length];
    s.style.animationDelay = Math.random() * 0.6 + 's';
    s.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3200);
}

// ================= Käynnistys =================
if (profile()) screenHome();
else screenProfiles();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
