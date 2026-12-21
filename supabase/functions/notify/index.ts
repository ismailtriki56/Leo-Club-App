// LeoTrack: sends a phone notification to the club's members when an event or announcement is posted.
// Called by the database trigger notify_new() with a shared secret (x-notify-secret).
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const L: Record<string, Record<string, string>> = {
  fr: { events: 'Nouvel événement', announcements: 'Nouvelle annonce', must: 'Présence obligatoire', opt: 'Facultatif' },
  en: { events: 'New event', announcements: 'New announcement', must: 'Attendance required', opt: 'Optional' },
  ar: { events: 'نشاط جديد', announcements: 'إعلان جديد', must: 'الحضور إجباري', opt: 'اختياري' },
};
const LOC: Record<string, string> = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-TN' };

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data: cfg } = await sb.rpc('push_config');
  if (!cfg || req.headers.get('x-notify-secret') !== cfg.notify_secret) return new Response('unauthorized', { status: 401 });
  webpush.setVapidDetails('https://leotrack-tn.netlify.app', cfg.vapid_public, cfg.vapid_private);
  const { table, record, author, test } = await req.json();

  // self-test: encrypt + send to a given subscription, report the result
  if (test) {
    try { const r = await webpush.sendNotification(test, JSON.stringify({ title: 'LeoTrack', body: 'test' }), { TTL: 60 }); return Response.json({ ok: true, status: r.statusCode }); }
    catch (e) { return Response.json({ ok: false, status: e.statusCode ?? null, error: String(e.message || e).slice(0, 300) }); }
  }
  if (!['events', 'announcements'].includes(table) || !record?.club_id) return new Response('ignored');

  const [{ data: club }, { data: subs }] = await Promise.all([
    sb.from('clubs').select('name').eq('id', record.club_id).single(),
    sb.from('push_subs').select('*').eq('club_id', record.club_id),
  ]);
  const tr = record.tr || {};
  let sent = 0, gone = 0;
  await Promise.all((subs || []).filter((s) => s.member_id !== author).map(async (s) => {
    const lg = L[s.lang] ? s.lang : 'fr', l = L[lg];
    const title = (tr[lg] && tr[lg].title) || record.title;
    let body: string;
    if (table === 'events') {
      const d = new Intl.DateTimeFormat(LOC[lg], { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(record.date + 'T12:00:00'));
      body = `${title}\n${d} · ${record.time}${record.place ? ' · ' + record.place : ''}\n${record.mandatory === false ? l.opt : l.must}`;
    } else {
      const b = (tr[lg] && tr[lg].body) || record.body || '';
      body = title + (b ? '\n' + b.slice(0, 140) : '');
    }
    const payload = JSON.stringify({ title: `${l[table]} · ${club?.name ?? 'LeoTrack'}`, body, url: table === 'events' ? './#events' : './#board', tag: record.id });
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400, urgency: 'high' }); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { gone++; await sb.from('push_subs').delete().eq('id', s.id); } }
  }));
  return Response.json({ sent, gone });
});
