// Laporan performa channel (angka saja, tanpa token). node laporan-performa.js
const wajib = (n) => { const v = (process.env[n] || '').trim(); if (!v) throw new Error('env ' + n + ' kosong'); return v; };
const KELUAR = []; const cetak = (...a) => KELUAR.push(a.join(' '));
(async () => {
  const t = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: wajib('GOOGLE_CLIENT_ID'), client_secret: wajib('GOOGLE_CLIENT_SECRET'), refresh_token: wajib('GOOGLE_REFRESH_TOKEN'), grant_type: 'refresh_token' }) })).json();
  if (!t.access_token) throw new Error('token: ' + t.error);
  const H = { Authorization: 'Bearer ' + t.access_token };
  const get = async (u) => { const r = await fetch(u, { headers: H }); const j = await r.json(); if (!r.ok) throw new Error(r.status + ' ' + JSON.stringify(j).slice(0, 200)); return j; };
  const ch = (await get('https://www.googleapis.com/youtube/v3/channels?part=statistics,contentDetails&mine=true')).items[0];
  cetak('CHANNEL subs=' + ch.statistics.subscriberCount + ' views=' + ch.statistics.viewCount + ' video=' + ch.statistics.videoCount);
  let ids = [], tok = '';
  do { const j = await get(`https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${ch.contentDetails.relatedPlaylists.uploads}${tok}`); ids.push(...j.items.map((i) => i.contentDetails.videoId)); tok = j.nextPageToken ? '&pageToken=' + j.nextPageToken : ''; } while (tok);
  const vids = [];
  for (let i = 0; i < ids.length; i += 50) vids.push(...(await get(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,status&id=${ids.slice(i, i + 50).join(',')}`)).items);
  const hari = new Date(); const d = (n) => new Date(hari - n * 864e5).toISOString().slice(0, 10);
  let an = {};
  try {
    const j = await get(`https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE&startDate=${d(30)}&endDate=${d(0)}&metrics=views,estimatedMinutesWatched,averageViewPercentage,subscribersGained,subscribersLost&dimensions=video&sort=-views&maxResults=50`);
    for (const r of j.rows || []) an[r[0]] = r;
    cetak('ANALYTICS ok, baris=' + (j.rows || []).length); console.log('[laporan] analytics terbaca, baris=' + (j.rows || []).length);
  } catch (e) { cetak('ANALYTICS gagal:', e.message); console.log('[laporan] analytics gagal:', e.message.slice(0, 120)); }
  cetak('id | terbit(WIB) | status | views | suka | komen | avg% | subs+ | judul');
  for (const v of vids.sort((a, b) => a.snippet.publishedAt.localeCompare(b.snippet.publishedAt))) {
    const a = an[v.id] || [];
    cetak([v.id, v.status.publishAt || v.snippet.publishedAt, v.status.privacyStatus, v.statistics.viewCount, v.statistics.likeCount, v.statistics.commentCount, a[3] != null ? Math.round(a[3]) : '-', a[4] != null ? a[4] : '-', v.snippet.title.slice(0, 60)].join(' | '));
  }
  const nama = 'laporan-performa-' + new Date().toISOString().slice(0, 10) + '.txt';
  const b = '----1hertz';
  const badan = `--${b}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify({ name: nama, parents: ['root'] })}\r\n--${b}\r\nContent-Type: text/plain\r\n\r\n${KELUAR.join('\n')}\r\n--${b}--`;
  const r = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', headers: { ...H, 'Content-Type': `multipart/related; boundary=${b}` }, body: badan });
  if (!r.ok) throw new Error('simpan ke Drive ' + r.status);
  console.log('[laporan] tersimpan di Drive (privat):', nama, '| video dibaca:', vids.length);
})().catch((e) => { console.error('[laporan] ERROR:', e.message); process.exit(1); });
