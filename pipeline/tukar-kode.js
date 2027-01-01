// Tukar kode izin Google -> refresh token baru, disimpan HANYA di file privat Drive (tidak pernah dicetak).
//   node tukar-kode.js "<alamat hasil redirect atau kodenya>"
const REDIR = 'https://developers.google.com/oauthplayground';
const NAMA = '1hertz-token-google.json';
const wajib = (n) => { const v = (process.env[n] || '').trim(); if (!v) throw new Error('env ' + n + ' kosong'); return v; };
const tok = async (p) => (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams(p) })).json();
(async () => {
  const masukan = (process.argv[2] || '').trim();
  let kode = masukan;
  try { const u = new URL(masukan); kode = u.searchParams.get('code') || ''; } catch {}
  kode = decodeURIComponent(kode.replace(/&.*$/, '').replace(/^code=/, ''));
  if (!kode) throw new Error('kode tidak ditemukan di masukan (harus ada ?code=...)');
  console.log('::add-mask::' + kode);
  const cid = wajib('GOOGLE_CLIENT_ID'), cs = wajib('GOOGLE_CLIENT_SECRET');
  const j = await tok({ code: kode, client_id: cid, client_secret: cs, redirect_uri: REDIR, grant_type: 'authorization_code' });
  if (!j.refresh_token) throw new Error('tukar gagal: ' + (j.error || '?') + ' ' + (j.error_description || '') + (j.access_token ? ' (tidak ada refresh_token; ulangi dari tautan izin)' : ''));
  console.log('::add-mask::' + j.refresh_token); console.log('::add-mask::' + j.access_token);
  console.log('scope diberikan:', j.scope);
  // simpan di Drive memakai token lama (punya scope drive)
  const lama = await tok({ client_id: cid, client_secret: cs, refresh_token: wajib('GOOGLE_REFRESH_TOKEN'), grant_type: 'refresh_token' });
  if (!lama.access_token) throw new Error('token lama gagal: ' + lama.error);
  const H = { Authorization: 'Bearer ' + lama.access_token };
  const q = encodeURIComponent(`'root' in parents and trashed = false and name = '${NAMA}'`);
  const ada = ((await (await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)`, { headers: H })).json()).files || [])[0]?.id;
  const isi = JSON.stringify({ refresh_token: j.refresh_token, scope: j.scope, dibuat: new Date().toISOString() });
  const b = '----1hertz'; const meta = ada ? {} : { name: NAMA, parents: ['root'] };
  const badan = `--${b}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${isi}\r\n--${b}--`;
  const url = ada ? `https://www.googleapis.com/upload/drive/v3/files/${ada}?uploadType=multipart&fields=id` : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id';
  const r = await fetch(url, { method: ada ? 'PATCH' : 'POST', headers: { ...H, 'Content-Type': `multipart/related; boundary=${b}` }, body: badan });
  if (!r.ok) throw new Error('simpan ke Drive ' + r.status + ' ' + (await r.text()).slice(0, 150));
  console.log('OK: token baru tersimpan di file privat Drive "' + NAMA + '" (isi tidak ditampilkan).');
  const s = (j.scope || '');
  for (const k of ['youtube.upload', 'drive', 'youtube.force-ssl', 'yt-analytics.readonly', 'youtube.readonly']) console.log((s.includes(k) ? '✓ ' : '✗ ') + k);
})().catch((e) => { console.error('[tukar-kode] ERROR:', e.message); process.exit(1); });
