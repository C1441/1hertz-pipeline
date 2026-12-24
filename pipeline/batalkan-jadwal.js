// Mengembalikan video ke PRIVAT murni (menghapus jadwal publishAt). Pemakaian: node pipeline/batalkan-jadwal.js <videoId>
const URL_TOKEN = process.env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token';
const wajib = (n) => { const v = (process.env[n] || '').trim(); if (!v) throw new Error(`Secret ${n} belum diisi`); return v; };
(async () => {
  const id = process.argv[2];
  if (!id) throw new Error('butuh videoId');
  const t = await (await fetch(URL_TOKEN, { method: 'POST', body: new URLSearchParams({
    client_id: wajib('GOOGLE_CLIENT_ID'), client_secret: wajib('GOOGLE_CLIENT_SECRET'),
    refresh_token: wajib('GOOGLE_REFRESH_TOKEN'), grant_type: 'refresh_token' }) })).json();
  if (!t.access_token) throw new Error('gagal ambil akses Google');
  const H = { Authorization: `Bearer ${t.access_token}`, 'Content-Type': 'application/json' };
  const g = await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${id}`, { headers: H })).json();
  const s = g.items && g.items[0] && g.items[0].status;
  console.log('status sebelum:', JSON.stringify({ privacyStatus: s && s.privacyStatus, publishAt: s && s.publishAt }));
  if (!s) throw new Error('video tidak ditemukan');
  const body = { id, status: { privacyStatus: 'private', selfDeclaredMadeForKids: s.selfDeclaredMadeForKids === true, embeddable: s.embeddable !== false, license: s.license || 'youtube' } };
  const r = await fetch('https://www.googleapis.com/youtube/v3/videos?part=status', { method: 'PUT', headers: H, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  console.log('PUT', r.status, JSON.stringify({ privacyStatus: j.status && j.status.privacyStatus, publishAt: j.status && j.status.publishAt }));
  if (!r.ok) throw new Error('gagal: ' + JSON.stringify(j).slice(0, 300));
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
