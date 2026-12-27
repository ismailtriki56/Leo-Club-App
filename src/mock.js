// Demo backend: an in-memory stand-in for Supabase with fictional club data.
// Used only by the demo build (VITE_DEMO=1); the real app never loads it.
const KEY = 'leotrack.demo.v7';
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36));
const pad = (n) => String(n).padStart(2, '0');
const ds = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ds(d); };
const leoMonths = () => { const d = new Date(); const y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1; return Array.from({ length: 12 }, (_, i) => { const m = (6 + i) % 12, yy = y + (6 + i >= 12 ? 1 : 0); return yy + '-' + pad(m + 1); }); };

function seed() {
  let s = 11; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const club = { id: uid(), name: 'Leo Club Démo', fee: 20, late_fee: 5, vest_price: 25, vest_price_perso: 30, vest_stock: 40, join_code: 'DEMO24' };
  const coms = [['social', 'Œuvres sociales', 'Social work', 'الأعمال الاجتماعية', '#ff6f9c', 'heart'], ['rh', 'Ressources humaines', 'Human resources', 'الموارد البشرية', '#7ad7ff', 'users'], ['fin', 'Finance et sponsoring', 'Finance & sponsoring', 'المالية والرعاية', '#ffc21a', 'coin'], ['media', 'Média', 'Media', 'الإعلام', '#b89cff', 'cam']]
    .map(([key, fr, en, ar, color, icon], i) => ({ id: uid(), club_id: club.id, key, name_fr: fr, name_en: en, name_ar: ar, color, icon, head_id: null, position: i + 1 }));
  const C = Object.fromEntries(coms.map((c) => [c.key, c]));
  const people = [
    ['Amira Ben Salah', 'president', null], ['Karim Trabelsi', 'vp', null], ['Mariem Gharbi', 'secretary', null], ['Salma Jaziri', 'treasurer', null],
    ['Youssef Ayari', 'member', 'social', true], ['Rania Mejri', 'member', 'social'], ['Aziz Karoui', 'member', 'social'], ['Skander Mansouri', 'member', 'social'],
    ['Ines Hamdi', 'member', 'rh', true], ['Omar Chaabane', 'member', 'rh'], ['Nour Belhadj', 'member', 'fin', true], ['Malek Sassi', 'member', 'fin'],
    ['Eya Dridi', 'member', 'media', true], ['Lina Bouaziz', 'member', 'media'], ['Hamza Jlassi', 'recruit', 'social'], ['Sarra Mabrouk', 'recruit', null]];
  const members = people.map(([name, role, ck, head]) => {
    const m = { id: uid(), club_id: club.id, user_id: null, email: name.split(' ')[0].toLowerCase() + '@demo.leo', name, role, commission_id: ck ? C[ck].id : null, status: 'active', created_at: new Date().toISOString() };
    m.user_id = 'u-' + m.id; if (head) C[ck].head_id = m.id; return m;
  });
  const rel = members.map((_, i) => [0.95, 0.9, 0.92, 0.86, 0.88, 0.7, 0.5, 0.75, 0.84, 0.55, 0.8, 0.62, 0.9, 0.72, 0.6, 0.45][i]);
  const evDefs = [[-75, '17:00', 'meeting', 'rh', 'Réunion de rentrée', 'Local du club'], [-60, '09:00', 'service', 'social', 'Nettoyage de plage', 'Plage de Raoued'], [-46, '10:00', 'fund', 'fin', 'Vente de gâteaux', 'Centre-ville'], [-32, '09:30', 'service', 'social', 'Collecte de sang', 'Centre de transfusion'], [-18, '17:00', 'meeting', 'rh', 'Réunion mensuelle', 'Local du club'], [-6, '10:00', 'service', 'social', 'Collecte de vêtements', 'Local du club'],
    [0, '18:00', 'meeting', 'rh', 'Réunion de bureau', 'Local du club'], [6, '10:00', 'service', 'social', 'Visite au foyer pour enfants', 'Ariana'], [20, '17:00', 'meeting', 'rh', 'Réunion mensuelle', 'Local du club'], [34, '19:00', 'fund', 'media', 'Soirée de gala', 'Hôtel partenaire']];
  const TRE = {
    'Réunion de rentrée': ['Back-to-school meeting', 'اجتماع العودة'], 'Nettoyage de plage': ['Beach clean-up', 'تنظيف الشاطئ'], 'Vente de gâteaux': ['Cake sale', 'بيع الحلويات'],
    'Collecte de sang': ['Blood drive', 'حملة التبرع بالدم'], 'Réunion mensuelle': ['Monthly meeting', 'الاجتماع الشهري'], 'Réunion de bureau': ['Board meeting', 'اجتماع المكتب'],
    'Visite au foyer pour enfants': ['Visit to the children\u2019s home', 'زيارة دار الأطفال'], 'Soirée de gala': ['Gala evening', 'سهرة الحفل'] };
  const OPT = ['Nettoyage de plage', 'Vente de gâteaux', 'Soirée de gala'];
  const events = evDefs.map(([d, time, type, ck, title, place]) => ({ id: uid(), club_id: club.id, title, date: addDays(d), time, place, type, commission_id: C[ck].id, secret: uid(), mandatory: !OPT.includes(title), tr: TRE[title] ? { src: 'fr', en: { title: TRE[title][0] }, ar: { title: TRE[title][1] } } : null }));
  const attendance = [];
  events.filter((e) => e.date < addDays(0)).forEach((e) => members.forEach((m, i) => { const r = rnd(); attendance.push({ event_id: e.id, member_id: m.id, club_id: club.id, status: r < rel[i] ? 'p' : r < rel[i] + 0.12 ? 'e' : 'a' }); }));
  // trimester dues: Sep–Nov, Dec–Feb, Mar–May, Jun–Aug; 20 DT + 5 DT per month late
  const cur = addDays(0).slice(0, 7), mi = (ym) => { const [y, mo] = ym.split('-').map(Number); return y * 12 + mo - 1; }, ym = (i) => Math.floor(i / 12) + '-' + String((i % 12) + 1).padStart(2, '0');
  const y0 = new Date().getMonth() >= 8 ? new Date().getFullYear() : new Date().getFullYear() - 1, tris = [0, 3, 6, 9].map((k) => ym(mi(y0 + '-09') + k)).filter((k) => mi(k) <= mi(cur)), dues = [];
  members[5].joined_on = y0 + '-10-01'; members[3].dues_amount = 10;
  members.forEach((m, n) => tris.forEach((k) => { const start = m.joined_on && mi(m.joined_on.slice(0, 7)) > mi(k) ? mi(m.joined_on.slice(0, 7)) : mi(k); const late = Math.min(Math.floor(rnd() * 3), Math.min(mi(cur), mi(k) + 2) - start); if (rnd() < (k === tris[tris.length - 1] ? 0.45 : 0.8)) { const pay = ym(start + late); dues.push({ member_id: m.id, month: k, club_id: club.id, amount: (m.dues_amount ?? 20) + 5 * late, paid_at: pay + '-0' + (1 + Math.floor(rnd() * 8)) + 'T10:00:00Z' }); } }));
  const tx = [[-80, 500, 'donation', 'Don du Lions Club parrain'], [-70, -360, 'vests', 'Achat de 40 gilets jaunes'], [-61, -45, 'supplies', 'Sacs et gants pour le nettoyage'], [-47, -120, 'supplies', 'Ingrédients de la vente'], [-46, 380, 'fund', 'Recette de la vente de gâteaux'], [-32, -60, 'event', 'Collations pour les donneurs'], [-20, 250, 'donation', 'Sponsor local'], [-7, -80, 'transport', 'Location de minibus'], [-3, -35, 'supplies', 'Impression des affiches']]
    .map(([d, amount, category, label]) => ({ id: uid(), club_id: club.id, date: addDays(d), amount, category, label }));
  const sales = [];
  [[-70, 4, 'M'], [-70, 5, 'S'], [-70, 6, 'L'], [-66, 9, 'L'], [-66, 8, 'S'], [-60, -1, 'XL', 2, 'Lions Club parrain'], [-60, 10, 'M'], [-46, 11, 'M', 1, '', false], [-46, 12, 'S'], [-46, -1, 'L', 3, 'Interact Club'], [-32, 13, 'M'], [-32, 14, 'S'], [-18, -1, 'M', 2, 'Club voisin', false], [-5, 3, 'S', 1, '', false]]
    .forEach(([d, mi, size, qty = 1, name = '', paid = true], i) => { const perso = [1, 4, 10].includes(i); sales.push({ id: uid(), club_id: club.id, date: addDays(d), member_id: mi >= 0 ? members[mi].id : null, buyer_name: name, size, qty, paid, kind: perso ? 'perso' : 'standard', unit_price: perso ? 30 : 25, perso_text: perso ? ['Lina', 'Lions Raoued', 'Omar'][[1, 4, 10].indexOf(i)] : '' }); });
  const T = (ck, mi, d, title, done = false) => ({ id: uid(), club_id: club.id, commission_id: C[ck].id, assignee_id: members[mi].id, title, due: addDays(d), done });
  const tasks = [T('social', 4, 4, 'Préparer les cartons de dons'), T('social', 5, 5, 'Réserver le transport pour la visite'), T('social', 6, -2, 'Trier les vêtements collectés'), T('social', 7, -8, 'Confirmer la date avec le foyer', true),
    T('rh', 8, 3, 'Accueillir les nouveaux membres'), T('rh', 9, 10, 'Sondage de satisfaction'), T('fin', 10, 7, 'Contacter 3 sponsors'), T('fin', 11, 25, 'Billets de la soirée de gala'),
    T('media', 12, -1, 'Publier l’affiche sur Instagram'), T('media', 13, 2, 'Vidéo de la collecte'), T('media', 13, -30, 'Photos de la collecte de sang', true)];
  const ann = [{ id: uid(), club_id: club.id, title: 'Visite au foyer pour enfants', body: 'Rendez-vous au local à 9h30. Apportez vos gilets jaunes !', pinned: true, date: addDays(-1),
      tr: { src: 'fr', en: { title: 'Visit to the children\u2019s home', body: 'Meet at the club room at 9:30. Bring your yellow vests!' }, ar: { title: 'زيارة دار الأطفال', body: 'الموعد في مقر النادي على الساعة 9:30. أحضروا ستراتكم الصفراء!' } } },
    { id: uid(), club_id: club.id, title: 'Ghodwa famma réunion', body: 'Ya jme3a, ghodwa famma réunion fil local m3a 18h. Lezem tjiw lkol, barcha 7ajet bech nahkiw 3lihom.', pinned: false, date: addDays(-2), tr: { src: 'tn' } },
    { id: uid(), club_id: club.id, title: 'Cotisation du trimestre', body: 'Merci de régler la cotisation auprès de la trésorière avant la fin du mois.', pinned: false, date: addDays(-4),
      tr: { src: 'fr', en: { title: 'Trimester dues', body: 'Please pay your dues to the treasurer before the end of the month.' }, ar: { title: 'اشتراك الثلاثية', body: 'يرجى دفع الاشتراك لأمينة المال قبل نهاية الشهر.' } } },
    { id: uid(), club_id: club.id, title: 'Bravo pour la collecte de sang !', body: 'Merci à tous les bénévoles présents.', pinned: false, date: addDays(-30) }];
  // fictional demo phone numbers for the board
  members.slice(0, 5).forEach((x, k) => { x.phone = '20 000 00' + (k + 1); });
  const up = events.find((e) => e.date > addDays(0));
  const absences = up ? [{ id: uid(), club_id: club.id, event_id: up.id, member_id: members[6].id, reason: 'J’ai un examen à la faculté ce jour-là.', status: 'pending', reply: '', created_at: new Date().toISOString() }] : [];
  const event_votes = [];
  events.filter((e) => e.date >= addDays(0)).forEach((e, k) => members.forEach((x, i) => { if (i === 5) return; const r = rnd(); if (r < 0.75 - k * 0.12) event_votes.push({ event_id: e.id, member_id: x.id, club_id: club.id, going: r > 0.14 }); }));
  absences.forEach((a) => { const v = event_votes.find((x) => x.event_id === a.event_id && x.member_id === a.member_id); if (v) v.going = false; else event_votes.push({ event_id: a.event_id, member_id: a.member_id, club_id: club.id, going: false }); });
  return { event_votes, clubs: [club], commissions: coms, members, events, attendance, dues, transactions: tx, vest_sales: sales, tasks, announcements: ann, absences };
}

let DB = null;
const load = () => { try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!DB || !DB.clubs || !DB.absences || !DB.event_votes) { DB = seed(); save(); } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { } };
export function resetDemo() { DB = seed(); save(); }
load();

let me = null; const listeners = [];
const meRow = () => DB.members.find((m) => m.id === me);
const isHeadM = () => DB.commissions.some((c) => c.head_id === me);
const isHR = () => { const m = meRow(); return !!m && (m.is_admin || ['president', 'hr_deputy'].includes(m.role) || DB.commissions.some((c) => c.key === 'rh' && c.head_id === me)); };
const BUREAU = ['president', 'vp', 'secretary', 'treasurer', 'treasurer_deputy', 'hr_deputy'];
const has = (...r) => { const m = meRow(); return !!m && (m.is_admin || r.includes(m.role) || (BUREAU.includes(m.role) || isHeadM()) && r.some((x) => BUREAU.includes(x) || x === 'officer')); };
const today = () => addDays(0);
const setVote = (eid, mid, going) => { DB.event_votes = DB.event_votes.filter((v) => !(v.event_id === eid && v.member_id === mid)); if (going != null) DB.event_votes.push({ event_id: eid, member_id: mid, club_id: DB.clubs[0].id, going }); };
const err = (message) => ({ data: null, error: { message } });
const ok = (data) => ({ data, error: null });

function visible(table, rows) {
  const m = meRow(); if (!m) return [];
  if (table === 'attendance' && !has('president', 'vp', 'secretary', 'hr_deputy', 'officer')) return rows.filter((r) => r.member_id === m.id);
  if (table === 'dues' && !has('president', 'treasurer', 'treasurer_deputy')) return rows.filter((r) => r.member_id === m.id);
  const bureau = m.is_admin || BUREAU.includes(m.role) || isHeadM();
  if (table === 'tasks' && !bureau) return rows.filter((r) => !r.commission_id || r.commission_id === m.commission_id || r.assignee_id === m.id);
  if (table === 'absences' && !isHR()) return rows.filter((r) => r.member_id === m.id);
  if (table === 'transactions' && !has('president', 'treasurer', 'treasurer_deputy')) return [];
  if (table === 'vest_sales' && !has('president', 'treasurer', 'treasurer_deputy')) return rows.filter((r) => r.member_id === m.id);
  return rows;
}
const ROLE_ONE = ['president', 'vp', 'secretary', 'treasurer', 'treasurer_deputy', 'hr_deputy'];
function checkMember(row, id) {
  if (ROLE_ONE.includes(row.role) && DB.members.some((x) => x.id !== id && x.role === row.role)) return 'members_one_per_role';
  return null;
}

class Query {
  constructor(t) { this.t = t; this.f = []; this.op = 'select'; this.val = null; this.ord = null; this.one = false; }
  select() { return this; }
  order(c, o) { this.ord = [c, !(o && o.ascending === false)]; return this; }
  eq(c, v) { this.f.push([c, v]); return this; }
  single() { this.one = true; return this; }
  insert(v) { this.op = 'insert'; this.val = v; return this; }
  update(v) { this.op = 'update'; this.val = v; return this; }
  delete() { this.op = 'delete'; return this; }
  upsert(v) { this.op = 'upsert'; this.val = v; return this; }
  match(r) { return this.f.every(([c, v]) => r[c] === v); }
  then(res, rej) { return Promise.resolve().then(() => this.run()).then(res, rej); }
  run() {
    const t = this.t, tbl = DB[t];
    if (!tbl) return err('Unknown table');
    if (this.op === 'select') {
      let rows = visible(t, tbl.filter((r) => this.match(r)));
      if (this.ord) { const [c, asc] = this.ord; rows = [...rows].sort((a, b) => (String(a[c]) < String(b[c]) ? -1 : String(a[c]) > String(b[c]) ? 1 : 0) * (asc ? 1 : -1)); }
      return ok(this.one ? rows[0] || null : rows.map((r) => ({ ...r })));
    }
    if (this.op === 'insert' || this.op === 'upsert') {
      const list = Array.isArray(this.val) ? this.val : [this.val];
      for (const v of list) {
        const row = { ...v };
        if (t !== 'attendance' && t !== 'dues' && !row.id) row.id = uid();
        if (t === 'dues' && !row.paid_at) row.paid_at = new Date().toISOString();
        if (['transactions', 'vest_sales', 'tasks', 'announcements'].includes(t) && !row.date && t !== 'tasks') row.date = today();
        if (t === 'members') { row.status = row.status || 'active'; const e = checkMember(row, row.id); if (e) return err(e); }
        if (t === 'events') row.secret = uid();
        if (t === 'attendance') { const i = tbl.findIndex((r) => r.event_id === row.event_id && r.member_id === row.member_id); if (i >= 0) { tbl[i] = { ...tbl[i], ...row }; continue; } }
        tbl.push(row);
      }
      save(); return ok(null);
    }
    if (this.op === 'update') {
      for (const r of tbl.filter((x) => this.match(x))) {
        if (t === 'members') { const e = checkMember({ ...r, ...this.val }, r.id); if (e) return err(e); }
        Object.assign(r, this.val);
      }
      save(); return ok(null);
    }
    if (this.op === 'delete') {
      const gone = tbl.filter((x) => this.match(x)).map((x) => x.id);
      if (t === 'absences') tbl.filter((x) => this.match(x)).forEach((x) => setVote(x.event_id, x.member_id, null));
      DB[t] = tbl.filter((x) => !this.match(x));
      if (t === 'members') DB.commissions.forEach((c) => { if (gone.includes(c.head_id)) c.head_id = null; });
      save(); return ok(null);
    }
  }
}

const slot = () => Math.floor(Date.now() / 30000);
const codeFor = (eid, s) => { const ev = DB.events.find((e) => e.id === eid); let h = 2166136261; for (const ch of (ev ? ev.secret : eid) + ':' + s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return String((h >>> 0) % 10000).padStart(4, '0'); };

const RPC = {
  claim_membership: () => ok(meRow() ? { ...meRow() } : null),
  attendance_summary: () => { const by = {}; DB.attendance.forEach((a) => { const r = (by[a.event_id] = by[a.event_id] || { event_id: a.event_id, p: 0, e: 0, a: 0 }); r[a.status]++; }); return ok(Object.values(by)); },
  commission_rates: () => { const by = {}; DB.attendance.forEach((a) => { const m = DB.members.find((x) => x.id === a.member_id); if (!m || !m.commission_id) return; const r = (by[m.commission_id] = by[m.commission_id] || { commission_id: m.commission_id, p: 0, n: 0 }); r.n++; if (a.status === 'p') r.p++; }); return ok(Object.values(by)); },
  current_checkin_code: ({ eid }) => has('president', 'vp', 'secretary', 'officer') ? ok({ code: codeFor(eid, slot()), seconds_left: 30 - (Math.floor(Date.now() / 1000) % 30) }) : err('Not allowed'),
  checkin: ({ eid, code }) => { const ev = DB.events.find((e) => e.id === eid); if (!ev || ev.date !== today()) return ok(false); if (code !== codeFor(eid, slot()) && code !== codeFor(eid, slot() - 1)) return ok(false); const i = DB.attendance.findIndex((a) => a.event_id === eid && a.member_id === me); const row = { event_id: eid, member_id: me, club_id: ev.club_id, status: 'p' }; if (i >= 0) DB.attendance[i] = row; else DB.attendance.push(row); setVote(eid, me, true); save(); return ok(true); },
  add_vest_stock: ({ n }) => { if (!has('president', 'treasurer')) return err('Not allowed'); DB.clubs[0].vest_stock += n; save(); return ok(null); },
  move_member: ({ mid, cid }) => { const m = DB.members.find((x) => x.id === mid); if (!m) return err('Unknown member'); m.commission_id = cid; DB.commissions.forEach((c) => { if (c.head_id === mid && c.id !== cid) c.head_id = null; }); save(); return ok(null); },
  choose_commission: ({ cid }) => { const m = meRow(); if (m.commission_id) return err('Already in a commission'); m.commission_id = cid; save(); return ok(null); },
  vote_event: ({ eid, is_going }) => { const ev = DB.events.find((e) => e.id === eid); if (!ev || ev.date < today()) return err('VOTE_CLOSED'); if (is_going) { DB.absences = DB.absences.filter((a) => !(a.event_id === eid && a.member_id === me)); setVote(eid, me, true); save(); return ok(null); } if (ev.mandatory !== false && !DB.absences.some((a) => a.event_id === eid && a.member_id === me)) return err('REASON_REQUIRED'); return ev.mandatory === false ? RPC.request_absence({ eid, why: '' }) : ok(null); },
  test_push: () => ok(null),
  set_email_notif: ({ is_on }) => { meRow().email_notif = is_on; save(); return ok(null); },
  request_absence: (a) => { const r = RPC._absence(a); if (!r.error) { setVote(a.eid, me, false); save(); } return r; },
  _absence: ({ eid, why }) => { const ev = DB.events.find((e) => e.id === eid); if (ev && ev.mandatory === false) { DB.absences = DB.absences.filter((a) => !(a.event_id === eid && a.member_id === me)); DB.absences.push({ id: uid(), club_id: ev.club_id, event_id: eid, member_id: me, reason: (why || '').trim(), status: 'accepted', reply: '', created_at: new Date().toISOString() }); save(); return ok(null); } if (!why || why.trim().length < 5) return err('REASON_REQUIRED'); const i = DB.absences.findIndex((a) => a.event_id === eid && a.member_id === me); const row = { id: i >= 0 ? DB.absences[i].id : uid(), club_id: ev.club_id, event_id: eid, member_id: me, reason: why.trim(), status: 'pending', reply: '', created_at: new Date().toISOString() }; if (i >= 0) { if (DB.absences[i].status !== 'pending') return ok(null); DB.absences[i] = row; } else DB.absences.push(row); save(); return ok(null); },
  review_absence: ({ aid, accept, answer }) => { if (!isHR()) return err('Not allowed'); const a = DB.absences.find((x) => x.id === aid); if (!a) return err('Unknown request'); a.status = accept ? 'accepted' : 'rejected'; a.reply = answer || ''; const i = DB.attendance.findIndex((x) => x.event_id === a.event_id && x.member_id === a.member_id); const row = { event_id: a.event_id, member_id: a.member_id, club_id: a.club_id, status: accept ? 'e' : 'a' }; if (i >= 0) DB.attendance[i] = row; else DB.attendance.push(row); save(); return ok(null); },
  set_member_dues: ({ mid, joined, amount }) => { if (!has('president', 'treasurer', 'treasurer_deputy')) return err('NOT_ALLOWED'); const x = DB.members.find((r) => r.id === mid); if (!x) return err('NOT_FOUND'); x.joined_on = joined; x.dues_amount = amount; save(); return ok(null); },
  save_push_sub: () => ok(null),
  remove_push_sub: () => ok(null),
  set_member_phone: ({ mid, ph }) => { const me_ = meRow(); if (mid !== me && !(me_.is_admin || BUREAU.includes(me_.role) || isHeadM())) return err('NOT_ALLOWED'); const x = DB.members.find((r) => r.id === mid); if (!x) return err('NOT_FOUND'); x.phone = (ph || '').trim(); save(); return ok(null); },
  my_pending_club: () => ok(null), cancel_pending: () => ok(null),
  club_lookup: () => err('Demo'), join_or_create_club: () => err('Demo')
};

export function createMock() {
  const sb = {
    from: (t) => new Query(t),
    rpc: (name, args) => Promise.resolve().then(() => (RPC[name] ? RPC[name](args || {}) : err('Unknown function ' + name))),
    channel: () => { const ch = { on: () => ch, subscribe: () => ch }; return ch; },
    removeChannel: () => { }, removeAllChannels: () => { },
    auth: {
      getSession: () => Promise.resolve({ data: { session: me ? { user: { email: meRow().email } } : null } }),
      onAuthStateChange: (cb) => { listeners.push(cb); return { data: { subscription: { unsubscribe() { } } } }; },
      signOut: () => { me = null; listeners.forEach((cb) => cb('SIGNED_OUT', null)); return Promise.resolve({ error: null }); },
      signInWithOtp: () => Promise.resolve({ error: null }),
      verifyOtp: () => Promise.resolve({ error: { message: 'demo' } })
    }
  };
  return sb;
}
// Demo sign-in: become one of the fictional members
export function demoSignIn(memberId) { me = memberId; listeners.forEach((cb) => cb('SIGNED_IN', { user: { email: meRow().email } })); }
export function demoPeople() {
  const heads = Object.fromEntries(DB.commissions.filter((c) => c.head_id).map((c) => [c.head_id, c]));
  const pick = (role) => DB.members.find((m) => m.role === role);
  const out = ['president', 'vp', 'secretary', 'treasurer'].map((r) => pick(r)).filter(Boolean).map((m) => ({ m, role: m.role }));
  const head = DB.members.find((m) => heads[m.id]); if (head) out.push({ m: head, role: 'head', com: heads[head.id] });
  const mem = DB.members.find((m) => m.role === 'member' && !heads[m.id]); if (mem) out.push({ m: mem, role: 'member' });
  const rec = DB.members.find((m) => m.role === 'recruit'); if (rec) out.push({ m: rec, role: 'recruit' });
  return out.map(({ m, role, com }) => ({ id: m.id, name: m.name, role, com: com ? com.name_fr : '' }));
}
