// LeoTrack: tells the club's members about a new event, announcement or task.
// 1) phone notification to every registered phone  2) email to members no phone notification reached.
// Called by the database (trigger notify_new, function test_push) with a shared secret (x-notify-secret).
// Emails need the BREVO_API_KEY secret; without it only phone notifications are sent.
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITE = 'https://leotrack-tn.netlify.app';
const L: Record<string, Record<string, string>> = {
  fr: { events: 'Nouvel événement', announcements: 'Nouvelle annonce', tasks: 'Nouvelle tâche', must: 'Présence obligatoire', opt: 'Facultatif', due: 'À faire avant le', open: 'Ouvrir LeoTrack', foot: 'Tu reçois cet email car tu es membre de', off: 'Pour ne plus en recevoir : LeoTrack, ton profil, Notifications.', helloT: 'Notifications activées', helloB: 'Ça marche ! Tu recevras ici les nouveautés de ton club.' },
  en: { events: 'New event', announcements: 'New announcement', tasks: 'New task', must: 'Attendance required', opt: 'Optional', due: 'Due by', open: 'Open LeoTrack', foot: 'You get this email because you are a member of', off: 'To stop: LeoTrack, your profile, Notifications.', helloT: 'Notifications are on', helloB: 'It works! Your club news will show up here.' },
  ar: { events: 'نشاط جديد', announcements: 'إعلان جديد', tasks: 'مهمة جديدة', must: 'الحضور إجباري', opt: 'اختياري', due: 'قبل', open: 'افتح ليو تراك', foot: 'وصلك هذا البريد لأنك عضو في', off: 'لإيقافه: ليو تراك، ملفك، الإشعارات.', helloT: 'تم تفعيل الإشعارات', helloB: 'كل شيء يعمل! ستصلك هنا أخبار ناديك.' },
};
const LOC: Record<string, string> = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-TN' };
const PAGE: Record<string, string> = { events: '#events', announcements: '#board', tasks: '#board' };
const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data: cfg } = await sb.rpc('push_config');
  if (!cfg || req.headers.get('x-notify-secret') !== cfg.notify_secret) return new Response('unauthorized', { status: 401 });
  webpush.setVapidDetails(SITE, cfg.vapid_public, cfg.vapid_private);
  const { table, record, author, hello } = await req.json();
  const errors: string[] = [];

  // sends to one phone; forgets phones that no longer exist
  const push = async (s: any, payload: unknown) => {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 259200, urgency: 'high' }); return true; }
    catch (e: any) {
      errors.push(`push ${new URL(s.endpoint).host} ${e.statusCode ?? ''} ${String(e.body || e.message || e).slice(0, 160)}`);
      if (e.statusCode === 404 || e.statusCode === 410) await sb.from('push_subs').delete().eq('id', s.id);
      return false;
    }
  };

  // "test" button: only the member's own phones
  if (hello) {
    const { data: mine } = await sb.from('push_subs').select('*').eq('member_id', hello);
    const r = await Promise.all((mine || []).map((s) => { const l = L[s.lang] || L.fr; return push(s, { title: l.helloT, body: l.helloB, url: './#home', tag: 'hello' }); }));
    const pushed = r.filter(Boolean).length;
    await sb.from('notify_log').insert({ kind: 'hello', pushed, emailed: 0, detail: { phones: r.length, errors } });
    return Response.json({ pushed, errors });
  }
  if (!L.fr[table] || !PAGE[table] || !record?.club_id) return new Response('ignored');

  const [{ data: club }, { data: members }, { data: subs }] = await Promise.all([
    sb.from('clubs').select('name').eq('id', record.club_id).single(),
    sb.from('members').select('id,email,user_id,commission_id,email_notif').eq('club_id', record.club_id).eq('status', 'active'),
    sb.from('push_subs').select('*').eq('club_id', record.club_id),
  ]);
  // a task only concerns its assignee, or its commission when nobody is assigned
  const to = (members || []).filter((m) => m.id !== author && (table !== 'tasks' || (record.assignee_id ? m.id === record.assignee_id : !record.commission_id || m.commission_id === record.commission_id)));
  const ids = new Set(to.map((m) => m.id)), clubName = club?.name ?? 'LeoTrack', tr = record.tr || {};

  const text = (lg: string) => {
    const l = L[lg], day = (d: string) => new Intl.DateTimeFormat(LOC[lg], { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d + 'T12:00:00'));
    const title = tr[lg]?.title || record.title;
    const lines = table === 'events' ? [`${day(record.date)} · ${record.time}${record.place ? ' · ' + record.place : ''}`, record.mandatory === false ? l.opt : l.must]
      : table === 'tasks' ? (record.due ? [`${l.due} ${day(record.due)}`] : []) : [tr[lg]?.body || record.body || ''].filter(Boolean);
    return { l, title, lines };
  };

  const reached = new Set<string>();
  await Promise.all((subs || []).filter((s) => ids.has(s.member_id)).map(async (s) => {
    const { l, title, lines } = text(L[s.lang] ? s.lang : 'fr');
    if (await push(s, { title: `${l[table]} · ${clubName}`, body: [title, ...lines].join('\n').slice(0, 300), url: './' + PAGE[table], tag: record.id })) reached.add(s.member_id);
  }));

  // email whoever has no working phone notification
  let emailed = 0; const key = Deno.env.get('BREVO_API_KEY');
  const mails = to.filter((m) => !reached.has(m.id) && m.email_notif !== false && m.user_id && m.email);
  if (key && mails.length) {
    const { l, title, lines } = text('fr'), subject = `${l[table]} : ${title}`.replace(/\s+/g, ' ').slice(0, 150);
    const html = `<!doctype html><html lang="fr"><body style="margin:0;background:#fbf4ea;padding:24px;font-family:Arial,sans-serif;color:#2a0a14"><div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden"><div style="background:#2a0a14;color:#ffc21a;padding:18px 24px;font-size:20px;font-weight:bold">LeoTrack <span style="color:#fbf4ea;font-size:14px;font-weight:normal">· ${esc(clubName)}</span></div><div style="padding:24px"><p style="margin:0 0 8px;color:#7a1535;font-weight:bold;font-size:14px">${esc(l[table])}</p><h1 style="margin:0 0 12px;font-size:22px">${esc(title)}</h1>${lines.map((x) => `<p style="margin:0 0 8px;font-size:16px;line-height:1.5">${esc(x).replace(/\n/g, '<br>')}</p>`).join('')}<p style="margin:24px 0 0"><a href="${SITE}/${PAGE[table]}" style="background:#ffc21a;color:#2a0a14;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px;display:inline-block">${esc(l.open)}</a></p></div><p style="margin:0;padding:16px 24px;font-size:12px;color:#6e4e58;border-top:1px solid #f3e6d3">${esc(l.foot)} ${esc(clubName)}. ${esc(l.off)}</p></div></body></html>`;
    // one message per person, so nobody sees the others' addresses
    await Promise.all(mails.map(async (m) => {
      try {
        const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify({ sender: { name: 'LeoTrack', email: 'ismailtriki999@gmail.com' }, to: [{ email: m.email }], subject, htmlContent: html }) });
        if (r.ok) emailed++; else errors.push(`email ${r.status} ${(await r.text()).slice(0, 160)}`);
      } catch (e) { errors.push('email ' + String(e).slice(0, 160)); }
    }));
  }
  await sb.from('notify_log').insert({ kind: table, record_id: record.id, club_id: record.club_id, pushed: reached.size, emailed, detail: { recipients: to.length, no_phone: mails.length, email_key: !!key, errors: errors.slice(0, 10) } });
  return Response.json({ pushed: reached.size, emailed, errors: errors.length });
});
