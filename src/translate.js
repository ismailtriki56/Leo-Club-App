// Automatic translation of announcements and events, done once when they are posted.
// Only French, English or Arabic texts are translated. Tunisian derja written in Latin letters
// (3la, m3a, barcha, ghodwa…) and unclear texts are left as they are.
const W = (s) => new Set(s.split(' '));
const FR = W("le la les des du de un une et est pour dans avec sur au aux nous vous ce cette ces à en sont par pas plus qui que ne se sa son ses leur leurs votre vos notre nos il elle ils on être sera seront merci tous toutes tout réunion demain aujourd'hui samedi dimanche lundi mardi mercredi jeudi vendredi chez rendez-vous membres présence obligatoire n'oubliez bonjour salut");
const EN = W("the and is are for with on at to of we you this that be will our from in by an it as all your please meeting tomorrow today saturday sunday monday tuesday wednesday thursday friday there here members don't forget hello hi");
const TN = W("bech bch mta3 mte3 barcha yezzi inchallah nchallah ghodwa lyoum elyoum ena enti enta chnowa chniya kifech 3andna 3and fama famma wela walla m3a 3la mel lel fil yji tji nji ya3tik sa7a sahha saha behi bahi mouch mech mich taw tawa khater kif nhar jem3a sbe7 3chiya lezem lezmek lezemna ken w ya rabbi chbik kol 7ad 7aja haja zeda zada barra ahna houma inti yalla yallah 9bal ba3d ki tjiw njiw tawwa lkol");

export function detectLang(text) {
  const s = (text || '').trim(); if (!s) return null;
  const ar = (s.match(/[\u0600-\u06FF]/g) || []).length, lat = (s.match(/[A-Za-zÀ-ÿ]/g) || []).length;
  if (ar > lat) return 'ar';
  const w = s.toLowerCase().replace(/[’']/g, "' ").match(/[a-zà-ÿ0-9'-]+/g) || [];
  let fr = 0, en = 0, tn = 0;
  for (const x0 of w) {
    const x = x0.replace(/'$/, '');
    const unit = /^\d+(h\d*|dt|tnd|km|min|am|pm|er|e|ème|eme|th|st|nd|rd)$/.test(x); // 18h, 25dt, 1er…
    if (TN.has(x) || (!unit && /[a-z][2-9]|[2-9][a-z]/.test(x))) tn++;
    if (FR.has(x) || FR.has(x0)) fr++;
    if (EN.has(x)) en++;
  }
  if (tn >= 2 || (tn >= 1 && w.length <= 4)) return 'tn';
  if (fr >= 1 && fr > en * 1.5) return 'fr';
  if (en >= 1 && en > fr * 1.5) return 'en';
  return null;
}

const dec = (s) => s.replace(/&#39;|&#039;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
function chunks(text) {
  const enc = new TextEncoder(), out = []; let cur = '';
  for (const part of text.split(/(?<=[.!?\n])\s*/)) {
    if (enc.encode(cur + ' ' + part).length > 450 && cur) { out.push(cur); cur = part; } else cur = cur ? cur + ' ' + part : part;
  }
  if (cur) out.push(cur); return out;
}
async function mm(text, from, to) {
  const res = [];
  for (const c of chunks(text)) {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(c)}&langpair=${from}|${to}`, { signal: ctl.signal });
      const j = await r.json(); const s = j && j.responseData && j.responseData.translatedText;
      if (!s || j.responseStatus != 200 || /MYMEMORY WARNING|QUERY LENGTH|INVALID/i.test(s)) throw new Error('translate');
      res.push(dec(s));
    } finally { clearTimeout(tm); }
  }
  return res.join(' ');
}

// fields: { title, body? } -> { src, en:{title,body}, ar:{…}, fr:{…} } or { src:'tn' } or null
export async function makeTr(fields) {
  const src = detectLang(Object.values(fields).filter(Boolean).join('\n'));
  if (!src) return null; if (src === 'tn') return { src };
  const out = { src };
  await Promise.all(['fr', 'en', 'ar'].filter((l) => l !== src).map(async (l) => {
    const o = {}; for (const [k, v] of Object.entries(fields)) o[k] = v ? await mm(v, src, l) : ''; out[l] = o;
  }));
  return out;
}
