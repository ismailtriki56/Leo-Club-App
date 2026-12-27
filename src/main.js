import { makeTr } from './translate.js';
import { createClient } from '@supabase/supabase-js';
import qrcode from 'qrcode-generator';
import jsQR from 'jsqr';
import { T } from './i18n.js';
import { createMock, demoSignIn, demoPeople, resetDemo } from './mock.js';

const SB_URL = import.meta.env.VITE_SUPABASE_URL;
const SB_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const DEMO = !!import.meta.env.VITE_DEMO;
const sb = DEMO ? createMock() : createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

/* ---------------- icons ---------------- */
const P = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const I = {
  home: `<svg viewBox="0 0 24 24" ${P}><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>`,
  events: `<svg viewBox="0 0 24 24" ${P}><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>`,
  coms: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="7.5" r="3.5"/><circle cx="16.5" cy="12" r="3.5"/><circle cx="12" cy="16.5" r="3.5"/><circle cx="7.5" cy="12" r="3.5"/></svg>`,
  stats: `<svg viewBox="0 0 24 24" ${P}><path d="M4 20V12M10 20V5M16 20v-9M22 20H2"/></svg>`,
  dues: `<svg viewBox="0 0 24 24" ${P}><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/></svg>`,
  vests: `<svg viewBox="0 0 24 24" ${P}><path d="M8 3h3l1 5 1-5h3l4 5v12h-6V12l-2 3-2-3v8H4V8z"/><path d="M4 15h16"/></svg>`,
  budget: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1.4-1.3-2-3-2s-3 .8-3 2.2c0 3 6 1.6 6 4.6 0 1.4-1.3 2.2-3 2.2s-3-.7-3-2"/></svg>`,
  board: `<svg viewBox="0 0 24 24" ${P}><path d="M4 10v4l11 5V5L4 10z"/><path d="M15 9a3 3 0 010 6M7 15l1 5h3"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" ${P} stroke-width="2.6"><path d="M12 5v14M5 12h14"/></svg>`,
  x: `<svg viewBox="0 0 24 24" ${P}><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  ok: `<svg viewBox="0 0 24 24" ${P} stroke-width="3"><path d="M5 12l5 5 9-10"/></svg>`,
  minus: `<svg viewBox="0 0 24 24" ${P} stroke-width="3"><path d="M6 12h12"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" ${P}><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>`,
  cal: `<svg viewBox="0 0 24 24" ${P}><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" ${P}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>`,
  users: `<svg viewBox="0 0 24 24" ${P}><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17 14.5c2.3 0 4 1.5 4.5 4"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" ${P}><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>`,
  search: `<svg viewBox="0 0 24 24" ${P}><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" ${P}><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/></svg>`,
  box: `<svg viewBox="0 0 24 24" ${P}><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" ${P}><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>`,
  out: `<svg viewBox="0 0 24 24" ${P}><path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 16l-4-4 4-4M6 12h10"/></svg>`,
  crown: `<svg viewBox="0 0 24 24" ${P}><path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" ${P}><path d="M12 20s-8-4.6-8-10.2A4.3 4.3 0 0112 7a4.3 4.3 0 018 2.8C20 15.4 12 20 12 20z"/></svg>`,
  coin: `<svg viewBox="0 0 24 24" ${P}><ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/></svg>`,
  cam: `<svg viewBox="0 0 24 24" ${P}><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>`,
  scan: `<svg viewBox="0 0 24 24" ${P}><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M4 12h16"/></svg>`,
  gear: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>`
};
const LOGO = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#ffc21a"/><g fill="#6e0f2c" fill-opacity=".82"><circle cx="20" cy="13.5" r="7"/><circle cx="26.5" cy="20" r="7"/><circle cx="20" cy="26.5" r="7"/><circle cx="13.5" cy="20" r="7"/></g><circle cx="20" cy="20" r="3.2" fill="#ffd75a"/></svg>`;

/* ---------------- roles ---------------- */
const ALLV = ['home', 'events', 'coms', 'stats', 'dues', 'vests', 'budget', 'board'];
const ACCESS = { president: ALLV, vp: ['home', 'events', 'coms', 'stats', 'board'], secretary: ['home', 'events', 'coms', 'stats', 'board'], hr_deputy: ['home', 'events', 'coms', 'stats', 'board'], bureau: ALLV, recruit: ['home', 'events', 'coms', 'board'], treasurer: ['home', 'events', 'coms', 'dues', 'vests', 'budget', 'board'], treasurer_deputy: ['home', 'events', 'coms', 'dues', 'vests', 'budget', 'board'], member: ['home', 'events', 'coms', 'board'] };
const PERM = { president: ['events', 'att', 'members', 'coms', 'dues', 'budget', 'board', 'vests', 'club'], vp: ['events', 'att', 'members', 'coms', 'board'], secretary: ['events', 'att', 'members', 'board'], treasurer: ['dues', 'budget', 'board', 'vests', 'club'], treasurer_deputy: ['dues', 'budget', 'board', 'vests', 'club'], hr_deputy: ['members', 'board'], bureau: ['events', 'att', 'members', 'coms', 'dues', 'budget', 'board', 'vests', 'club'], recruit: [], member: [] };
const SIZES = ['S', 'M', 'L', 'XL'];

/* ---------------- state ---------------- */
const UI = { orig: {}, pollOpen: {}, push: null, lang: 'fr', view: 'home', q: '', taskF: 'mine', duesT: null, bTab: 'ann', login: { step: 1, email: '', err: '', busy: false } };
try { const u = JSON.parse(localStorage.getItem('leotrack.ui')); if (u) Object.assign(UI, { lang: u.lang || 'fr', taskF: u.taskF || 'mine', bTab: u.bTab || 'ann' }); } catch (e) { }
const saveUI = () => { try { localStorage.setItem('leotrack.ui', JSON.stringify({ lang: UI.lang, taskF: UI.taskF, bTab: UI.bTab })); } catch (e) { } };
let session = null, ME = null, S = null, phase = 'boot', pendingCheckin = null, pendingClub = '', pollTimer = null;
const JOIN_KEY = 'leotrack.join';
const savedJoin = () => { try { return localStorage.getItem(JOIN_KEY) || ''; } catch (e) { return ''; } };

/* ---------------- helpers ---------------- */
const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = (k, v = {}) => (T[UI.lang][k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const tr = (v) => (v && typeof v === 'object' ? v[UI.lang] || v.en : v);
const loc = () => (UI.lang === 'ar' ? 'ar-TN-u-nu-latn' : UI.lang === 'fr' ? 'fr-FR' : 'en-GB');
const pd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const ds = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => ds(new Date());
const fd = (s, o) => new Intl.DateTimeFormat(loc(), o || { day: 'numeric', month: 'short' }).format(pd(s));
const mN = (ym) => new Intl.DateTimeFormat(loc(), { month: 'long' }).format(pd(ym + '-01'));
const mS = (ym) => new Intl.DateTimeFormat(loc(), { month: 'short' }).format(pd(ym + '-01')).replace('.', '');
const money = (n) => new Intl.NumberFormat(loc(), { maximumFractionDigits: 3, useGrouping: UI.lang !== 'ar' }).format(n) + ' ' + t('cur');
const MONTHS = (() => { const d = new Date(); const y = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1; return Array.from({ length: 12 }, (_, i) => { const m = (6 + i) % 12, yy = y + (6 + i >= 12 ? 1 : 0); return yy + '-' + String(m + 1).padStart(2, '0'); }); })();
const mem = (id) => S.members.find((m) => m.id === id);
const me = () => ME;
// an app admin (is_admin) gets every right, whatever their club role
// commission officers are part of the bureau: they get the 'officer' rights
const isHead = () => !!(S && S.coms.some((c) => c.head === ME.id));
// the bureau (president, VP, secretary, treasurer, both deputies, commission officers) all share the same rights
const BUREAU_ROLES = ['president', 'vp', 'secretary', 'treasurer', 'treasurer_deputy', 'hr_deputy'];
const inBureau = (m) => !!m && (m.is_admin || BUREAU_ROLES.includes(m.role) || !!(S && S.coms.some((c) => c.head === m.id)));
// translated text for the reader's language (stored when posted); Tunisian / unknown texts stay as written
const trOf = (o) => (o && o.tr && o.tr.src && o.tr.src !== 'tn' && o.tr.src !== UI.lang && o.tr[UI.lang] ? o.tr[UI.lang] : null);
const T_ = (o, f) => { const x = !UI.orig[o.id] && trOf(o); return (x && x[f]) || o[f]; };
const trNote = (o) => (trOf(o) ? `<button type="button" data-act="orig" data-id="${o.id}" style="background:none;border:0;padding:0;margin-top:8px;color:var(--mut);font:inherit;font-size:12.5px;text-decoration:underline;cursor:pointer">${esc(t(UI.orig[o.id] ? 'showTr' : 'translated'))}</button>` : '');
const isPres = () => ME.is_admin || ME.role === 'president';
// absence excuses are reviewed by Human Resources (HR officer, HR deputy) with the president / app admin as backup
const isHR = () => isPres() || ME.role === 'hr_deputy' || !!(S && S.coms.some((c) => c.key === 'rh' && c.head === ME.id));
const myAbs = (eid) => S.abs.find((a) => a.ev === eid && a.who === ME.id);
const absToReview = () => (isHR() ? S.abs.filter((a) => a.status === 'pending') : []);
const role = () => (isPres() ? 'president' : inBureau(ME) ? 'bureau' : ME.role);
const can = (a) => PERM[role()].includes(a);
const sees = (v) => v === 'me' || ACCESS[role()].includes(v);
const com = (id) => S.coms.find((c) => c.id === id);
const headOf = (mid) => S.coms.find((c) => c.head === mid);
const canCom = (cid) => can('coms') || ((headOf(ME.id) || {}).id === cid && !!cid);
const roleLbl = (m) => (m.role !== 'member' ? t('r_' + m.role) : headOf(m.id) ? t('r_head') + ' · ' + tr(headOf(m.id).name) : t('r_member')) + (m.is_admin ? ' · ' + t('adminTag') : '');
const ini = (n) => String(n).trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const first = (n) => String(n).split(' ')[0];
const daysTo = (s) => Math.round((pd(s) - pd(today())) / 864e5);
const curM = () => { const m = today().slice(0, 7); return m < MONTHS[0] ? MONTHS[0] : m > MONTHS[11] ? MONTHS[11] : m; };
const upEv = () => S.events.filter((e) => e.date >= today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
const evCount = (e) => S.sum[e.id] || { p: 0, e: 0, a: 0, n: 0 };
const doneEv = () => S.events.filter((e) => evCount(e).n).sort((a, b) => a.date.localeCompare(b.date));
function mst(id) { const r = { p: 0, e: 0, a: 0 }; S.events.forEach((e) => { const v = e.att[id]; if (v && (e.mandatory || v === 'p')) r[v]++; }); r.n = r.p + r.e + r.a; r.rate = r.n ? Math.round((r.p / r.n) * 100) : null; return r; }
function clubRate() { let p = 0, n = 0; doneEv().filter((e) => e.mandatory).forEach((e) => { const c = evCount(e); p += c.p; n += c.n; }); return n ? Math.round((p / n) * 100) : 0; }
const FEE = () => Number(S.club.fee) || 0;
/* ---- cotisation per trimester: Sep–Nov, Dec–Feb, Mar–May, Jun–Aug; +late fee for each month late ---- */
const mi = (ym) => { const [y, m] = ym.split('-').map(Number); return y * 12 + m - 1; };
const ymOf = (i) => Math.floor(i / 12) + '-' + String((i % 12) + 1).padStart(2, '0');
const TRIS = (() => { const d = new Date(); const y = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1; const s0 = mi(y + '-09'); return [0, 3, 6, 9].map((k) => ymOf(s0 + k)); })();
const triEnd = (k) => ymOf(mi(k) + 2);
const nowI = () => mi(today().slice(0, 7));
const curT = () => [...TRIS].reverse().find((k) => mi(k) <= nowI()) || TRIS[0];
const triLbl = (k) => mS(k) + ' – ' + mS(triEnd(k));
const LATE = () => Number(S.club.late_fee) || 0;
const baseOf = (m) => (m.dues_amount != null ? m.dues_amount : FEE());
function dueInfo(m, k) {
  const p = S.dues[m.id] && S.dues[m.id][k]; if (p) return { st: 'paid', amt: p.amount, at: p.at };
  const j = m.joined ? mi(m.joined.slice(0, 7)) : null;
  if (j != null && j > mi(triEnd(k))) return { st: 'na' };
  const base = baseOf(m); if (!base) return { st: 'free', amt: 0 };
  const start = j != null && j > mi(k) ? j : mi(k);
  if (nowI() < start) return { st: 'future', amt: base, late: 0, base };
  // late fee grows each month of the trimester and stops at its last month (20 → 25 → 30)
  const late = Math.min(nowI(), mi(triEnd(k))) - start; return { st: 'due', amt: base + late * LATE(), late, base };
}
const paidIn = (k) => S.members.filter((m) => S.dues[m.id] && S.dues[m.id][k]).length;
const expIn = (k) => S.members.filter((m) => !['na', 'free'].includes(dueInfo(m, k).st)).length;
const duesTotal = () => S.duesList.reduce((a, d) => a + d.amount, 0);
const owedIn = (k) => S.members.reduce((b, m) => { const d = dueInfo(m, k); return b + (d.st === 'due' ? d.amt : 0); }, 0);
const vSold = () => S.vest.sales.reduce((a, x) => a + x.qty, 0);
const vPaid = () => S.vest.sales.filter((x) => x.paid).reduce((a, x) => a + x.qty * x.unit, 0);
const vOwed = () => S.vest.sales.filter((x) => !x.paid).reduce((a, x) => a + x.qty * x.unit, 0);
function fin() { const inc = S.tx.filter((x) => x.amount > 0).reduce((a, x) => a + x.amount, 0) + duesTotal() + vPaid(); const out = S.tx.filter((x) => x.amount < 0).reduce((a, x) => a - x.amount, 0); return { inc, out, bal: inc - out }; }
const buyerName = (x) => (x.who ? (mem(x.who) || { name: '?' }).name : x.name);
const comMembers = (cid) => S.members.filter((m) => m.com === cid);

let tmr, undoFn = null;
function toast(msg, undo) { $('#toastMsg').textContent = msg; const u = $('#undo'); u.textContent = t('undo'); u.style.display = undo ? '' : 'none'; undoFn = undo || null; $('#toast').classList.add('open'); clearTimeout(tmr); tmr = setTimeout(() => $('#toast').classList.remove('open'), 4500); }
function copyText(txt, msg) { const fb = () => modal(`<div class="f"><textarea rows="6" readonly>${esc(txt)}</textarea></div><div class="acts"><button class="btn" data-act="close" type="button">${esc(t('close'))}</button></div>`); try { navigator.clipboard.writeText(txt).then(() => toast(msg), fb); } catch (e) { fb(); } }
function modal(h) { delete $('#sheet').dataset.ev; $('#sheet').innerHTML = h; $('#ov').classList.add('open'); const f = $('#sheet').querySelector('input:not([type=radio]),select,textarea,button'); f && f.focus(); }
function closeModal() { $('#ov').classList.remove('open'); clearInterval(qrTimer); stopScan(); }
const ERRMAP = [['VOTE_CLOSED', 'voteClosed'], ['REASON_REQUIRED', 'reasonReq'], ['EMAIL_IN_CLUB', 'emailInClub'], ['members_one_per_role', 'roleTaken'], ['ROLE_TAKEN', 'roleTaken'], ['HEAD_TAKEN', 'headTaken'], ['commissions_one_head', 'headTaken'], ['HEAD_NOT_IN_COMMISSION', 'headNotIn'], ['CLUB_NOT_FOUND', 'clubNotFound'], ['UNKNOWN_CODE', 'badClubCode'], ['Unknown club code', 'badClubCode'], ['ALREADY_IN_CLUB', 'alreadyIn'], ['Only the president', 'onlyPres'], ['cannot change your own role', 'ownRole']];
const errMsg = (e) => { const m = e && e.message ? e.message : String(e); const hit = ERRMAP.find(([k]) => m.includes(k)); return hit ? t(hit[1]) : m; };

/* ---------------- data ---------------- */
async function q(p) { const { data, error } = await p; if (error) throw error; return data; }
async function load() {
  const cid = ME.club_id;
  const [club, coms, members, events, att, dues, tx, sales, tasks, ann, sum, rates, abs, votes] = await Promise.all([
    q(sb.from('clubs').select('*').eq('id', cid).single()),
    q(sb.from('commissions').select('*').order('position')),
    q(sb.from('members').select('id,name,email,role,commission_id,user_id,status,is_admin,joined_on,dues_amount,phone,email_notif').order('name')),
    q(sb.from('events').select('*').order('date')),
    q(sb.from('attendance').select('event_id,member_id,status')),
    q(sb.from('dues').select('member_id,month,amount,paid_at')),
    q(sb.from('transactions').select('*').order('date', { ascending: false })),
    q(sb.from('vest_sales').select('*').order('date', { ascending: false })),
    q(sb.from('tasks').select('*')),
    q(sb.from('announcements').select('*').order('date', { ascending: false })),
    q(sb.rpc('attendance_summary')),
    q(sb.rpc('commission_rates')),
    q(sb.from('absences').select('*').order('created_at', { ascending: false })),
    q(sb.from('event_votes').select('event_id,member_id,going'))
  ]);
  const evs = events.map((e) => ({ id: e.id, date: e.date, time: e.time, type: e.type, com: e.commission_id, title: e.title, place: e.place, mandatory: e.mandatory !== false, tr: e.tr || null, att: {}, votes: {} }));
  const byId = Object.fromEntries(evs.map((e) => [e.id, e]));
  att.forEach((a) => { if (byId[a.event_id]) byId[a.event_id].att[a.member_id] = a.status; });
  votes.forEach((v) => { if (byId[v.event_id]) byId[v.event_id].votes[v.member_id] = v.going; });
  const D = {}, DL = dues.map((d) => ({ who: d.member_id, k: d.month, amount: d.amount != null ? Number(d.amount) : Number(club.fee) || 0, at: (d.paid_at || '').slice(0, 10) })); DL.forEach((d) => { (D[d.who] = D[d.who] || {})[d.k] = d; });
  S = {
    club,
    coms: coms.map((c) => ({ id: c.id, key: c.key, icon: c.icon, color: c.color, head: c.head_id, name: { fr: c.name_fr, en: c.name_en, ar: c.name_ar } })),
    members: members.filter((m) => m.status !== 'pending').map((m) => ({ id: m.id, name: m.name, email: m.email, role: m.role, com: m.commission_id, phone: m.phone || '', mail: m.email_notif !== false, linked: !!m.user_id, is_admin: !!m.is_admin, joined: m.joined_on || null, dues_amount: m.dues_amount == null ? null : Number(m.dues_amount) })),
    pending: members.filter((m) => m.status === 'pending').map((m) => ({ id: m.id, name: m.name, email: m.email, role: m.role, com: m.commission_id })),
    events: evs,
    sum: Object.fromEntries(sum.map((s) => [s.event_id, { p: s.p, e: s.e, a: s.a, n: s.p + s.e + s.a }])),
    rates: Object.fromEntries(rates.map((r) => [r.commission_id, r])),
    dues: D,
    duesList: DL,
    tx: tx.map((x) => ({ id: x.id, date: x.date, amount: Number(x.amount), cat: x.category, label: x.label, raw: x })),
    ann: ann.map((a) => ({ id: a.id, date: a.date, pin: a.pinned, title: a.title, body: a.body, tr: a.tr || null, raw: a })),
    abs: abs.map((a) => ({ id: a.id, ev: a.event_id, who: a.member_id, reason: a.reason, status: a.status, reply: a.reply, at: a.created_at })),
    tasks: tasks.map((k) => ({ id: k.id, who: k.assignee_id, com: k.commission_id, due: k.due, done: k.done, text: k.title, raw: k })),
    vest: { price: Number(club.vest_price), pricePerso: club.vest_price_perso != null ? Number(club.vest_price_perso) : 30, stock: club.vest_stock, sales: sales.map((x) => ({ id: x.id, date: x.date, who: x.member_id, name: x.buyer_name, size: x.size, qty: x.qty, paid: x.paid, kind: x.kind || 'standard', text: x.perso_text || '', unit: x.unit_price != null ? Number(x.unit_price) : x.kind === 'perso' ? (club.vest_price_perso != null ? Number(club.vest_price_perso) : 30) : Number(club.vest_price), raw: x })) }
  };
  lastLoad = Date.now();
  const meRow = S.members.find((m) => m.id === ME.id);
  if (meRow) ME = { ...ME, ...meRow, commission_id: meRow.com };
  ME.com = ME.commission_id;
}
/* ---------------- live updates ---------------- */
let live = null, liveTimer = null, lastLoad = 0;
function busyTyping() { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT'); }
async function refresh() {
  if (phase !== 'app') return;
  const openEv = $('#ov').classList.contains('open') ? $('#sheet').dataset.ev : null;
  if (busyTyping() || ($('#ov').classList.contains('open') && !openEv)) { clearTimeout(liveTimer); liveTimer = setTimeout(refresh, 2500); return; }
  const oldAnn = new Set(S.ann.map((a) => a.id)), oldReq = new Set(S.pending.map((p) => p.id)), oldEv = new Set(S.events.map((e) => e.id)), oldAbs = new Map(S.abs.map((a) => [a.id, a.status]));
  try { await load(); render(); } catch (e) { return; }
  if (openEv && $('#ov').classList.contains('open') && $('#sheet').dataset.ev === openEv) { // votes arrive live while the event is open
    if (S.events.some((x) => x.id === openEv)) { const y = $('#sheet').scrollTop; evSheet(openEv); $('#sheet').scrollTop = y; } else closeModal();
  }
  const na = S.ann.find((a) => !oldAnn.has(a.id)), ne = S.events.find((e) => !oldEv.has(e.id)), nr = can('members') && S.pending.find((p) => !oldReq.has(p.id));
  const nab = isHR() && S.abs.find((a) => a.status === 'pending' && !oldAbs.has(a.id) && a.who !== ME.id), rev = S.abs.find((a) => a.who === ME.id && oldAbs.get(a.id) === 'pending' && a.status !== 'pending');
  if (rev) toast(t(rev.status === 'accepted' ? 'absAccepted' : 'absRejected') + (rev.reply ? ' — ' + rev.reply : ''));
  else if (nab) toast(t('newAbs', { name: (mem(nab.who) || { name: '' }).name }));
  else if (nr) toast(t('newReq', { name: nr.name })); else if (na) toast(t('newAnn') + ' : ' + T_(na, 'title')); else if (ne) toast(t('newEv') + ' : ' + T_(ne, 'title'));
}
function scheduleRefresh() { clearTimeout(liveTimer); liveTimer = setTimeout(refresh, 700); }
function startLive() {
  if (live) sb.removeChannel(live);
  const cid = ME.club_id, f = `club_id=eq.${cid}`;
  live = sb.channel('club-' + cid);
  ['events', 'attendance', 'dues', 'transactions', 'vest_sales', 'tasks', 'announcements', 'members', 'commissions', 'absences', 'event_votes'].forEach((table) => live.on('postgres_changes', { event: '*', schema: 'public', table, filter: f }, scheduleRefresh));
  live.on('postgres_changes', { event: '*', schema: 'public', table: 'clubs', filter: `id=eq.${cid}` }, scheduleRefresh);
  live.subscribe();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && phase === 'app' && Date.now() - lastLoad > 10000) refresh(); });
setInterval(() => { if (!document.hidden && phase === 'app' && Date.now() - lastLoad > 110000) refresh(); }, 30000);

async function act(promise, okMsg, after) {
  try { const r = await promise; if (r && r.error) throw r.error; await load(); render(); if (after) after(); if (okMsg) toast(okMsg); return true; }
  catch (e) { const m = errMsg(e); toast(ERRMAP.some(([, k]) => t(k) === m) ? m : t('error') + ' — ' + m); return false; }
}
async function delRow(table, row, label) {
  const ok = await act(sb.from(table).delete().eq('id', row.id), null);
  if (ok) toast(label || t('deleted'), async () => { await act(sb.from(table).insert(row), t('saved')); });
}

/* ---------------- small builders ---------------- */
function ring(pct, size, stroke, color, inner) { const r = (size - stroke) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, pct || 0)); return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${(c * v) / 100} ${c}"/></svg>${inner}</div>`; }
const dc = (s) => `<div class="dc"><b>${pd(s).getDate()}</b><small>${esc(mS(s.slice(0, 7)))}</small></div>`;
const when = (s) => { const n = daysTo(s); return n === 0 ? t('today') : n === 1 ? t('tomorrow') : `J-${n}`; };
const roTag = (a) => (can(a) ? '' : `<span class="ro">${I.lock}${esc(t('ro'))}</span>`);
const ph = (k, extra = '') => `<div class="ph"><h1>${esc(t(k))}</h1>${extra}</div>`;
const tile = (icon, val, lbl) => `<div class="card tile">${icon}<div><div class="num">${val}</div><small>${esc(lbl)}</small></div></div>`;
const icoBox = (k) => `<div class="ico">${I[k]}</div>`;
const comIco = (c, sz = 52) => `<div class="comico" style="background:${esc(c.color)};width:${sz}px;height:${sz}px;border-radius:${sz / 3}px">${I[c.icon] || I.coms}</div>`;
const comPill = (cid) => { const c = com(cid); return c ? `<span class="pill"><span class="cdot" style="background:${esc(c.color)}"></span>${esc(tr(c.name))}</span>` : `<span class="pill">${I.crown}${esc(t('noCom'))}</span>`; };
const av = (m, cls = '') => `<div class="av ${cls}" title="${esc(m.name)}">${esc(ini(m.name))}</div>`;
const empty = (k) => `<p class="empty">${esc(t(k))}</p>`;

/* ---------------- login & onboarding ---------------- */
// Gmail ignores dots and +tags: ismail.triki@gmail.com and ismailtriki@gmail.com are the same inbox, so treat them as one account.
function normEmail(e) { let [u, d] = String(e || '').trim().toLowerCase().split('@'); if (!d) return String(e || '').trim().toLowerCase(); if (d === 'googlemail.com') d = 'gmail.com'; if (d === 'gmail.com') u = u.split('+')[0].replace(/\./g, ''); return u + '@' + d; }
function vDemoLogin() {
  return `<div class="login"><div class="card" style="width:min(520px,100%)">${LOGO(76)}<h1>LeoTrack</h1><span class="pill g">${esc(t('demoTag'))}</span><p style="color:var(--mut);margin:12px 0 18px">${esc(t('demoB'))}</p>
 <div class="list">${demoPeople().map((p) => `<button class="row" type="button" data-act="demoAs" data-id="${p.id}"><div class="av g">${esc(ini(p.name))}</div><div class="grow" style="text-align:start"><b>${esc(p.role === 'head' ? t('r_head') : t('r_' + p.role))}${p.com ? ' · ' + esc(p.com) : ''}</b><small>${esc(p.name)}</small></div>${I.out.replace('<svg', '<svg width="20" height="20" style="transform:scaleX(-1)"')}</button>`).join('')}</div>
 <div class="acts" style="justify-content:center"><button class="btn gh" type="button" data-act="demoReset">${esc(t('demoReset'))}</button></div></div></div>`;
}
function vLogin() {
  if (DEMO) return vDemoLogin();
  const L = UI.login;
  return `<div class="login"><div class="card">
 ${LOGO(84)}<h1>LeoTrack</h1><p style="color:var(--mut);margin:0">${esc(L.step === 1 ? t('signin') : t('codeSent', { e: L.email }))}</p>
 ${L.step === 1 ? `<form class="f" id="fLogin"><label for="l_email">${esc(t('email'))}<input id="l_email" type="email" autocomplete="email" inputmode="email" required value="${esc(L.email)}" placeholder="prenom@email.com"></label>${L.err ? `<p class="err">${esc(L.err)}</p>` : ''}<button class="btn" type="submit" style="width:100%" ${L.busy ? 'disabled' : ''}>${I.mail}${esc(t('sendCode'))}</button></form>`
      : `<form class="f" id="fCode"><label for="l_code">${esc(t('codeL'))}<input id="l_code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required style="text-align:center;font:800 30px Sora,sans-serif;letter-spacing:.3em;direction:ltr"></label>${L.err ? `<p class="err" style="text-align:center">${esc(L.err)}</p>` : ''}<p style="text-align:center;margin:0;color:var(--mut);font-size:14px">${esc(t('orLink'))}</p><button class="btn" type="submit" style="width:100%" ${L.busy ? 'disabled' : ''}>${esc(t('enter'))}</button><button class="btn gh" type="button" data-act="lback">${esc(t('back'))}</button></form>`}
 </div></div>`;
}
const COMS_DEF = [['social', '#ff6f9c', 'heart', { fr: 'Œuvres sociales', en: 'Social work', ar: 'الأعمال الاجتماعية' }], ['rh', '#7ad7ff', 'users', { fr: 'Ressources humaines', en: 'Human resources', ar: 'الموارد البشرية' }], ['fin', '#ffc21a', 'coin', { fr: 'Finance et sponsoring', en: 'Finance & sponsoring', ar: 'المالية والرعاية' }], ['media', '#b89cff', 'cam', { fr: 'Média', en: 'Media', ar: 'الإعلام' }]];
const ONB = { step: 1, name: '', club: '', code: '', info: null, role: '', com: '' };
function vOnboard() {
  const code = ONB.code || savedJoin();
  if (ONB.step === 1) return `<div class="login"><div class="card" style="width:min(520px,100%);text-align:start">
 <div style="text-align:center">${LOGO(64)}<h1 style="font-size:34px">${esc(t('noClubT'))}</h1><p style="color:var(--mut);margin:0 0 6px">${esc(t('onbB'))}</p></div>
 <form class="f" id="fOnb1" style="margin-top:18px">
 <label for="c_me">${esc(t('yourName'))}<input id="c_me" required minlength="2" maxlength="80" autocomplete="name" value="${esc(ONB.name)}"></label>
 ${code ? `<label for="c_code">${esc(t('joinCodeL'))}<input id="c_code" value="${esc(code)}" style="text-transform:uppercase;letter-spacing:.2em;font-weight:800"></label>`
   : `<label for="c_name">${esc(t('clubName'))}<input id="c_name" required minlength="2" maxlength="120" placeholder="Leo Club …" value="${esc(ONB.club)}"></label><label for="c_code">${esc(t('joinCodeOpt'))}<input id="c_code" maxlength="8" style="text-transform:uppercase;letter-spacing:.2em;font-weight:800"></label>`}
 <button class="btn" type="submit" style="width:100%">${esc(t('continue'))}</button></form>
 <div class="acts" style="justify-content:center"><button class="btn gh" type="button" data-act="logout">${I.out}${esc(t('logout'))}</button></div></div></div>`;
  const inf = ONB.info, taken = new Set(inf.taken || []), heads = new Set(inf.heads || []);
  const roles = [['president'], ['vp'], ['secretary'], ['treasurer'], ['treasurer_deputy'], ['hr_deputy'], ['head'], ['member'], ['recruit']].map(([r]) => {
    const dis = !inf.exists ? r !== 'president' : taken.has(r);
    return `<label class="rolec ${dis ? 'off' : ''}"><input type="radio" name="role" value="${r}" ${ONB.role === r ? 'checked' : ''} ${dis ? 'disabled' : ''} required><span><b>${esc(t(r === 'head' ? 'r_headOpt' : 'r_' + r))}</b>${dis ? `<small>${esc(inf.exists ? t('taken') : t('needPres'))}</small>` : ''}</span></label>`;
  }).join('');
  const needCom = ONB.role === 'head' || ONB.role === 'member' || ONB.role === 'recruit';
  return `<div class="login"><div class="card" style="width:min(560px,100%);text-align:start">
 <span class="pill ${inf.exists ? 'ok' : 'g'}">${esc(inf.exists ? t('foundClub') : t('newClub'))}</span><h1 style="font-size:30px;margin:10px 0 6px">${esc(inf.name)}</h1>
 ${inf.exists ? '' : `<p style="color:var(--mut);margin:0">${esc(t('newClubNote'))}</p>`}
 <form class="f" id="fOnb2" style="margin-top:16px"><div style="font-size:13.5px;font-weight:700;color:var(--mut)">${esc(t('chooseRole'))}</div><div class="roles">${roles}</div>
 ${needCom && inf.exists ? `<label for="c_com">${esc(t(ONB.role === 'head' ? 'headOf' : 'comOpt'))}<select id="c_com" ${ONB.role === 'head' ? 'required' : ''}>${ONB.role !== 'head' ? `<option value="">${esc(t('comLater'))}</option>` : `<option value="">—</option>`}${COMS_DEF.map(([k, , , n]) => { const off = ONB.role === 'head' && heads.has(k); return `<option value="${k}" ${off ? 'disabled' : ''} ${ONB.com === k ? 'selected' : ''}>${esc(n[UI.lang] || n.fr)}${off ? ' — ' + esc(t('taken')) : ''}</option>`; }).join('')}</select></label>` : ''}
 <p class="note" style="margin:0">${esc(t(inf.viaCode ? 'onbCode' : inf.exists ? 'onbApprove' : 'onbCreate'))}</p>
 <button class="btn" type="submit" style="width:100%">${esc(t(inf.exists ? 'joinBtn' : 'createBtn'))}</button><button class="btn gh" type="button" data-act="onbBack">${esc(t('back'))}</button></form></div></div>`;
}
(() => { const st = document.createElement('style'); st.textContent = '.roles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.rolec{position:relative;display:block;cursor:pointer}.rolec input{position:absolute;opacity:0;width:1px;height:1px}.rolec span{display:flex;flex-direction:column;justify-content:center;min-height:56px;padding:10px 14px;border-radius:16px;background:rgba(255,255,255,.07);border:2px solid transparent;color:#fff}.rolec span b{font-size:15px}.rolec span small{font-size:12px;color:var(--bad);font-weight:700}.rolec input:checked+span{border-color:var(--g);background:rgba(255,194,26,.16)}.rolec input:focus-visible+span{outline:3px solid var(--g)}.rolec.off{cursor:not-allowed;opacity:.5}'; document.head.appendChild(st); })();
function vPending() {
  return `<div class="login"><div class="card" style="width:min(480px,100%)">${LOGO(64)}<h1 style="font-size:32px">${esc(t('pendingT'))}</h1>
 <p style="color:var(--mut)">${esc(t('pendingB', { club: pendingClub || '…' }))}</p><div class="spin" style="margin:18px auto"></div>
 <div class="acts" style="justify-content:center"><button class="btn gh" type="button" data-act="cancelReq">${esc(t('cancelReq'))}</button><button class="btn gh" type="button" data-act="logout">${I.out}${esc(t('logout'))}</button></div></div></div>`;
}
function absCard() {
  const list = absToReview(); if (!list.length) return '';
  return `<section class="card" style="margin-top:14px;border-color:var(--pk)"><h2>${esc(t('absToReview'))}<span class="pill bad">${list.length}</span></h2><div class="list">${list.map((a) => { const m = mem(a.who), e = S.events.find((x) => x.id === a.ev); return `<div class="row" style="flex-direction:column;align-items:stretch;gap:8px"><div style="display:flex;gap:10px;align-items:center">${m ? av(m) : ''}<div class="grow"><b>${esc(m ? m.name : '?')}</b><small>${esc(e ? T_(e, 'title') + ' · ' + fd(e.date, { weekday: 'short', day: 'numeric', month: 'short' }) : '')}</small></div></div><p style="margin:0;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.06);white-space:pre-line">“${esc(a.reason)}”</p><input id="rep-${a.id}" maxlength="500" placeholder="${esc(t('absReplyPh'))}" style="font-size:16px;border:1px solid var(--line);background:rgba(255,255,255,.06);border-radius:12px;padding:10px 12px"><div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn gh" type="button" data-act="absNo" data-id="${a.id}" style="min-height:40px">${esc(t('absRefuse'))}</button><button class="btn" type="button" data-act="absOk" data-id="${a.id}" style="min-height:40px">${I.ok}${esc(t('absAccept'))}</button></div></div>`; }).join('')}</div></section>`;
}
const mandPill = (e) => (e.mandatory ? `<span class="pill" style="background:rgba(255,111,156,.16);color:var(--pk)">${esc(t('mandatory'))}</span>` : `<span class="pill">${esc(t('optional'))}</span>`);
/* ---- event poll: who is coming, like a chat poll. Everyone in the club sees the answers; reasons stay with HR ---- */
function pollOf(e) {
  const yes = [], no = [], wait = [];
  S.members.forEach((m) => (e.votes[m.id] === true ? yes : e.votes[m.id] === false ? no : wait).push(m));
  return { yes, no, wait };
}
function pollBlock(e) {
  if (e.date < today()) return '';
  const p = pollOf(e), n = S.members.length || 1, mine = e.votes[ME.id];
  const opt = (v, list, label) => `<button type="button" class="popt ${v ? 'y' : 'n'}" role="radio" aria-checked="${mine === v}" data-act="vote" data-id="${e.id}" data-v="${v ? 1 : 0}"><i class="pbar" style="width:${(list.length / n) * 100}%"></i><span class="prad">${mine === v ? I.ok : ''}</span><b>${esc(label)}</b><span class="avs">${list.slice(0, 3).map((m) => av(m)).join('')}</span><b class="num pn">${list.length}</b></button>`;
  const names = (list, label) => (list.length ? `<h4>${esc(label)} · ${list.length}</h4><div class="list">${list.map((m) => `<div class="row" style="padding:7px 10px">${av(m)}<div class="grow"><b style="font-size:15px">${esc(m.name)}${m.id === ME.id ? ` (${esc(t('you'))})` : ''}</b><small>${esc(roleLbl(m))}</small></div></div>`).join('')}</div>` : '');
  return `<div class="poll" data-poll="${e.id}"><div class="phd"><b>${esc(t(mine == null ? 'pollQ' : 'pollMine'))}</b><small>${esc(t('pollN', { n: p.yes.length + p.no.length, t: S.members.length }))}</small></div><div role="radiogroup" aria-label="${esc(t('pollQ'))}">${opt(true, p.yes, t('going'))}${opt(false, p.no, t('notGoing'))}</div>
 <details ${UI.pollOpen[e.id] ? 'open' : ''}><summary data-act="pollSee" data-id="${e.id}">${esc(t('pollSee'))}</summary>${names(p.yes, t('going_'))}${names(p.no, t('notGoing_'))}${names(p.wait, t('noAnswer'))}</details></div>`;
}
const pollMini = (e) => { const p = pollOf(e); return `<span class="pill" aria-label="${esc(t('going_') + ' ' + p.yes.length + ', ' + t('notGoing_') + ' ' + p.no.length)}"><span style="color:var(--ok);display:inline-flex">${I.ok}</span>${p.yes.length}<span style="color:var(--bad);display:inline-flex;margin-inline-start:4px">${I.x}</span>${p.no.length}</span>`; };
function myAbsBlock(e) {
  if (e.date < today()) return '';
  const a = myAbs(e.id);
  if (!a || !e.mandatory) return ''; // the poll already shows the answer; this is only the excuse sent to HR
  const cls = a.status === 'accepted' ? 'ok' : a.status === 'rejected' ? 'bad' : 'g';
  return `<div class="row" style="flex-direction:column;align-items:stretch;gap:6px;margin-top:8px"><span class="pill ${cls}" style="align-self:flex-start">${esc(t(a.status === 'accepted' ? 'absAccepted' : a.status === 'rejected' ? 'absRejected' : 'absPending'))}</span><small style="color:var(--mut)">“${esc(a.reason)}”</small>${a.reply ? `<small><b>${esc(t('hrReply'))} :</b> ${esc(a.reply)}</small>` : ''}${a.status === 'pending' ? `<button class="btn gh" type="button" data-act="absCancel" data-id="${a.id}" style="min-height:38px;align-self:flex-start">${esc(t('absCancel'))}</button>` : ''}</div>`;
}
function absSheet(eid) {
  const e = S.events.find((x) => x.id === eid); if (!e) return;
  modal(`<h2>${esc(t('cantCome'))}</h2><p style="margin:-6px 0 14px;color:var(--mut)">${esc(T_(e, 'title'))} · ${esc(fd(e.date, { weekday: 'long', day: 'numeric', month: 'long' }))}</p><form class="f" id="fAbs" data-ev="${eid}"><label for="abs_r">${esc(t('absReasonL'))}<textarea id="abs_r" rows="4" minlength="5" maxlength="500" required placeholder="${esc(t('absReasonPh'))}"></textarea></label><p class="note" style="margin:0">${esc(t('absHow'))}</p><div class="acts"><button class="btn gh" type="button" data-act="close">${esc(t('cancel'))}</button><button class="btn" type="submit">${esc(t('send'))}</button></div></form>`);
}
const VAPID = 'BB-knFQSTZoHEMBhnJR-9bPlt7TFVGL0zMwqnWaXYRL4zQayazJV3C3LJuWSVebFdOtizit2mcjJPlv7tUeHhSo';
const b64u = (x) => { const pad = '='.repeat((4 - (x.length % 4)) % 4), r = atob((x + pad).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
async function swReg() { return 'serviceWorker' in navigator ? navigator.serviceWorker.getRegistration() : null; }
async function checkPush() {
  if (DEMO) { let on = false; try { on = localStorage.getItem('leotrack.demoPush') === '1'; } catch (_) { } UI.push = on ? 'on' : 'demo'; return; }
  if (!('Notification' in window) || !('PushManager' in window) || !('serviceWorker' in navigator)) { UI.push = isIOS() ? 'ios' : 'unsupported'; return; }
  const reg = await swReg(); const sub = reg && (await reg.pushManager.getSubscription());
  UI.push = sub ? 'on' : Notification.permission === 'denied' ? 'denied' : 'off';
  if (sub) savePush(sub); // keeps the phone linked to whoever is signed in, in their language
}
function savePush(sub) { const j = sub.toJSON(); return sb.rpc('save_push_sub', { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, lang: UI.lang }); }
async function pushOn() {
  if (DEMO) { try { localStorage.setItem('leotrack.demoPush', '1'); } catch (_) { } UI.push = 'on'; render(); toast(t('pushOnOk')); return; } // demo: behaves like the real switch
  try {
    const perm = await Notification.requestPermission(); if (perm !== 'granted') { UI.push = perm === 'denied' ? 'denied' : 'off'; render(); toast(t('pushDenied')); return; }
    const reg = (await swReg()) || (await navigator.serviceWorker.register('./sw.js')); await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) }));
    const r = await savePush(sub); if (r && r.error) throw r.error;
    UI.push = 'on'; render(); toast(t('pushOnOk')); sb.rpc('test_push').then(() => { }, () => { }); // a first real notification proves it works
  } catch (e) { toast(t('error') + ' — ' + errMsg(e)); }
}
async function pushOff() {
  if (DEMO) { try { localStorage.removeItem('leotrack.demoPush'); } catch (_) { } UI.push = 'demo'; render(); return; }
  try { const reg = await swReg(); const sub = reg && (await reg.pushManager.getSubscription()); if (sub) { await sb.rpc('remove_push_sub', { endpoint: sub.endpoint }); await sub.unsubscribe(); } } catch (_) { }
  UI.push = 'off'; render();
}
function pushCard(banner) {
  const st = UI.push; if (!st || (banner && (st === 'on' || st === 'unsupported'))) return '';
  let asked = 0; try { asked = Number(localStorage.getItem('leotrack.pushAsk')) || 0; } catch (_) { }
  if (banner && Date.now() - asked < 3 * 864e5) return ''; // "later" = ask again in 3 days
  const body = st === 'on' ? t('pushIsOn') : st === 'denied' ? t('pushBlocked') : st === 'ios' ? t('pushIOS') : st === 'unsupported' ? t('pushNo') : t('pushB');
  const steps = st === 'ios' ? `<ol class="steps">${[1, 2, 3, 4].map((k) => `<li>${esc(t('ios' + k))}</li>`).join('')}</ol>` : '';
  const later = banner ? `<button class="btn gh" type="button" data-act="pushLater">${esc(t('later'))}</button>` : '';
  const btns = st === 'on' ? `<button class="btn gh" type="button" data-act="pushOff">${esc(t('pushOffBtn'))}</button><button class="btn" type="button" data-act="pushTest">${esc(t('pushTestBtn'))}</button>`
    : st === 'off' || st === 'demo' ? `${later}<button class="btn" type="button" data-act="pushOn">${I.bell}${esc(t('pushOnBtn'))}</button>` : later;
  const mail = banner ? '' : `<label style="display:flex;gap:10px;align-items:center;margin-top:14px;padding-top:14px;border-top:1px solid var(--line)"><input type="checkbox" id="mailOn" ${(mem(ME.id) || {}).mail ? 'checked' : ''} style="width:22px;height:22px"> <span>${esc(t('mailOn'))}</span></label>`;
  return `<section class="card" style="margin-top:14px;${banner ? 'border-color:var(--g)' : ''}"><h2 style="justify-content:flex-start">${I.bell.replace('<svg', '<svg width="20" height="20"')} ${esc(t('pushT'))}${st === 'on' ? `<span class="pill ok">${I.ok}</span>` : ''}</h2><p style="margin:-4px 0 12px;color:var(--mut);font-size:14px">${esc(body)}</p>${steps}${btns ? `<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">${btns}</div>` : ''}${mail}</section>`;
}
function inviteURL() { return `${location.origin}${location.pathname}#join/${S.club.join_code}`; }
function inviteCard() {
  return `<section class="card" style="margin-top:14px"><h2>${esc(t('inviteT'))}<span class="pill g" style="letter-spacing:.15em">${esc(S.club.join_code || '')}</span></h2><p style="margin:-6px 0 12px;color:var(--mut);font-size:14px">${esc(t('inviteB'))}</p>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><input readonly value="${esc(inviteURL())}" aria-label="${esc(t('inviteT'))}" style="flex:1;min-width:200px;font-size:14px;border:1px solid var(--line);background:rgba(255,255,255,.06);border-radius:12px;padding:10px 12px;direction:ltr"><button class="btn" type="button" data-act="copyInvite">${I.copy}${esc(t('copyLink'))}</button></div></section>`;
}
function requestsCard() {
  if (!S.pending.length) return '';
  return `<section class="card" style="margin-top:14px;border-color:var(--g)"><h2>${esc(t('requests'))}<span class="pill g">${S.pending.length}</span></h2><div class="list">${S.pending.map((m) => `<div class="row" style="flex-wrap:wrap">${av(m)}<div class="grow" style="min-width:150px"><b>${esc(m.name)}</b><small>${esc(m.email)} · ${esc(m.role !== 'member' ? t('r_' + m.role) : headOf(m.id) ? t('r_head') : t('r_member'))}${com(m.com) ? ' · ' + esc(tr(com(m.com).name)) : ''}</small></div><button class="btn" type="button" data-act="acceptReq" data-id="${m.id}" style="min-height:40px">${I.ok}${esc(t('accept'))}</button><button class="btn gh" type="button" data-act="refuseReq" data-id="${m.id}" style="min-height:40px">${esc(t('refuse'))}</button></div>`).join('')}</div></section>`;
}

/* ---------------- views ---------------- */
function vHome() {
  const e = upEv()[0], cm = curM(), st = mst(ME.id), n = S.members.length || 1, mc = com(ME.com);
  const myT = S.tasks.filter((k) => k.who === ME.id && !k.done).slice(0, 3);
  const pin = [...S.ann].sort((a, b) => b.pin - a.pin || b.date.localeCompare(a.date))[0];
  const ct = curT(), myD = dueInfo(ME, ct), myPaid = ['paid', 'free', 'na'].includes(myD.st);
  const mine = e ? e.att[ME.id] : null;
  const hero = e ? `<section class="hero"><div><span style="display:inline-flex;gap:8px;flex-wrap:wrap"><span class="pill g">${esc(t('next'))}</span>${mandPill(e)}${comPill(e.com)}</span><h1>${esc(T_(e, 'title'))}</h1><div class="meta"><span>${I.cal}${esc(fd(e.date, { weekday: 'short', day: 'numeric', month: 'short' }))}</span><span>${I.clock}${esc(e.time)}</span>${e.place ? `<span>${I.pin}${esc(e.place)}</span>` : ''}</div>
 ${e.date === today() ? `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">${mine === 'p' ? `<span class="pill ok" style="font-size:14px;padding:10px 16px">${I.ok}${esc(t('isIn'))}</span>` : `<button class="btn" type="button" data-act="scan" data-id="${e.id}">${I.scan}${esc(t('here'))}</button>`}${can('att') ? `<button class="btn gh" type="button" data-act="qr" data-id="${e.id}">${esc(t('qr'))}</button>` : ''}</div>` : ''}</div>
 <button type="button" data-act="ev" data-id="${e.id}" style="background:none;border:0;padding:0;color:inherit" aria-label="${esc(T_(e, 'title'))}">${ring(Math.max(6, 100 - (daysTo(e.date) * 100) / 30), 132, 12, '#ffc21a', daysTo(e.date) ? `<div style="text-align:center"><div class="num" style="font-size:40px">${daysTo(e.date)}</div><small style="color:var(--mut);font-weight:700">${esc(t('days'))}</small></div>` : `<div class="num" style="font-size:19px;padding:0 10px">${esc(t('today'))}</div>`)}</button></section>`
    : `<section class="hero"><div><h1>${esc(t('hello'))}, ${esc(first(ME.name))}</h1><p style="color:var(--mut)">${esc(t('nothing'))}</p>${can('events') ? `<a class="btn" href="#events" style="text-decoration:none;margin-top:10px">${I.plus}${esc(t('addEv'))}</a>` : ''}</div></section>`;
  const tiles = [];
  if (sees('stats')) tiles.push(tile(ring(clubRate(), 52, 7, '#ffc21a', ''), clubRate() + '%', t('att')));
  else tiles.push(tile(ring(st.rate, 52, 7, '#ffc21a', ''), (st.rate ?? '–') + (st.rate != null ? '%' : ''), t('myAtt')));
  if (sees('dues')) tiles.push(tile(ring((paidIn(ct) / (expIn(ct) || 1)) * 100, 52, 7, '#ff6f9c', ''), `${paidIn(ct)}/${expIn(ct)}`, t('dues') + ' · ' + triLbl(ct)));
  else tiles.push(tile(`<div class="ico" style="${myPaid ? '' : 'background:rgba(255,138,138,.16);color:var(--bad)'}">${myPaid ? I.ok : I.bell}</div>`, esc(myPaid ? t('paid') : t('toPay') + ' ' + money(myD.amt)), t('dues') + ' · ' + triLbl(ct)));
  if (sees('vests')) tiles.push(tile(icoBox('vests'), vSold(), t('vSold')));
  else tiles.push(tile(mc ? comIco(mc, 44) : icoBox('users'), mc ? comMembers(mc.id).length : S.members.length, mc ? tr(mc.name) : t('members')));
  if (sees('budget')) tiles.push(tile(icoBox('budget'), esc(money(fin().bal)), t('balance')));
  else tiles.push(tile(icoBox('events'), upEv().length, t('upcoming')));
  const pick = !ME.com && ['member', 'recruit'].includes(role()) ? `<section class="card" style="margin-top:14px;border-color:var(--g)"><h2>${esc(t('chooseCom'))}</h2><p style="margin:-6px 0 14px;color:var(--mut)">${esc(t('chooseComB'))}</p><div class="g4">${S.coms.map((c) => `<button class="card comcard" type="button" data-act="pickCom" data-id="${c.id}" style="align-items:center;text-align:center">${comIco(c, 56)}<b>${esc(tr(c.name))}</b><small style="color:var(--mut)">${comMembers(c.id).length} ${esc(t('members').toLowerCase())}</small></button>`).join('')}</div></section>` : '';
  const req = can('members') && S.pending.length ? `<a href="#stats" class="card" style="display:flex;align-items:center;gap:14px;margin-top:14px;text-decoration:none;color:inherit;border-color:var(--g)"><div class="ico">${I.users}</div><b style="flex:1">${esc(t('reqBanner', { n: S.pending.length }))}</b><span class="pill g">${esc(t('see'))}</span></a>` : '';
  const poll = e ? `<section class="card" style="margin-top:14px">${pollBlock(e)}${myAbsBlock(e)}</section>` : '';
  return hero + poll + req + absCard() + pushCard(true) + pick + `<div class="g4" style="margin:14px 0">${tiles.join('')}</div>
 <div class="g3">
  <section class="card span2"><h2>${esc(t('trend'))}</h2>${doneEv().length ? `<div class="chart" data-chart="trend" style="height:190px"></div>` : empty('noData')}</section>
  ${mc ? comCard(mc) : `<section class="card"><h2>${esc(first(ME.name))}<span class="pill g">${st.rate ?? '–'}${st.rate != null ? '%' : ''}</span></h2><div style="display:flex;align-items:center;gap:18px">${ring(st.rate, 96, 11, '#ffc21a', `<b>${st.p}</b>`)}<div class="list" style="flex:1;gap:6px">${['p', 'e', 'a'].map((k) => `<div style="display:flex;justify-content:space-between;gap:8px"><span><i class="c${k}" style="display:inline-block;width:10px;height:10px;border-radius:3px;margin-inline-end:6px"></i>${esc(t(k))}</span><b class="num" style="font-size:16px">${st[k]}</b></div>`).join('')}</div></div></section>`}
 </div>
 <div class="g2" style="margin-top:14px">
  <section class="card"><h2>${esc(t('myTasks'))}<a href="#board" class="pill">${myT.length}</a></h2><div class="list">${myT.map(taskRow).join('') || empty('noTasks')}</div></section>
  <section class="card"><h2>${esc(t('ann'))}${pin && pin.pin ? `<span class="pill g">${esc(t('pinned'))}</span>` : ''}</h2>${pin ? `<b style="font-size:19px;font-family:Sora,sans-serif">${esc(T_(pin, 'title'))}</b><p style="margin:6px 0 0;color:var(--mut);white-space:pre-line">${esc(T_(pin, 'body'))}</p>` : empty('noAnn')}</section>
 </div>` + contactsCard();
}
function taskRow(k) {
  const m = mem(k.who), c = com(k.com), late = !k.done && k.due < today(), ed = can('board') || canCom(k.com) || k.who === ME.id, del = can('board') || canCom(k.com);
  return `<div class="row ${k.done ? 'done' : ''}"><button class="check" type="button" role="checkbox" aria-checked="${k.done}" data-act="task" data-id="${k.id}" ${ed ? '' : 'disabled'} aria-label="${esc(k.text)}">${k.done ? I.ok : ''}</button><div class="grow"><b>${esc(k.text)}</b><small>${c ? `<span class="cdot" style="background:${esc(c.color)};width:8px;height:8px;margin-inline-end:5px"></span>` : ''}${esc(m ? first(m.name) : '—')} · ${esc(fd(k.due))}</small></div>${late ? `<span class="pill bad">${esc(t('late'))}</span>` : ''}${del ? `<button class="ib" type="button" data-act="delTask" data-id="${k.id}" aria-label="${esc(t('del'))}">${I.x}</button>` : ''}</div>`;
}
function comCard(c) {
  const ms = comMembers(c.id), h = mem(c.head), ks = S.tasks.filter((k) => k.com === c.id), dn = ks.filter((k) => k.done).length, mine = ME.com === c.id;
  return `<button class="card comcard" type="button" data-act="com" data-id="${c.id}" style="${mine ? `border-color:${esc(c.color)}` : ''}"><div style="display:flex;align-items:center;gap:12px;width:100%">${comIco(c)}<div style="flex:1"><h3 style="font-size:18px">${esc(tr(c.name))}</h3>${mine ? `<small style="color:${esc(c.color)};font-weight:800">${esc(t('myCom'))}</small>` : ''}</div>${ring(ks.length ? (dn / ks.length) * 100 : 0, 54, 6, c.color, `<b style="font-size:13px">${ks.length - dn}</b>`)}</div>
 ${h ? `<div style="display:flex;align-items:center;gap:10px">${av(h, 'g')}<div><b>${esc(h.name)}</b><small style="display:block;color:var(--mut);font-size:13px">${esc(t('head'))}</small></div></div>` : `<small style="color:var(--mut)">${esc(t('noHead'))}</small>`}
 <div style="display:flex;justify-content:space-between;align-items:center;width:100%"><div class="avs">${ms.slice(0, 5).map((m) => av(m)).join('')}</div><span class="pill">${I.users}${ms.length}</span></div></button>`;
}
const vComs = () => ph('coms', `<span class="ro">${I.users}${esc(t('oneCom'))}</span>`) + `<div class="g2">${S.coms.map(comCard).join('')}</div>`;
function comSheet(cid) {
  const c = com(cid); if (!c) return;
  const ms = comMembers(cid), ks = S.tasks.filter((k) => k.com === cid).sort((a, b) => a.done - b.done || a.due.localeCompare(b.due)), evs = S.events.filter((e) => e.com === cid && e.date >= today());
  const mv = can('members') || (headOf(ME.id) || {}).key === 'rh';
  const others = S.members.filter((m) => m.com !== cid);
  modal(`<div style="display:flex;gap:14px;align-items:center;margin-bottom:16px">${comIco(c, 60)}<div><h2 style="margin:0">${esc(tr(c.name))}</h2><span class="pill" style="margin-top:6px">${I.users}${ms.length}</span></div></div>
 <h3 style="font-size:15px;color:var(--mut);margin:0 0 8px">${esc(t('members'))}</h3><div class="list">${ms.map((m) => `<div class="row" style="padding:8px 10px">${av(m, m.id === c.head ? 'g' : '')}<div class="grow"><b>${esc(m.name)}</b><small>${m.id === c.head ? esc(t('head')) : ''}</small></div>${mv ? `<select class="msel" data-act-sel="move" data-id="${m.id}" aria-label="${esc(t('moveTo'))}" style="min-height:40px;padding:6px 8px;font-size:14px;max-width:44%"><option value="">${esc(t('noCom'))}</option>${S.coms.map((o) => `<option value="${o.id}" ${o.id === m.com ? 'selected' : ''}>${esc(tr(o.name))}</option>`).join('')}</select>` : ''}${can('coms') && m.id !== c.head ? `<button class="ib" type="button" data-act="mkhead" data-c="${cid}" data-id="${m.id}" title="${esc(t('makeHead'))}" aria-label="${esc(t('makeHead'))}">${I.crown}</button>` : ''}</div>`).join('') || empty('noMembers')}</div>
 ${mv && others.length ? `<div style="display:flex;gap:8px;margin-top:10px"><select class="msel" id="addToCom" style="flex:1" aria-label="${esc(t('addToCom'))}"><option value="">${esc(t('addToCom'))}…</option>${others.map((m) => `<option value="${m.id}">${esc(m.name)}${m.com ? ' · ' + esc(tr(com(m.com)?.name)) : ''}</option>`).join('')}</select><button class="btn" type="button" data-act="addToCom" data-c="${cid}">${I.plus}</button></div>` : ''}
 <h3 style="font-size:15px;color:var(--mut);margin:18px 0 8px;display:flex;justify-content:space-between;align-items:center">${esc(t('tasks'))}${canCom(cid) || can('board') ? `<button class="btn" type="button" data-act="addTask" data-c="${cid}" style="min-height:38px">${I.plus}${esc(t('addTask'))}</button>` : ''}</h3><div class="list">${ks.map(taskRow).join('') || empty('noTasks')}</div>
 ${evs.length ? `<h3 style="font-size:15px;color:var(--mut);margin:18px 0 8px">${esc(t('upcoming'))}</h3><div class="list">${evs.map((e) => `<button class="row" type="button" data-act="ev" data-id="${e.id}">${dc(e.date)}<div class="grow"><b>${esc(T_(e, 'title'))}</b><small>${esc(e.time)} · ${esc(e.place)}</small></div></button>`).join('')}</div>` : ''}
 <div class="acts"><button class="btn" type="button" data-act="close">${esc(t('close'))}</button></div>`);
}

function vEvents() {
  const up = upEv(), past = S.events.filter((e) => e.date < today()).sort((a, b) => b.date.localeCompare(a.date));
  return ph('events', roTag('events')) + `
 <div class="hscroll">${up.map((e) => { const c = com(e.com); return `<button class="card" type="button" data-act="ev" data-id="${e.id}" style="text-align:start;color:inherit;display:flex;flex-direction:column;gap:12px;min-height:200px"><div style="display:flex;justify-content:space-between;align-items:flex-start;width:100%"><div><div class="num" style="font-size:44px;color:${c ? esc(c.color) : 'var(--g)'}">${pd(e.date).getDate()}</div><small style="color:var(--mut);font-weight:700;text-transform:capitalize">${esc(fd(e.date, { weekday: 'short', month: 'long' }))}</small></div><span class="pill g">${esc(when(e.date))}</span></div><h3 style="font-size:20px">${esc(T_(e, 'title'))}</h3><span style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto"><span class="pill">${esc(e.time)}</span>${mandPill(e)}${comPill(e.com)}${pollMini(e)}</span></button>`; }).join('') || empty('nothing')}</div>
 <h2 style="font-size:20px;margin:26px 0 12px">${esc(t('past'))}</h2>
 <div class="list">${past.map((e) => { const c = evCount(e); return `<button class="row card" style="padding:10px 12px" type="button" data-act="ev" data-id="${e.id}">${dc(e.date)}<div class="grow"><b>${esc(T_(e, 'title'))}</b>${c.n ? `<div class="bar" style="margin-top:8px"><i class="cp" style="width:${(c.p / c.n) * 100}%"></i><i class="ce" style="width:${(c.e / c.n) * 100}%"></i><i class="ca" style="width:${(c.a / c.n) * 100}%"></i></div>` : ''}</div><span class="pill g">${I.users}${c.p}</span></button>`; }).join('') || empty('nothing')}</div>`;
}
function evSheet(id) {
  const e = S.events.find((x) => x.id === id); if (!e) return;
  const go = e.date <= today(), ed = can('att') && go, c = evCount(e), mine = e.att[ME.id];
  const ic = { p: I.ok, e: `<svg viewBox="0 0 24 24" ${P} stroke-width="3"><path d="M12 7v6M12 17v.5"/></svg>`, a: I.minus };
  modal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><span style="display:inline-flex;gap:6px;flex-wrap:wrap"><span class="pill">${esc(t(e.type))}</span>${mandPill(e)}${comPill(e.com)}</span><h2 style="margin-top:10px">${esc(T_(e, 'title'))}</h2>${trNote(e)}</div>${go && c.n ? ring((c.p / (S.members.length || 1)) * 100, 64, 8, '#ffc21a', `<b>${c.p}</b>`) : ''}</div>
 <div class="meta" style="margin-bottom:16px"><span>${I.cal}${esc(fd(e.date, { weekday: 'short', day: 'numeric', month: 'long' }))}</span><span>${I.clock}${esc(e.time)}</span>${e.place ? `<span>${I.pin}${esc(e.place)}</span>` : ''}</div>
 ${go ? (can('att') ? `<div class="list">${S.members.map((m) => { const s = e.att[m.id]; return `<div class="row" style="padding:7px 10px">${av(m)}<div class="grow"><b style="font-size:15px">${esc(m.name)}</b></div><div class="seg" role="group" aria-label="${esc(m.name)}">${['p', 'e', 'a'].map((k) => `<button type="button" data-v="${k}" aria-pressed="${s === k}" data-act="att" data-ev="${e.id}" data-m="${m.id}" title="${esc(t(k))}" aria-label="${esc(t(k))}" ${ed ? '' : 'disabled'}>${ic[k]}</button>`).join('')}</div></div>`; }).join('')}</div>
 <div class="leg">${['p', 'e', 'a'].map((k) => `<span><i class="c${k}"></i>${esc(t(k))}</span>`).join('')}</div>` : `<div class="row">${av(ME, 'g')}<div class="grow"><b>${esc(ME.name)}</b></div><span class="pill ${mine === 'p' ? 'g' : mine === 'a' ? 'bad' : ''}">${esc(mine ? t(mine) : '–')}</span></div>`) : ''}
 ${pollBlock(e)}${myAbsBlock(e)}
 <div class="acts">${e.date === today() && can('att') ? `<button class="btn" type="button" data-act="qr" data-id="${e.id}">${esc(t('qr'))}</button>` : ''}${e.date === today() && mine !== 'p' ? `<button class="btn" type="button" data-act="scan" data-id="${e.id}">${I.scan}${esc(t('here'))}</button>` : ''}${go && can('att') ? `<button class="btn gh" type="button" data-act="report" data-id="${e.id}">${I.copy}${esc(t('copyRep'))}</button>` : ''}${can('events') ? `<button class="btn gh" type="button" data-act="delEv" data-id="${e.id}">${esc(t('del'))}</button>` : ''}<button class="btn" type="button" data-act="close">${esc(t('close'))}</button></div>`);
  $('#sheet').dataset.ev = id;
}

function vStats() {
  const q2 = UI.q.toLowerCase(), all = S.members.map((m) => ({ m, s: mst(m.id) })).sort((a, b) => (b.s.rate ?? -1) - (a.s.rate ?? -1));
  const top = all.find((x) => x.s.rate != null), list = all.filter((x) => x.m.name.toLowerCase().includes(q2) || x.m.email.toLowerCase().includes(q2)), cr = clubRate();
  return ph('stats') + `
 <div class="g3" style="margin-bottom:14px">
  ${tile(ring(cr, 52, 7, '#ffc21a', ''), cr + '%', t('att'))}
  ${tile(icoBox('events'), doneEv().length, t('evN'))}
  ${top ? tile(`<div class="av g" style="width:48px;height:48px">${esc(ini(top.m.name))}</div>`, esc(first(top.m.name)), t('best') + ' · ' + top.s.rate + '%') : tile(icoBox('users'), S.members.length, t('members'))}
 </div>
 <div class="g3">
 <section class="card span2"><h2>${esc(t('byEvent'))}</h2>${doneEv().length ? `<div class="chart" data-chart="events" style="height:230px"></div><div class="leg">${['p', 'e', 'a'].map((k) => `<span><i class="c${k}"></i>${esc(t(k))}</span>`).join('')}</div>` : empty('noData')}</section>
 <section class="card"><h2>${esc(t('coms'))}</h2>${S.coms.map((c) => { const r = S.rates[c.id], v = r && r.n ? Math.round((r.p / r.n) * 100) : 0; return `<div class="hb"><span style="display:flex;align-items:center;gap:8px"><span class="cdot" style="background:${esc(c.color)}"></span>${esc(tr(c.name).split(' ')[0])}</span><div class="t"><i style="width:${v}%;background:${esc(c.color)}"></i></div><b class="num" style="font-size:14px">${v}%</b></div>`; }).join('')}</section>
 </div>
 ${absCard()}${can('members') ? requestsCard() + inviteCard() + manageCard() : ''}
 <section class="card" style="margin-top:14px"><h2>${esc(t('members'))}<span class="pill">${S.members.length}</span></h2>
 <div style="position:relative;margin-bottom:12px"><span style="position:absolute;inset-inline-start:14px;top:13px;color:var(--mut)">${I.search.replace('<svg', '<svg width="20" height="20"')}</span><input id="q" type="search" value="${esc(UI.q)}" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}" style="width:100%;font-size:16px;border:1px solid var(--line);background:rgba(255,255,255,.06);border-radius:999px;padding:12px 16px;padding-inline-start:44px;min-height:46px"></div>
 <div class="list">${list.map(({ m, s }) => { const c = com(m.com); return `<button class="row" type="button" data-act="mem" data-id="${m.id}"><span class="num" style="width:22px;color:var(--mut);font-size:14px">${all.findIndex((x) => x.m.id === m.id) + 1}</span>${av(m, s.rate >= 80 ? 'g' : '')}<div class="grow"><b>${esc(m.name)}</b><small>${c ? `<span class="cdot" style="background:${esc(c.color)};width:8px;height:8px;margin-inline-end:5px"></span>${esc(tr(c.name))}` : esc(roleLbl(m))}${m.linked ? '' : ' · ' + esc(t('invited'))}</small></div><b class="num" style="font-size:20px">${s.rate ?? '–'}${s.rate != null ? '%' : ''}</b></button>`; }).join('')}</div></section>`;
}
function roleOpts(cur) { const takenR = new Set(S.members.concat(S.pending.map((p) => ({ role: p.role }))).map((m) => m.role)); return ['recruit', 'member', 'vp', 'secretary', 'treasurer', 'treasurer_deputy', 'hr_deputy'].concat(isPres() || cur === 'president' ? ['president'] : []).map((r) => { const off = r !== 'member' && r !== 'recruit' && r !== cur && takenR.has(r); return `<option value="${r}" ${r === cur ? 'selected' : ''} ${off ? 'disabled' : ''}>${esc(t('r_' + r))}${off ? ' — ' + esc(t('taken')) : ''}</option>`; }).join(''); }
function comSelect(m, attr) { return `<option value="">${esc(t('noCom'))}</option>` + S.coms.map((c) => `<option value="${c.id}" ${c.id === m.com ? 'selected' : ''}>${esc(tr(c.name))}</option>`).join(''); }
function manageCard() {
  const lockPres = (m) => (m.id === ME.id && !ME.is_admin) || (m.role === 'president' && !isPres());
  return `<section class="card" style="margin-top:14px"><h2>${esc(t('manage'))}<span class="pill">${S.members.length}</span></h2><p style="margin:-6px 0 12px;color:var(--mut);font-size:14px">${esc(t('manageB'))}</p>
 <div class="list">${S.members.map((m) => `<div class="row" style="flex-wrap:wrap">${av(m, m.role !== 'member' ? 'g' : '')}<div class="grow" style="min-width:150px"><b>${esc(m.name)}</b><small>${esc(m.email)}${m.linked ? '' : ' · ' + esc(t('invited'))}</small></div>
 <select class="msel" data-act-sel="role" data-id="${m.id}" aria-label="${esc(t('role'))} ${esc(m.name)}" style="min-height:42px;padding:6px 8px;font-size:14px" ${lockPres(m) ? 'disabled' : ''}>${roleOpts(m.role)}</select>
 <select class="msel" data-act-sel="mcom" data-id="${m.id}" aria-label="${esc(t('com'))} ${esc(m.name)}" style="min-height:42px;padding:6px 8px;font-size:14px">${comSelect(m)}</select>${m.role === 'recruit' ? `<button class="btn" type="button" data-act="promote" data-id="${m.id}" style="min-height:40px">${I.ok}${esc(t('promote'))}</button>` : ''}</div>`).join('')}</div></section>`;
}
/* ---- bureau phone numbers ---- */
const PH_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
const WA_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21l1.7-5A9 9 0 1 1 8 19.4z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a4 4 0 0 1-2-2l1-1-1-2z"/></svg>';
const phDigits = (p) => { const d = (p || '').replace(/\D/g, ''); return d.length === 8 ? '216' + d : d; };
const phShow = (p) => { const d = (p || '').replace(/\D/g, ''); return d.length === 8 ? d.replace(/(\d{2})(\d{3})(\d{3})/, '$1 $2 $3') : p; };
const ROLE_ORDER = ['president', 'vp', 'secretary', 'treasurer', 'treasurer_deputy', 'hr_deputy'];
function contactsCard() {
  const list = S.members.filter((m) => m.phone && inBureau(m))
    .sort((a, b) => ((ROLE_ORDER.indexOf(a.role) + 1 || 9) - (ROLE_ORDER.indexOf(b.role) + 1 || 9)) || a.name.localeCompare(b.name));
  if (!list.length) return '';
  return `<section class="card" style="margin-top:14px"><h2>${PH_SVG.replace('width="18" height="18"', 'width="22" height="22"')} ${esc(t('contactsT'))}</h2><div class="list">${list.map((m) => `<div class="row">${av(m)}<div class="grow"><b>${esc(m.name)}</b><small>${esc(roleLbl(m))} · <span dir="ltr">${esc(phShow(m.phone))}</span></small></div><a class="btn gh" href="tel:+${phDigits(m.phone)}" aria-label="${esc(t('call') + ' ' + m.name)}" style="min-height:40px;padding:0 12px">${PH_SVG}</a><a class="btn gh" href="https://wa.me/${phDigits(m.phone)}" target="_blank" rel="noopener" aria-label="${esc('WhatsApp ' + m.name)}" style="min-height:40px;padding:0 12px">${WA_SVG}</a></div>`).join('')}</div></section>`;
}
function profile(id, page) {
  const m = mem(id); if (!m) return '';
  const s = mst(id), bought = S.vest.sales.filter((x) => x.who === id).reduce((a, x) => a + x.qty, 0), now = curM();
  const canEdit = !page && can('members') && (m.id !== ME.id || ME.is_admin);
  const phLine = m.phone ? `<p style="margin:10px 0 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><a class="btn gh" href="tel:+${phDigits(m.phone)}" style="min-height:38px">${PH_SVG}<span dir="ltr">${esc(phShow(m.phone))}</span></a><a class="btn gh" href="https://wa.me/${phDigits(m.phone)}" target="_blank" rel="noopener" style="min-height:38px">${WA_SVG}WhatsApp</a></p>` : '';
  return `<div style="display:flex;gap:14px;align-items:center;margin-bottom:16px;flex-wrap:wrap"><div class="av g" style="width:64px;height:64px;font-size:20px">${esc(ini(m.name))}</div><div style="flex:1"><h2 style="margin:0;font-size:${page ? 'clamp(28px,4vw,40px)' : '24px'}">${esc(m.name)}</h2><span style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><span class="pill g">${esc(roleLbl(m))}</span>${comPill(m.com)}</span><small style="display:block;color:var(--mut);margin-top:6px">${esc(m.email)}${m.linked ? '' : ' · ' + esc(t('invited'))}</small></div></div>
 <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">${ring(s.rate, 110, 12, '#ffc21a', `<div class="num" style="font-size:26px">${s.rate ?? '–'}${s.rate != null ? '%' : ''}</div>`)}<div class="g3" style="flex:1;gap:8px;grid-template-columns:repeat(3,minmax(0,1fr))">${['p', 'e', 'a'].map((k) => `<div class="card" style="padding:12px;text-align:center"><div class="num" style="font-size:26px;color:${k === 'p' ? 'var(--g)' : k === 'e' ? 'var(--pk)' : '#fff'}">${s[k]}</div><small style="color:var(--mut)">${esc(t(k))}</small></div>`).join('')}</div></div>
 <h3 style="font-size:15px;margin:18px 0 8px;color:var(--mut)">${esc(t('dues'))}</h3><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px">${TRIS.map((k) => { const d = dueInfo(m, k); const bg = d.st === 'paid' ? 'var(--g)' : d.st === 'due' ? 'rgba(255,111,156,.35)' : 'rgba(255,255,255,.1)'; return `<div style="border-radius:10px;padding:8px 6px;text-align:center;background:${bg};color:${d.st === 'paid' ? '#2a0a12' : 'inherit'};opacity:${d.st === 'future' || d.st === 'na' ? 0.5 : 1}"><small style="display:block;font-weight:700;text-transform:capitalize">${esc(triLbl(k))}</small><b class="num" style="font-size:13px">${d.st === 'na' ? '–' : d.st === 'free' ? esc(t('exempt')) : esc(money(d.amt))}</b></div>`; }).join('')}</div>
 <p style="margin:16px 0 0;display:flex;gap:8px;align-items:center">${I.vests.replace('<svg', '<svg width="20" height="20" style="color:var(--g)"')}<b class="num">${bought}</b><small style="color:var(--mut)">${esc(t('bought'))}</small></p>${phLine}
 ${canEdit ? `<form class="f" id="fRole" data-id="${m.id}" style="margin-top:18px;border-top:1px solid var(--line);padding-top:16px">${inp('f_n', 'name', 'text', m.name)}${inp('f_ph', 'phoneL', 'tel', m.phone || '', false, 'maxlength="20" inputmode="tel" placeholder="29 000 000"')}<div class="two">${sel('f_r', 'role', roleOpts(m.role))}${sel('f_c', 'com', comSelect(m))}</div><div class="acts"><button class="btn gh" type="button" data-act="delMem" data-id="${m.id}">${esc(t('removeMem'))}</button><button class="btn" type="submit">${esc(t('save'))}</button></div></form>` : ''}`;
}
function vMe() {
  return ph('me', `<button class="btn gh" type="button" data-act="logout">${I.out}${esc(t('logout'))}</button>`) + `<section class="card">${profile(ME.id, true)}</section>${pushCard(false)}
 <section class="card" style="margin-top:14px"><h2>${PH_SVG.replace('width="18" height="18"', 'width="22" height="22"')} ${esc(t('myPhone'))}</h2><form class="f" id="fPhone">${inp('my_ph', 'phoneL', 'tel', (mem(ME.id) || {}).phone || '', false, 'maxlength="20" inputmode="tel" placeholder="29 000 000"')}<p class="note" style="margin:0">${esc(t(inBureau(ME) ? 'phoneHintB' : 'phoneHint'))}</p><div class="acts"><button class="btn" type="submit">${esc(t('save'))}</button></div></form></section>
 <section class="card" style="margin-top:14px"><h2>${esc(t('myTasks'))}</h2><div class="list">${S.tasks.filter((k) => k.who === ME.id).sort((a, b) => a.done - b.done || a.due.localeCompare(b.due)).map(taskRow).join('') || empty('noTasks')}</div></section>
 ${can('club') ? `<section class="card" style="margin-top:14px"><h2>${I.gear.replace('<svg', '<svg width="20" height="20"')} ${esc(t('settings'))}</h2><form class="f" id="fSettings">${isPres() ? inp('s_name', 'clubName', 'text', S.club.name) : ''}<div class="two">${inp('s_fee', 'feeL', 'number', S.club.fee, true, 'min="0" step="0.5"')}${inp('s_late', 'lateL', 'number', S.club.late_fee ?? 5, true, 'min="0" step="0.5"')}</div><div class="two">${inp('s_vp', 'vestPrice', 'number', S.club.vest_price, true, 'min="0" step="0.5"')}${inp('s_vpp', 'vestPriceP', 'number', S.club.vest_price_perso ?? 30, true, 'min="0" step="0.5"')}</div><div class="acts"><button class="btn" type="submit">${esc(t('save'))}</button></div></form></section>` : ''}
 <p class="note">LeoTrack · ${esc(S.club.name)}</p>`;
}

function vDues() {
  const k = TRIS.includes(UI.duesT) ? UI.duesT : curT(), rows = S.members.map((m) => [m, dueInfo(m, k)]);
  const exp = expIn(k), p = paidIn(k), got = rows.filter(([, d]) => d.st === 'paid').reduce((a, [, d]) => a + d.amt, 0), late = rows.filter(([, d]) => d.st === 'due');
  const right = (d) => d.st === 'paid' ? `<span class="pill ok">${I.ok}${esc(money(d.amt))}</span>` : d.st === 'due' ? `<span style="text-align:end"><span class="pill bad">${esc(money(d.amt))}</span>${d.late ? `<small style="display:block;color:var(--pk);margin-top:3px">${esc(t('lateM', { n: d.late }))}</small>` : ''}</span>` : d.st === 'future' ? `<span class="pill">${esc(money(d.amt))}</span>` : `<span class="pill">${esc(t(d.st === 'na' ? 'notMemYet' : 'exempt'))}</span>`;
  const sub = (m, d) => [m.joined && mi(m.joined.slice(0, 7)) > mi(TRIS[0]) ? t('since', { m: mN(m.joined.slice(0, 7)) }) : '', m.dues_amount != null ? t('customB', { f: money(m.dues_amount) }) : '', d.st === 'paid' && d.at ? t('paidOn', { d: fd(d.at, { day: 'numeric', month: 'short' }) }) : ''].filter(Boolean).join(' · ');
  return ph('dues', roTag('dues')) + `
 <div class="seg2" style="flex-wrap:wrap">${TRIS.map((x) => `<button type="button" data-act="dt" data-k="${x}" aria-pressed="${x === k}" style="text-transform:capitalize">${esc(triLbl(x))}</button>`).join('')}</div>
 <div class="g3">
  <section class="card" style="display:flex;align-items:center;gap:20px">${ring((p / (exp || 1)) * 100, 130, 13, '#ffc21a', `<div class="num" style="font-size:32px">${p}<span style="color:var(--mut);font-size:19px">/${exp}</span></div>`)}<div><small style="color:var(--mut);font-weight:700;text-transform:capitalize">${esc(triLbl(k))}</small><div class="num" style="font-size:28px;margin-top:4px">${esc(money(got))}</div><small style="color:var(--mut)">${esc(t('triRule', { b: money(FEE()), l: money(LATE()) }))}</small></div></section>
  ${tile(icoBox('dues'), esc(money(duesTotal())), t('collected'))}
  ${tile(`<div class="ico" style="background:rgba(255,111,156,.16);color:var(--pk)">${I.bell}</div>`, esc(money(owedIn(k))), t('owed') + ' · ' + triLbl(k))}
 </div>
 <div class="g2" style="margin-top:14px">
  <section class="card"><h2>${esc(t('perTri'))}</h2><div class="cols">${TRIS.map((x) => { const v = paidIn(x), e = expIn(x) || 1, fut = mi(x) > nowI(); return `<div><em>${fut ? '' : v}</em><i class="${fut ? 'z' : ''}" style="height:${fut ? 3 : (v / e) * 100}%"></i><span style="text-transform:capitalize">${esc(mS(x))}</span></div>`; }).join('')}</div></section>
  <section class="card"><h2><span>${esc(t('unpaid'))} <span class="pill bad">${late.length}</span></span>${late.length ? `<button class="btn" type="button" data-act="remind" style="min-height:40px">${I.copy}${esc(t('remind'))}</button>` : ''}</h2>
  <div style="display:flex;flex-wrap:wrap;gap:8px">${late.map(([m, d]) => `<span class="pill" style="padding:4px 12px 4px 4px;font-size:13.5px"><span class="av" style="width:28px;height:28px;font-size:11px">${esc(ini(m.name))}</span>${esc(first(m.name))} · ${esc(money(d.amt))}</span>`).join('') || `<span class="pill ok">${I.ok}100%</span>`}</div></section>
 </div>
 <section class="card" style="margin-top:14px"><h2>${esc(t('members'))}</h2><div class="list">${rows.map(([m, d]) => `<button type="button" class="row" data-act="payS" data-m="${m.id}" data-k="${k}" style="width:100%;text-align:start;background:none;color:inherit;font:inherit;cursor:pointer" ${can('dues') || m.id === ME.id ? '' : 'disabled'}>${av(m)}<div class="grow"><b>${esc(m.name)}</b>${sub(m, d) ? `<small>${esc(sub(m, d))}</small>` : ''}</div>${right(d)}</button>`).join('') || empty('noMembers')}</div></section>`;
}
function paySheet(mid, k) {
  const m = mem(mid); if (!m) return; const d = dueInfo(m, k), mine = can('dues');
  let body = '';
  if (d.st === 'paid') body = `<div class="row"><div class="ico">${I.ok}</div><div class="grow"><b class="num">${esc(money(d.amt))}</b><small>${esc(d.at ? t('paidOn', { d: fd(d.at, { day: 'numeric', month: 'long' }) }) : t('paid'))}</small></div></div>${mine ? `<div class="acts"><button class="btn gh" type="button" data-act="unpay" data-m="${mid}" data-k="${k}">${esc(t('unpay'))}</button></div>` : ''}`;
  else if (d.st === 'due' || d.st === 'future') body = `<div class="list" style="margin-bottom:12px"><div class="row"><div class="grow">${esc(t('baseL'))}</div><b class="num">${esc(money(d.base))}</b></div>${d.late ? `<div class="row"><div class="grow">${esc(t('lateCalc', { n: d.late, l: money(LATE()) }))}</div><b class="num" style="color:var(--pk)">+${esc(money(d.late * LATE()))}</b></div>` : ''}<div class="row"><div class="grow"><b>${esc(t('totalNow'))}</b></div><b class="num" style="font-size:20px">${esc(money(d.amt))}</b></div></div>${mine ? `<form class="f" id="fPay" data-m="${mid}" data-k="${k}">${inp('p_amt', 'amount', 'number', d.amt, true, 'min="0" step="0.5"')}<div class="acts"><button class="btn gh" type="button" data-act="close">${esc(t('cancel'))}</button><button class="btn" type="submit">${I.ok}${esc(t('cashIn'))}</button></div></form>` : ''}`;
  else body = `<p class="note">${esc(t(d.st === 'na' ? 'notMemYet' : 'exempt'))}</p>`;
  const setF = mine ? `<h3 style="font-size:15px;margin:20px 0 8px;color:var(--mut)">${esc(t('memDues'))}</h3><form class="f" id="fMemDues" data-m="${mid}" data-k="${k}"><div class="two">${inp('md_j', 'joinedL', 'month', m.joined ? m.joined.slice(0, 7) : '', false)}${inp('md_a', 'customL', 'number', m.dues_amount == null ? '' : m.dues_amount, false, `min="0" step="0.5" placeholder="${esc(String(FEE()))}"`)}</div><p class="note" style="margin:0">${esc(t('customHint', { f: money(FEE()) }))}</p><div class="acts"><button class="btn gh" type="submit">${esc(t('save'))}</button></div></form>` : '';
  modal(`<h2>${esc(m.name)}</h2><p style="margin:-6px 0 14px;color:var(--mut);text-transform:capitalize">${esc(t('dues'))} · ${esc(triLbl(k))}</p>${body}${setF}${d.st === 'due' || d.st === 'future' ? '' : `<div class="acts"><button class="btn gh" type="button" data-act="close">${esc(t('close'))}</button></div>`}`);
}

const VEST = `<svg viewBox="0 0 200 200" width="150" height="150" aria-hidden="true"><defs><linearGradient id="vy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff176"/><stop offset="1" stop-color="#ffc21a"/></linearGradient><linearGradient id="vs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7f9"/><stop offset="1" stop-color="#b9c4cc"/></linearGradient><clipPath id="vc"><path d="M62 28h24q4 40 14 64v86H52q-12 0-12-12V88q16-10 20-32zM138 28h-24q-4 40-14 64v86h48q12 0 12-12V88q-16-10-20-32z"/></clipPath></defs><ellipse cx="100" cy="186" rx="64" ry="8" fill="#000" opacity=".3"/><g clip-path="url(#vc)"><rect x="30" y="20" width="140" height="170" fill="url(#vy)"/><rect x="100" y="20" width="70" height="170" fill="#e6a800" opacity=".35"/><rect x="30" y="118" width="140" height="13" fill="url(#vs)"/><rect x="30" y="146" width="140" height="13" fill="url(#vs)"/><rect x="66" y="20" width="11" height="100" fill="url(#vs)"/><rect x="123" y="20" width="11" height="100" fill="url(#vs)"/></g><path d="M100 92v86" stroke="#8a6200" stroke-width="2.5" stroke-dasharray="4 4"/></svg>`;
function vVests() {
  const v = S.vest, sold = vSold(), left = Math.max(0, v.stock - sold), bySize = SIZES.map((z) => [z, v.sales.filter((x) => x.size === z).reduce((a, x) => a + x.qty, 0)]), mx = Math.max(1, ...bySize.map((x) => x[1]));
  const months = MONTHS.filter((x) => x <= curM()), pm = months.map((x) => v.sales.filter((s) => s.date.startsWith(x)).reduce((a, s) => a + s.qty, 0)), pmx = Math.max(1, ...pm);
  return ph('vests', roTag('vests')) + `
 <div class="g3">
  <section class="card span2" style="display:flex;align-items:center;gap:clamp(12px,3vw,30px);flex-wrap:wrap;background:radial-gradient(380px circle at var(--cx,30%) var(--cy,30%),rgba(255,194,26,.3),transparent 60%),linear-gradient(135deg,rgba(143,26,61,.9),rgba(60,8,26,.9))">
   ${VEST}<div style="flex:1;min-width:180px"><div class="num" style="font-size:clamp(44px,7vw,72px);color:var(--g)">${sold}</div><small style="color:var(--mut);font-weight:700">${esc(t('sold'))}</small><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><span class="pill g">${esc(t('vStd'))} · ${esc(money(v.price))}</span><span class="pill">${esc(t('vPerso'))} · ${esc(money(v.pricePerso))}</span></div>
   <div class="bar" style="height:12px;margin-top:14px"><i class="cp" style="width:${v.stock ? Math.min(100, (sold / v.stock) * 100) : 0}%"></i></div>
   <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:13px;color:var(--mut)"><span>${left} ${esc(t('left'))}</span><span>${v.stock}</span></div>
   ${can('vests') ? `<button class="btn gh" type="button" data-act="restock" style="margin-top:12px;min-height:40px">${I.box}${esc(t('restock'))}</button>` : ''}</div>
  </section>
  <div class="stack">${tile(icoBox('budget'), esc(money(vPaid())), t('revenue'))}${tile(`<div class="ico" style="background:rgba(255,111,156,.16);color:var(--pk)">${I.bell}</div>`, esc(money(vOwed())), t('owed'))}</div>
 </div>
 <div class="g2" style="margin-top:14px">
  <section class="card"><h2>${esc(t('sizes'))}</h2>${bySize.map(([z, n]) => `<div class="hb"><b class="num">${z}</b><div class="t"><i style="width:${(n / mx) * 100}%;background:linear-gradient(90deg,#ff9f1a,#ffd75a)"></i></div><b class="num">${n}</b></div>`).join('')}</section>
  <section class="card"><h2>${esc(t('perMonth'))}</h2><div class="cols" style="height:130px">${months.map((x, i) => `<div><em>${pm[i]}</em><i style="height:${(pm[i] / pmx) * 100}%"></i><span>${esc(mS(x)).slice(0, 3)}</span></div>`).join('')}</div></section>
 </div>
 <section class="card" style="margin-top:14px"><h2>${esc(t('sales'))}<span class="pill">${v.sales.length}</span></h2><div class="list">
 ${v.sales.map((x) => `<div class="row"><div class="av ${x.who ? '' : 'g'}">${esc(ini(buyerName(x) || '?'))}</div><div class="grow"><b>${esc(buyerName(x))}</b><small>${esc(fd(x.date))} · ${esc(t(x.kind === 'perso' ? 'vPerso' : 'vStd'))}${x.text ? ' « ' + esc(x.text) + ' »' : ''} · ${esc(money(x.qty * x.unit))}</small></div><span class="pill">${esc(x.size)}${x.qty > 1 ? ' ×' + x.qty : ''}</span><button type="button" class="pill ${x.paid ? 'ok' : 'bad'}" style="border:0;min-height:32px" data-act="vpaid" data-id="${x.id}" ${can('vests') ? '' : 'disabled'}>${esc(t(x.paid ? 'paid' : 'unpaid'))}</button>${can('vests') ? `<button class="ib" type="button" data-act="delSale" data-id="${x.id}" aria-label="${esc(t('del'))}">${I.x}</button>` : ''}</div>`).join('') || empty('noData')}
 </div></section>`;
}

function vBudget() {
  const f = fin(), cats = {}; S.tx.filter((x) => x.amount < 0).forEach((x) => (cats[x.cat] = (cats[x.cat] || 0) - x.amount)); const cmx = Math.max(1, ...Object.values(cats));
  const tot = f.inc + f.out || 1;
  return ph('budget', roTag('budget')) + `
 <div class="g3">
  <section class="card" style="background:radial-gradient(380px circle at var(--cx,20%) var(--cy,20%),rgba(255,194,26,.3),transparent 60%),linear-gradient(135deg,rgba(143,26,61,.9),rgba(60,8,26,.9))"><small style="color:var(--mut);font-weight:700">${esc(t('balance'))}</small><div class="num" style="font-size:clamp(40px,6vw,60px);margin:8px 0 14px">${esc(money(f.bal))}</div><div class="bar" style="height:12px"><i class="cp" style="width:${(f.inc / tot) * 100}%"></i><i class="ce" style="width:${(f.out / tot) * 100}%"></i></div></section>
  ${tile(`<div class="ico" style="background:rgba(107,227,168,.15);color:var(--ok)">${I.plus}</div>`, esc(money(f.inc)), t('income'))}
  ${tile(`<div class="ico" style="background:rgba(255,111,156,.16);color:var(--pk)">${I.minus}</div>`, esc(money(f.out)), t('expense'))}
 </div>
 <div class="g3" style="margin-top:14px">
  <section class="card span2"><h2>${esc(t('perMonth'))}</h2><div class="chart" data-chart="money" style="height:210px"></div><div class="leg"><span><i class="cp"></i>${esc(t('income'))}</span><span><i class="ce"></i>${esc(t('expense'))}</span></div></section>
  <section class="card"><h2>${esc(t('byCat'))}</h2>${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="hb"><span>${esc(t('c_' + c))}</span><div class="t"><i style="width:${(v / cmx) * 100}%;background:var(--pk)"></i></div><b class="num" style="font-size:13px">${esc(money(v))}</b></div>`).join('') || empty('noData')}</section>
 </div>
 <section class="card" style="margin-top:14px"><h2>${esc(t('ledger'))}</h2><div class="list">
  <div class="row"><div class="ico">${I.dues}</div><div class="grow"><b>${esc(t('autoDues'))}</b><small>${esc(t('auto'))}</small></div><span class="amt in">+${esc(money(duesTotal()))}</span></div>
  <div class="row"><div class="ico">${I.vests}</div><div class="grow"><b>${esc(t('autoVests'))}</b><small>${esc(t('auto'))}</small></div><span class="amt in">+${esc(money(vPaid()))}</span></div>
  ${S.tx.map((x) => `<div class="row">${dc(x.date)}<div class="grow"><b>${esc(x.label)}</b><small>${esc(t('c_' + x.cat))}</small></div><span class="amt ${x.amount > 0 ? 'in' : 'out'}">${x.amount > 0 ? '+' : '−'}${esc(money(Math.abs(x.amount)))}</span>${can('budget') ? `<button class="ib" type="button" data-act="delTx" data-id="${x.id}" aria-label="${esc(t('del'))}">${I.x}</button>` : ''}</div>`).join('')}
 </div></section>`;
}

function vBoard() {
  const anns = [...S.ann].sort((a, b) => b.pin - a.pin || b.date.localeCompare(a.date));
  let ks = S.tasks; const f = UI.taskF;
  if (f === 'mine') ks = ks.filter((k) => k.who === ME.id); else if (f === 'open') ks = ks.filter((k) => !k.done); else if (com(f)) ks = ks.filter((k) => k.com === f);
  ks = [...ks].sort((a, b) => a.done - b.done || a.due.localeCompare(b.due));
  const tab = UI.bTab;
  return ph('board') + `<div class="seg2">${['ann', 'tasks'].map((k) => `<button type="button" data-act="btab" data-k="${k}" aria-pressed="${tab === k}">${esc(t(k))}</button>`).join('')}</div>
 ${tab === 'ann' ? `<div class="g3">${anns.map((a) => `<article class="card">${a.pin ? `<span class="pill g" style="margin-bottom:10px">${esc(t('pinned'))}</span>` : ''}<h3 style="font-size:20px">${esc(T_(a, 'title'))}</h3><p style="margin:8px 0 4px;color:var(--mut);white-space:pre-line">${esc(T_(a, 'body'))}</p>${trNote(a)}<div style="height:8px"></div><div style="display:flex;justify-content:space-between;align-items:center"><small style="color:var(--mut)">${esc(fd(a.date))}</small>${can('board') ? `<button class="ib" type="button" data-act="delAnn" data-id="${a.id}" aria-label="${esc(t('del'))}">${I.x}</button>` : ''}</div></article>`).join('') || empty('noAnn')}</div>`
      : `<section class="card"><div class="seg2">${['mine', 'open', 'all'].map((x) => `<button type="button" data-act="tf" data-f="${x}" aria-pressed="${f === x}">${esc(t(x))}</button>`).join('')}${S.coms.filter((c) => inBureau(ME) || c.id === ME.com).map((c) => `<button type="button" data-act="tf" data-f="${c.id}" aria-pressed="${f === c.id}" title="${esc(tr(c.name))}" aria-label="${esc(tr(c.name))}" style="${f === c.id ? `background:${esc(c.color)}` : `color:${esc(c.color)}`}">${I[c.icon] || I.coms}</button>`).join('')}</div><div class="list">${ks.map(taskRow).join('') || empty('noTasks')}</div></section>`}`;
}

/* ---------------- charts ---------------- */
function drawCharts() {
  document.querySelectorAll('[data-chart]').forEach((el) => {
    const w = el.clientWidth, h = el.clientHeight; if (!w) return; const k = el.dataset.chart;
    const pl = 30, pr = 12, pt = 24, pb = 28, iw = w - pl - pr, ih = h - pt - pb; let s = '';
    const grid = (vals, fmt) => vals.map((v) => { const y = pt + ih - (v / (vals[vals.length - 1] || 1)) * ih; return `<line x1="${pl}" x2="${w - pr}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.08)"/><text x="${pl - 6}" y="${y + 4}" text-anchor="end">${fmt(v)}</text>`; }).join('');
    if (k === 'trend') {
      const ev = doneEv().slice(-10); if (!ev.length) return;
      const pts = ev.map((e, i) => { const c = evCount(e); return [pl + (ev.length === 1 ? iw / 2 : (i * iw) / (ev.length - 1)), pt + ih - (c.p / c.n) * ih, Math.round((c.p / c.n) * 100), e]; });
      const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      s = `<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc21a" stop-opacity=".45"/><stop offset="1" stop-color="#ffc21a" stop-opacity="0"/></linearGradient></defs>${grid([0, 50, 100], (v) => v + '%')}<path d="${line} L${pts[pts.length - 1][0]} ${pt + ih} L${pts[0][0]} ${pt + ih}Z" fill="url(#ag)"/><path d="${line}" fill="none" stroke="#ffc21a" stroke-width="3" stroke-linejoin="round"/>` + pts.map((p) => `<g><title>${esc(p[3].title)}: ${p[2]}%</title><circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#16050d" stroke="#ffc21a" stroke-width="3"/><text class="v" x="${p[0]}" y="${p[1] - 12}" text-anchor="middle">${p[2]}%</text><text x="${p[0]}" y="${h - 8}" text-anchor="middle">${esc(fd(p[3].date))}</text></g>`).join('');
    }
    if (k === 'events') {
      const ev = doneEv().slice(-10), n = Math.max(1, ...ev.map((e) => evCount(e).n), S.members.length); if (!ev.length) return; const step = iw / ev.length, bw = Math.min(46, step * 0.62);
      s = grid([0, Math.round(n / 2), n], (v) => v) + ev.map((e, i) => { const c = evCount(e), x = pl + i * step + (step - bw) / 2; let y = pt + ih; const seg = [['p', '#ffc21a'], ['e', '#ff6f9c'], ['a', 'rgba(255,255,255,.22)']].map(([kk, col]) => { const hh = (c[kk] / n) * ih; y -= hh; return hh ? `<rect x="${x}" y="${y}" width="${bw}" height="${hh}" rx="${Math.min(6, bw / 4)}" fill="${col}"/>` : ''; }).join(''); const ph_ = (c.p / n) * ih; return `<g><title>${esc(T_(e, 'title'))} — ${esc(t('p'))} ${c.p} · ${esc(t('e'))} ${c.e} · ${esc(t('a'))} ${c.a}</title>${seg}<text class="v" x="${x + bw / 2}" y="${pt + ih - ph_ + (ph_ > 22 ? 16 : -6)}" text-anchor="middle" style="fill:${ph_ > 22 ? '#2a1300' : '#fff'}">${c.p}</text><text x="${x + bw / 2}" y="${h - 8}" text-anchor="middle">${esc(fd(e.date))}</text></g>`; }).join('');
    }
    if (k === 'money') {
      const ms = MONTHS.filter((x) => x <= curM());
      const data = ms.map((x) => { const inc = S.tx.filter((q) => q.amount > 0 && q.date.startsWith(x)).reduce((a, q) => a + q.amount, 0) + S.duesList.filter((d) => d.at.startsWith(x)).reduce((a, d) => a + d.amount, 0) + S.vest.sales.filter((v) => v.paid && v.date.startsWith(x)).reduce((a, v) => a + v.qty * v.unit, 0); const out = S.tx.filter((q) => q.amount < 0 && q.date.startsWith(x)).reduce((a, q) => a - q.amount, 0); return [x, inc, out]; });
      const mx = Math.max(100, ...data.map((d) => Math.max(d[1], d[2]))); const top = Math.ceil(mx / 200) * 200; const step = iw / data.length, bw = Math.min(22, step * 0.32);
      s = [0, top / 2, top].map((v) => { const y = pt + ih - (v / top) * ih; return `<line x1="${pl}" x2="${w - pr}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.08)"/><text x="${pl - 6}" y="${y + 4}" text-anchor="end">${v >= 1000 ? v / 1000 + 'k' : v}</text>`; }).join('') + data.map(([x, inc, out], i) => { const cx = pl + i * step + step / 2, hi = (inc / top) * ih, ho = (out / top) * ih; return `<g><title>${esc(mN(x))}: +${inc} / −${out} ${esc(t('cur'))}</title><rect x="${cx - bw - 2}" y="${pt + ih - hi}" width="${bw}" height="${Math.max(2, hi)}" rx="5" fill="#ffc21a"/><rect x="${cx + 2}" y="${pt + ih - ho}" width="${bw}" height="${Math.max(2, ho)}" rx="5" fill="#ff6f9c"/><text x="${cx}" y="${h - 8}" text-anchor="middle">${esc(mS(x)).slice(0, 4)}</text></g>`; }).join('');
    }
    el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t(k === 'money' ? 'perMonth' : k === 'trend' ? 'trend' : 'byEvent'))}">${s}</svg>`;
  });
}

/* ---------------- QR check-in ---------------- */
let qrTimer = null;
const checkinURL = (eid, code) => `${location.origin}${location.pathname}#checkin/${eid}/${code}`;
async function qrSheet(id) {
  const e = S.events.find((x) => x.id === id); if (!e) return;
  modal(`<h2>${esc(t('qr'))}</h2><p style="margin:-6px 0 14px;color:var(--mut)">${esc(T_(e, 'title'))}</p><div class="qrbox" id="qrImg"><div style="display:grid;place-items:center;height:240px"><div class="spin" style="border-color:rgba(0,0,0,.1);border-top-color:#6e0f2c"></div></div></div><div style="text-align:center;margin-top:14px"><div class="num" id="qrCode" style="font-size:44px;letter-spacing:.2em;direction:ltr"></div><div class="bar" style="max-width:290px;margin:10px auto 6px"><i class="cp" id="qrBar"></i></div><small id="qrLeft" style="color:var(--mut)"></small></div><div style="display:flex;justify-content:center;margin-top:14px"><span class="pill g" id="qrCount"></span></div><div class="acts"><button class="btn" type="button" data-act="close">${esc(t('close'))}</button></div>`);
  let left = 0, code = '', tick = 0, busy = false;
  const fetchCode = async () => { if (busy) return; busy = true; try { const r = await q(sb.rpc('current_checkin_code', { eid: id })); code = r.code; left = r.seconds_left; const qq = qrcode(0, 'M'); qq.addData(checkinURL(id, code)); qq.make(); if ($('#qrImg')) { $('#qrImg').innerHTML = qq.createSvgTag({ cellSize: 6, margin: 1, scalable: true }); $('#qrCode').textContent = code; } } catch (err) { toast(errMsg(err)); } busy = false; };
  const refreshCount = async () => { try { const sum = await q(sb.rpc('attendance_summary')); const r = sum.find((s) => s.event_id === id); if ($('#qrCount')) $('#qrCount').textContent = (r ? r.p : 0) + ' ' + t('present'); } catch (err) { } };
  await fetchCode(); refreshCount();
  clearInterval(qrTimer);
  qrTimer = setInterval(() => { if (!$('#qrImg')) { clearInterval(qrTimer); return; } left -= 1; tick++; if (left <= 0) fetchCode(); if (tick % 4 === 0) refreshCount(); $('#qrBar').style.width = (Math.max(0, left) / 30) * 100 + '%'; $('#qrLeft').textContent = t('newCode', { s: Math.max(0, left) }); }, 1000);
}
let scanStream = null, scanRAF = null;
function stopScan() { if (scanRAF) cancelAnimationFrame(scanRAF); scanRAF = null; if (scanStream) scanStream.getTracks().forEach((tk) => tk.stop()); scanStream = null; }
async function doCheckin(eid, code) {
  try { const ok = await q(sb.rpc('checkin', { eid, code: String(code).trim() })); if (ok) { closeModal(); await load(); render(); toast(t('checked')); } else toast(t('badCode')); return ok; }
  catch (e) { toast(t('error') + ' — ' + errMsg(e)); return false; }
}
function scanSheet(eid) {
  const e = S.events.find((x) => x.id === eid); if (!e) return;
  modal(`<h2>${esc(t('here'))}</h2><p style="margin:-6px 0 16px;color:var(--mut)">${esc(T_(e, 'title'))}</p>
 <div class="scanbox" id="scanBox" hidden><video id="scanVid" playsinline muted></video><i></i></div>
 <div style="display:flex;justify-content:center;margin:12px 0"><button class="btn gh" type="button" data-act="startScan">${I.cam}${esc(t('scanQR'))}</button></div>
 <form class="f" id="fCheck" data-ev="${eid}"><label for="ck">${esc(t('scan'))}<input id="ck" inputmode="numeric" maxlength="4" autocomplete="off" required style="text-align:center;font:800 34px Sora,sans-serif;letter-spacing:.3em;direction:ltr;min-height:70px"></label><div class="acts"><button class="btn gh" type="button" data-act="close">${esc(t('cancel'))}</button><button class="btn" type="submit">${I.ok}${esc(t('here'))}</button></div></form>`);
}
async function startScan() {
  const box = $('#scanBox'), vid = $('#scanVid'); if (!box) return;
  try {
    scanStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    box.hidden = false; vid.srcObject = scanStream; await vid.play();
    const cv = document.createElement('canvas'), ctx = cv.getContext('2d', { willReadFrequently: true });
    const loop = () => {
      if (!scanStream) return;
      if (vid.readyState === vid.HAVE_ENOUGH_DATA) {
        cv.width = vid.videoWidth; cv.height = vid.videoHeight; ctx.drawImage(vid, 0, 0, cv.width, cv.height);
        const img = ctx.getImageData(0, 0, cv.width, cv.height); const r = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
        if (r && r.data) { const m = r.data.match(/#checkin\/([0-9a-f-]{36})\/(\d{4})/i); if (m) { stopScan(); doCheckin(m[1], m[2]); return; } }
      }
      scanRAF = requestAnimationFrame(loop);
    };
    loop();
  } catch (e) { toast(t('noCam')); }
}

/* ---------------- forms ---------------- */
const form = (id, ttl, body) => `<h2>${esc(t(ttl))}</h2><form class="f" id="${id}">${body}<div class="acts"><button class="btn gh" type="button" data-act="close">${esc(t('cancel'))}</button><button class="btn" type="submit">${esc(t('save'))}</button></div></form>`;
const inp = (id, l, type = 'text', val = '', req = true, extra = '') => `<label for="${id}">${esc(t(l))}<input id="${id}" type="${type}" value="${esc(val)}" ${req ? 'required' : ''} ${extra}></label>`;
const sel = (id, l, o) => `<label for="${id}">${esc(t(l))}<select id="${id}">${o}</select></label>`;
const comOpts = (only, selc) => S.coms.filter((c) => !only || canCom(c.id) || can('board')).map((c) => `<option value="${c.id}" ${c.id === selc ? 'selected' : ''}>${esc(tr(c.name))}</option>`).join('');
const OPEN = {
  addEv: () => modal(form('fEv', 'addEv', inp('f_t', 'title', 'text', '', true, 'maxlength="140"') + `<div class="two">${inp('f_d', 'date', 'date', today())}${inp('f_h', 'time', 'time', '10:00')}</div>` + inp('f_p', 'place', 'text', '', false) + `<div class="two">${sel('f_y', 'type', ['service', 'meeting', 'fund'].map((x) => `<option value="${x}">${esc(t(x))}</option>`).join(''))}${sel('f_c', 'organizer', `<option value="">—</option>` + comOpts(false))}</div>` + sel('f_m', 'attendanceL', `<option value="1">${esc(t('mandatory'))}</option><option value="0">${esc(t('optional'))}</option>`) + `<p class="note" style="margin:0">${esc(t('mandHint'))}</p>`)),
  addAnn: () => modal(form('fAnn', 'addAnn', inp('f_t', 'title', 'text', '', true, 'maxlength="140"') + `<label for="f_b">${esc(t('body'))}<textarea id="f_b" rows="4" maxlength="2000"></textarea></label><label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" id="f_pin" style="width:22px;height:22px;min-height:0"> ${esc(t('pinned'))}</label>`)),
  addTask: (b) => { const pre = (b && b.dataset.c) || (headOf(ME.id) || {}).id; modal(form('fTask', 'addTask', inp('f_t', 'title', 'text', '', true, 'maxlength="140"') + sel('f_c', 'com', comOpts(true, pre)) + `<div class="two">${sel('f_w', 'assignee', `<option value="">—</option>` + S.members.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join(''))}${inp('f_d', 'due', 'date', today())}</div>`)); },
  addTx: () => modal(form('fTx', 'addTx', inp('f_t', 'label', 'text', '', true, 'maxlength="140"') + `<div class="two">${sel('f_k', 'kind', `<option value="out">${esc(t('expense'))}</option><option value="in">${esc(t('income'))}</option>`)}${inp('f_a', 'amount', 'number', '', true, 'min="0" step="0.001" inputmode="decimal"')}</div><div class="two">${sel('f_c', 'cat', ['supplies', 'transport', 'event', 'vests', 'donation', 'fund', 'other'].map((c) => `<option value="${c}">${esc(t('c_' + c))}</option>`).join(''))}${inp('f_d', 'date', 'date', today())}</div>`)),
  addMem: () => modal(form('fMem', 'addMem', inp('f_t', 'name', 'text', '', true, 'minlength="2" maxlength="80"') + inp('f_e', 'email', 'email') + `<div class="two">${sel('f_r', 'role', ['member', 'recruit', 'vp', 'secretary', 'treasurer', 'treasurer_deputy', 'hr_deputy'].concat(isPres() ? ['president'] : []).map((r) => `<option value="${r}">${esc(t('r_' + r))}</option>`).join(''))}${sel('f_c', 'com', `<option value="">${esc(t('noCom'))}</option>` + comOpts(false))}</div><p class="note" style="margin:0">${esc(t('inviteHint'))}</p>`)),
  sell: () => modal(form('fSell', 'sell', `<div style="display:flex;justify-content:center">${VEST}</div>` + sel('f_w', 'buyer', S.members.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('') + `<option value="">${esc(t('otherBuyer'))}</option>`) + `<label for="f_n" id="f_nl" hidden>${esc(t('otherBuyer'))}<input id="f_n" type="text" maxlength="80"></label><div><div style="font-size:13.5px;font-weight:700;color:var(--mut);margin-bottom:6px">${esc(t('size'))}</div><div class="sizes" role="radiogroup">${SIZES.map((z, i) => `<label><input type="radio" name="sz" value="${z}" ${i === 1 ? 'checked' : ''}><span>${z}</span></label>`).join('')}</div></div><div class="two">${inp('f_q', 'qty', 'number', '1', true, 'min="1" max="100" step="1" inputmode="numeric"')}${inp('f_d', 'date', 'date', today())}</div><div><div style="font-size:13.5px;font-weight:700;color:var(--mut);margin-bottom:6px">${esc(t('vKind'))}</div><div class="sizes" role="radiogroup" style="grid-template-columns:1fr 1fr"><label><input type="radio" name="vk" value="standard" checked><span>${esc(t('vStd'))} · ${esc(money(S.vest.price))}</span></label><label><input type="radio" name="vk" value="perso"><span>${esc(t('vPerso'))} · ${esc(money(S.vest.pricePerso))}</span></label></div></div><label for="f_pt" id="f_ptl" hidden>${esc(t('vText'))}<input id="f_pt" type="text" maxlength="60" placeholder="${esc(t('vTextPh'))}"></label><label style="display:flex;gap:10px;align-items:center;color:var(--ink)"><input type="checkbox" id="f_pd" checked style="width:22px;height:22px;min-height:0"> ${esc(t('paid'))}</label>`)),
  restock: () => modal(form('fStock', 'restock', inp('f_q', 'qty', 'number', '10', true, 'min="1" step="1" inputmode="numeric"'))),
  addPick: () => modal(`<h2>${esc(t('add'))}</h2><div class="g2"><button class="btn" type="button" data-act="addAnn" style="min-height:64px">${I.board}${esc(t('addAnn'))}</button><button class="btn" type="button" data-act="addTask" style="min-height:64px">${I.ok}${esc(t('addTask'))}</button></div><div class="acts"><button class="btn gh" type="button" data-act="close">${esc(t('close'))}</button></div>`)
};
function fabFor(v) {
  if (v === 'events' && can('events')) return 'addEv'; if (v === 'stats' && can('members')) return 'addMem'; if (v === 'vests' && can('vests')) return 'sell'; if (v === 'budget' && can('budget')) return 'addTx';
  if (v === 'board') return can('board') ? 'addPick' : headOf(ME.id) ? 'addTask' : null;
  if (v === 'coms' && headOf(ME.id)) return 'addTask'; return null;
}

/* ---------------- render & routing ---------------- */
function render() {
  const h = document.documentElement; h.lang = UI.lang; h.dir = UI.lang === 'ar' ? 'rtl' : 'ltr';
  $('#wm').textContent = UI.lang === 'ar' ? 'ليو تراك' : 'LeoTrack';
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === UI.lang));
  const fab = $('#fab');
  if (phase !== 'app') {
    $('#tabs').hidden = true; $('#meBtn').hidden = true; fab.hidden = true; $('#clubName').textContent = '';
    $('#main').innerHTML = phase === 'login' ? vLogin() : phase === 'onboard' ? vOnboard() : phase === 'pending' ? vPending() : `<div style="min-height:60vh;display:grid;place-items:center"><div class="spin"></div></div>`;
    return;
  }
  $('#clubName').textContent = S.club.name + (DEMO ? ' · ' + t('demoTag') : '');
  $('#meBtn').hidden = false; $('#meBtn').innerHTML = `<span class="av g" style="width:40px;height:40px">${esc(ini(ME.name))}</span>`; $('#meBtn').setAttribute('aria-label', t('me'));
  const nReq = (can('members') ? S.pending.length : 0) + absToReview().length;
  $('#tabs').hidden = false; $('#tabs').innerHTML = ACCESS[role()].map((v) => `<a href="#${v}" aria-label="${esc(t(v))}${v === 'stats' && nReq ? ' (' + nReq + ')' : ''}" title="${esc(t(v))}" ${v === UI.view ? 'aria-current="page"' : ''} style="position:relative">${I[v]}<span>${esc(t(v))}</span>${v === 'stats' && nReq ? `<i class="nbadge">${nReq}</i>` : ''}</a>`).join('');
  $('#main').innerHTML = { home: vHome, events: vEvents, coms: vComs, stats: vStats, dues: vDues, vests: vVests, budget: vBudget, board: vBoard, me: vMe }[UI.view]();
  const fb = fabFor(UI.view); if (fb) { fab.hidden = false; fab.dataset.act = fb; fab.innerHTML = fb === 'sell' ? I.vests : I.plus; fab.setAttribute('aria-label', t(fb === 'addPick' ? 'add' : fb)); } else fab.hidden = true;
  drawCharts();
}
function route() {
  const raw = location.hash.slice(1);
  const ck = raw.match(/^checkin\/([0-9a-f-]{36})\/(\d{4})$/i);
  if (ck) { pendingCheckin = { eid: ck[1], code: ck[2] }; try { history.replaceState(null, '', '#home'); } catch (e) { } }
  let v = ck ? 'home' : raw;
  if (!ALLV.includes(v) && v !== 'me') v = 'home';
  if (phase === 'app' && !sees(v)) { v = 'home'; toast(t('locked')); try { history.replaceState(null, '', '#home'); } catch (e) { } }
  UI.view = v; render(); try { window.scrollTo(0, 0); } catch (e) { }
  if (phase === 'app' && pendingCheckin) { const p = pendingCheckin; pendingCheckin = null; doCheckin(p.eid, p.code); }
}

async function enter() {
  phase = 'boot'; render();
  try {
    clearInterval(pollTimer);
    const m = await q(sb.rpc('claim_membership'));
    if (!m || !m.id) { phase = 'onboard'; render(); return; }
    if (m.status === 'pending') {
      pendingClub = (await sb.rpc('my_pending_club')).data || ''; phase = 'pending'; render();
      pollTimer = setInterval(async () => { const r = await sb.rpc('claim_membership'); if (r.data && r.data.status === 'active') { clearInterval(pollTimer); enter(); } else if (!r.data || !r.data.id) { clearInterval(pollTimer); enter(); } }, 15000);
      return;
    }
    try { localStorage.removeItem(JOIN_KEY); } catch (e) { }
    ME = { ...m, com: m.commission_id };
    await load(); phase = 'app'; route(); startLive(); checkPush().then(render).catch(() => { });
  } catch (e) { phase = 'onboard'; render(); toast(t('error') + ' — ' + errMsg(e)); }
}

/* ---------------- events ---------------- */
document.addEventListener('click', async (ev) => {
  const L = ev.target.closest('[data-lang]'); if (L) { UI.lang = L.dataset.lang; saveUI(); render(); if (UI.push === 'on' && !DEMO) swReg().then((r) => r && r.pushManager.getSubscription()).then((sub) => sub && savePush(sub)); return; }
  const b = ev.target.closest('[data-act]'); if (!b || b.disabled || b.tagName === 'SELECT') return; const a = b.dataset.act, id = b.dataset.id;
  if (a === 'close') { closeModal(); return; }
  if (OPEN[a]) { OPEN[a](b); return; }
  if (a === 'lback') { UI.login = { step: 1, email: UI.login.email, err: '' }; render(); return; }
  if (a === 'logout') { clearInterval(pollTimer); closeModal(); if (live) { sb.removeChannel(live); live = null; } await sb.auth.signOut(); ME = null; S = null; phase = 'login'; UI.login = { step: 1, email: '', err: '' }; location.hash = ''; render(); return; }
  if (a === 'retryClaim') { enter(); return; }
  if (a === 'goMe') { location.hash = '#me'; return; }
  if (a === 'demoAs') { demoSignIn(id); return; }
  if (a === 'demoReset') { resetDemo(); render(); toast(t('resetDone')); return; }
  if (a === 'onbBack') { ONB.step = 1; render(); return; }
  if (a === 'cancelReq') { clearInterval(pollTimer); await sb.rpc('cancel_pending'); try { localStorage.removeItem(JOIN_KEY); } catch (e) { } enter(); return; }
  if (a === 'vote') {
    const e = S.events.find((x) => x.id === id), yes = b.dataset.v === '1'; if (!e || e.votes[ME.id] === yes) return;
    if (!yes && e.mandatory && !myAbs(id)) { absSheet(id); return; } // required event: a reason for HR first
    const inSheet = $('#sheet').dataset.ev === id && $('#ov').classList.contains('open');
    await act(sb.rpc('vote_event', { eid: id, is_going: yes }), t(yes ? 'votedYes' : 'votedNo'), () => { if (inSheet) { const y = $('#sheet').scrollTop; evSheet(id); $('#sheet').scrollTop = y; } }); return;
  }
  if (a === 'pollSee') { UI.pollOpen[id] = !UI.pollOpen[id]; return; }
  if (a === 'pushTest') { await sb.rpc('test_push'); toast(t('pushTested')); return; }
  if (a === 'orig') { UI.orig[id] = !UI.orig[id]; const open = $('#ov').classList.contains('open'); render(); if (open && S.events.some((x) => x.id === id)) evSheet(id); return; }
  if (a === 'pushOn') { await pushOn(); return; }
  if (a === 'pushOff') { await pushOff(); return; }
  if (a === 'pushLater') { try { localStorage.setItem('leotrack.pushAsk', String(Date.now())); } catch (_) { } render(); return; }
  if (a === 'absCancel') { const ev_ = (S.abs.find((x) => x.id === id) || {}).ev; await act(sb.from('absences').delete().eq('id', id), t('deleted'), () => ev_ && evSheet(ev_)); return; }
  if (a === 'absOk' || a === 'absNo') { const rep = ($('#rep-' + id) || {}).value || ''; await act(sb.rpc('review_absence', { aid: id, accept: a === 'absOk', answer: rep }), t(a === 'absOk' ? 'absAccepted' : 'absRejected')); return; }
  if (a === 'promote') { await act(sb.from('members').update({ role: 'member' }).eq('id', id), t('promoted')); return; }
  if (a === 'acceptReq') { await act(sb.from('members').update({ status: 'active' }).eq('id', id), t('saved')); return; }
  if (a === 'refuseReq') { await act(sb.from('members').delete().eq('id', id), t('deleted')); return; }
  if (a === 'copyInvite') { copyText(t('inviteMsg', { club: S.club.name, url: inviteURL() }), t('linkCopied')); return; }
  if (a === 'pickCom') { await act(sb.rpc('choose_commission', { cid: id }), t('saved')); return; }
  if (a === 'ev') { evSheet(id); return; }
  if (a === 'com') { comSheet(id); return; }
  if (a === 'mem') { modal(profile(id) + `<div class="acts"><button class="btn" type="button" data-act="close">${esc(t('close'))}</button></div>`); return; }
  if (a === 'qr') { qrSheet(id); return; }
  if (a === 'scan') { scanSheet(id); return; }
  if (a === 'startScan') { startScan(); return; }
  if (a === 'att') { const eid = b.dataset.ev; await act(sb.from('attendance').upsert({ event_id: eid, member_id: b.dataset.m, club_id: S.club.id, status: b.dataset.v, updated_at: new Date().toISOString() }), null, () => evSheet(eid)); return; }
  if (a === 'task') { const k = S.tasks.find((x) => x.id === id); const inSheet = $('#ov').classList.contains('open') && k.com; await act(sb.from('tasks').update({ done: !k.done }).eq('id', id), null, inSheet ? () => comSheet(k.com) : null); return; }
  if (a === 'mkhead') { const cid = b.dataset.c; await act(sb.from('commissions').update({ head_id: id }).eq('id', cid), t('saved'), () => comSheet(cid)); return; }
  if (a === 'addToCom') { const cid = b.dataset.c, mid = $('#addToCom').value; if (!mid) return; await act(sb.rpc('move_member', { mid, cid }), t('saved'), () => comSheet(cid)); return; }
  if (a === 'vpaid') { const x = S.vest.sales.find((s) => s.id === id); await act(sb.from('vest_sales').update({ paid: !x.paid }).eq('id', id)); return; }
  if (a === 'dt') { UI.duesT = b.dataset.k; render(); return; }
  if (a === 'payS') { paySheet(b.dataset.m, b.dataset.k); return; }
  if (a === 'unpay') { const m = b.dataset.m, k = b.dataset.k; await act(sb.from('dues').delete().eq('member_id', m).eq('month', k), t('deleted'), () => paySheet(m, k)); return; }
  if (a === 'tf') { UI.taskF = b.dataset.f; saveUI(); render(); return; }
  if (a === 'btab') { UI.bTab = b.dataset.k; saveUI(); render(); return; }
  if (a === 'delTask') { const k = S.tasks.find((x) => x.id === id); closeModal(); delRow('tasks', k.raw); return; }
  if (a === 'delAnn') { delRow('announcements', S.ann.find((x) => x.id === id).raw); return; }
  if (a === 'delTx') { delRow('transactions', S.tx.find((x) => x.id === id).raw); return; }
  if (a === 'delSale') { delRow('vest_sales', S.vest.sales.find((x) => x.id === id).raw); return; }
  if (a === 'delEv') { closeModal(); await act(sb.from('events').delete().eq('id', id), t('deleted')); return; }
  if (a === 'delMem') { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = t('sure'); return; } closeModal(); await act(sb.from('members').delete().eq('id', id), t('deleted')); return; }
  if (a === 'remind') { const k = TRIS.includes(UI.duesT) ? UI.duesT : curT(); copyText(t('remText', { m: triLbl(k), f: money(LATE()), names: S.members.map((m) => [m, dueInfo(m, k)]).filter(([, d]) => d.st === 'due').map(([m, d]) => `${m.name} (${money(d.amt)})`).join(', ') }), t('remCopied')); return; }
  if (a === 'report') { const e = S.events.find((x) => x.id === id), p = S.members.filter((m) => e.att[m.id] === 'p'); copyText(`${T_(e, 'title')} — ${fd(e.date, { day: 'numeric', month: 'long', year: 'numeric' })}, ${e.time}${e.place ? ', ' + e.place : ''}\n${p.length} ${t('volunteers')}: ${p.map((m) => m.name).join(', ')}`, t('repCopied')); return; }
});
$('#undo').addEventListener('click', () => { const f = undoFn; undoFn = null; $('#toast').classList.remove('open'); if (f) f(); });
$('#ov').addEventListener('click', (e) => { if (e.target.id === 'ov') closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'q') { UI.q = el.value; const p = el.selectionStart; render(); const qq = $('#q'); qq.focus(); try { qq.setSelectionRange(p, p); } catch (x) { } }
  if (el.id === 'ck' || el.id === 'l_code') el.value = el.value.replace(/\D/g, '');
});
document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.name === 'role' && $('#fOnb2')) { ONB.role = el.value; ONB.com = ''; render(); return; }
  if (el.id === 'c_com') { ONB.com = el.value; return; }
  if (el.id === 'mailOn') { act(sb.rpc('set_email_notif', { is_on: el.checked }), t('saved')); return; }
  if (el.name === 'vk' && $('#f_ptl')) { $('#f_ptl').hidden = el.value !== 'perso'; }
  if (el.id === 'f_w' && $('#f_nl')) { const o = !el.value; $('#f_nl').hidden = !o; $('#f_n').required = o; }
  if (el.dataset.actSel === 'role') { await act(sb.from('members').update({ role: el.value }).eq('id', el.dataset.id), t('saved')); return; }
  if (el.dataset.actSel === 'mcom') { await act(sb.rpc('move_member', { mid: el.dataset.id, cid: el.value || null }), t('saved')); return; }
  if (el.dataset.actSel === 'move') { const m = mem(el.dataset.id), from = m.com; await act(sb.rpc('move_member', { mid: m.id, cid: el.value || null }), t('saved'), () => from && comSheet(from)); }
});
document.addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target, v = (n) => (f.querySelector('#' + n) || {}).value;
  const btn = f.querySelector('button[type=submit]'); if (btn) btn.disabled = true;
  try {
    if (f.id === 'fLogin') {
      const em = normEmail(v('l_email')); UI.login = { step: 1, email: em, err: '', busy: true }; render();
      const { error } = await sb.auth.signInWithOtp({ email: em, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
      UI.login = error ? { step: 1, email: em, err: errMsg(error), busy: false } : { step: 2, email: em, err: '', busy: false }; render(); const c = $('#l_code') || $('#l_email'); c && c.focus(); return;
    }
    if (f.id === 'fCode') {
      UI.login.busy = true; const token = (v('l_code') || '').trim();
      const { error } = await sb.auth.verifyOtp({ email: UI.login.email, token, type: 'email' });
      if (error) { UI.login.err = t('badCode'); UI.login.busy = false; render(); return; }
      return;
    }
    if (f.id === 'fOnb1') {
      ONB.name = (v('c_me') || '').trim(); ONB.club = (v('c_name') || '').trim(); ONB.code = (v('c_code') || '').trim().toUpperCase();
      const { data, error } = await sb.rpc('club_lookup', { club_name: ONB.club, code: ONB.code || null });
      if (error) { toast(errMsg(error)); if (btn) btn.disabled = false; return; }
      ONB.info = { ...data, viaCode: !!ONB.code }; ONB.role = data.exists ? '' : 'president'; ONB.step = 2; render(); return;
    }
    if (f.id === 'fOnb2') {
      const r = (f.querySelector('input[name=role]:checked') || {}).value; if (!r) { toast(t('chooseRole')); if (btn) btn.disabled = false; return; }
      const ck = v('c_com') || null;
      const { data, error } = await sb.rpc('join_or_create_club', { club_name: ONB.club, my_name: ONB.name, code: ONB.code || null, want_role: r === 'head' ? 'member' : r, com_key: ck, want_head: r === 'head' });
      if (error) { toast(errMsg(error)); if (btn) btn.disabled = false; if (/ROLE_TAKEN|HEAD_TAKEN/.test(error.message)) { const { data: d2 } = await sb.rpc('club_lookup', { club_name: ONB.club, code: ONB.code || null }); if (d2) { ONB.info = { ...d2, viaCode: !!ONB.code }; ONB.role = ''; render(); } } return; }
      ONB.step = 1; await enter(); toast(t(data.status === 'created' ? 'clubCreated' : data.status === 'joined' ? 'clubJoined' : 'reqSent')); return;
    }
    if (f.id === 'fPhone') { const ph = (v('my_ph') || '').trim(); if (ph && !/^\+?[0-9 ]{8,20}$/.test(ph)) { toast(t('badPhone')); if (btn) btn.disabled = false; return; } await act(sb.rpc('set_member_phone', { mid: ME.id, ph }), t('saved')); if (btn) btn.disabled = false; return; }
    if (f.id === 'fAbs') { const why = (v('abs_r') || '').trim(); if (why.length < 5) { toast(t('reasonReq')); if (btn) btn.disabled = false; return; } const eid = f.dataset.ev; const ok = await act(sb.rpc('request_absence', { eid, why }), t('absSent')); if (ok) evSheet(eid); if (btn) btn.disabled = false; return; }
    if (f.id === 'fPay') { const m = f.dataset.m, k = f.dataset.k; const ok = await act(sb.from('dues').insert({ member_id: m, month: k, club_id: S.club.id, amount: Number(v('p_amt')) || 0 }), t('cashed')); if (ok) closeModal(); if (btn) btn.disabled = false; return; }
    if (f.id === 'fMemDues') { const m = f.dataset.m, k = f.dataset.k, j = v('md_j'), am = v('md_a'); const ok = await act(sb.rpc('set_member_dues', { mid: m, joined: j ? j + '-01' : null, amount: am === '' || am == null ? null : Number(am) }), t('saved')); if (ok) paySheet(m, k); if (btn) btn.disabled = false; return; }
    if (f.id === 'fCheck') { await doCheckin(f.dataset.ev, v('ck')); if (btn) btn.disabled = false; return; }
    let p = null, msg = t('saved');
    const club_id = S && S.club.id;
    if (f.id === 'fEv') { const tr_ = await makeTr({ title: v('f_t') }).catch(() => null); p = sb.from('events').insert({ club_id, title: v('f_t'), date: v('f_d'), time: v('f_h') || '10:00', place: v('f_p') || '', type: v('f_y'), commission_id: v('f_c') || null, mandatory: v('f_m') !== '0', tr: tr_ }); }
    if (f.id === 'fAnn') { const tr_ = await makeTr({ title: v('f_t'), body: v('f_b') || '' }).catch(() => null); p = sb.from('announcements').insert({ club_id, title: v('f_t'), body: v('f_b') || '', pinned: $('#f_pin').checked, tr: tr_ }); }
    if (f.id === 'fTask') p = sb.from('tasks').insert({ club_id, title: v('f_t'), commission_id: v('f_c') || null, assignee_id: v('f_w') || null, due: v('f_d') });
    if (f.id === 'fTx') { const n = Math.abs(parseFloat(v('f_a')) || 0); p = sb.from('transactions').insert({ club_id, label: v('f_t'), amount: v('f_k') === 'in' ? n : -n, category: v('f_c'), date: v('f_d') }); }
    if (f.id === 'fMem') p = sb.from('members').insert({ club_id, name: v('f_t').trim(), email: normEmail(v('f_e')), role: v('f_r'), commission_id: v('f_c') || null });
    if (f.id === 'fSell') { const sz = (f.querySelector('input[name=sz]:checked') || {}).value || 'M', vk = (f.querySelector('input[name=vk]:checked') || {}).value || 'standard'; p = sb.from('vest_sales').insert({ club_id, date: v('f_d'), member_id: v('f_w') || null, buyer_name: v('f_w') ? '' : v('f_n') || '', size: sz, kind: vk, unit_price: vk === 'perso' ? S.vest.pricePerso : S.vest.price, perso_text: vk === 'perso' ? (v('f_pt') || '').trim() : '', qty: Math.max(1, parseInt(v('f_q')) || 1), paid: $('#f_pd').checked }); }
    if (f.id === 'fStock') p = sb.rpc('add_vest_stock', { n: Math.max(1, parseInt(v('f_q')) || 0) });
    if (f.id === 'fRole') { const ph_ = (v('f_ph') || '').trim(); if (ph_ && !/^\+?[0-9 ]{8,20}$/.test(ph_)) { toast(t('badPhone')); if (btn) btn.disabled = false; return; } if (ph_ !== (mem(f.dataset.id).phone || '')) { const rp = await sb.rpc('set_member_phone', { mid: f.dataset.id, ph: ph_ }); if (rp.error) throw rp.error; } const mm = mem(f.dataset.id), nc = v('f_c') || null; const r1 = await sb.from('members').update({ role: v('f_r'), name: v('f_n').trim() }).eq('id', f.dataset.id); if (r1.error) throw r1.error; p = (nc !== (mm.com || null)) ? sb.rpc('move_member', { mid: f.dataset.id, cid: nc }) : Promise.resolve({}); }
    if (f.id === 'fSettings') { const upd = { fee: Number(v('s_fee')) || 0, late_fee: Number(v('s_late')) || 0, vest_price: Number(v('s_vp')) || 0, vest_price_perso: Number(v('s_vpp')) || 0 }; if (v('s_name')) upd.name = v('s_name').trim(); p = sb.from('clubs').update(upd).eq('id', club_id); }
    if (p) { const ok = await act(p, msg); if (ok && f.id !== 'fSettings') closeModal(); }
  } catch (err) { toast(t('error') + ' — ' + errMsg(err)); }
  if (btn) btn.disabled = false;
});
window.addEventListener('hashchange', route);
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawCharts, 120); });

/* ---------------- living background ---------------- */
const R = document.documentElement.style; let tx = 0.3, ty = 0.25, cx = 0.3, cy = 0.25, ch = 0, lastMove = -1e9, lastPaint = 0;
const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
window.addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth; ty = e.clientY / innerHeight; lastMove = performance.now(); const c = e.target.closest && e.target.closest('.card,.hero'); if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--cx', e.clientX - r.left + 'px'); c.style.setProperty('--cy', e.clientY - r.top + 'px'); } }, { passive: true });
function loop(now) {
  if (!document.hidden && now - lastPaint > 33) { lastPaint = now; if (now - lastMove > 2500) { tx = 0.5 + 0.38 * Math.sin(now / 5200); ty = 0.45 + 0.32 * Math.cos(now / 6700); } cx += (tx - cx) * 0.05; cy += (ty - cy) * 0.05; const th = cx * 110 - 20 + Math.sin(now / 9000) * 25; ch += (th - ch) * 0.05; R.setProperty('--x', (cx * 100).toFixed(2) + '%'); R.setProperty('--y', (cy * 100).toFixed(2) + '%'); R.setProperty('--h', ch.toFixed(1)); }
  requestAnimationFrame(loop);
}
if (!still) requestAnimationFrame(loop);

/* ---------------- boot ---------------- */
if (!DEMO && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => { });
if (!DEMO && (!SB_URL || !SB_KEY)) { $('#main').innerHTML = '<p style="padding:40px">Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.</p>'; }
else {
  { const ck = location.hash.match(/^#checkin\/([0-9a-f-]{36})\/(\d{4})$/i); if (ck) pendingCheckin = { eid: ck[1], code: ck[2] }; }
  { const jn = location.hash.match(/^#join\/([A-Za-z0-9]{4,10})$/); if (jn) { try { localStorage.setItem(JOIN_KEY, jn[1].toUpperCase()); } catch (e) { } try { history.replaceState(null, '', '#home'); } catch (e) { } } }
  sb.auth.onAuthStateChange((event, s) => {
    const had = !!session; session = s;
    if (s && !had) setTimeout(enter, 0);
    if (!s && event === 'SIGNED_OUT') { phase = 'login'; render(); }
  });
  sb.auth.getSession().then(({ data }) => { session = data.session; if (session) enter(); else { phase = 'login'; render(); } });
}
