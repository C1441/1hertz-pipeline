// Bila ada file privat token di Drive, pakai sebagai GOOGLE_REFRESH_TOKEN untuk langkah-langkah berikutnya.
const fs = require('fs');
(async () => {
  try {
    const p = { client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET, refresh_token: process.env.GOOGLE_REFRESH_TOKEN, grant_type: 'refresh_token' };
    const a = (await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams(p) })).json()).access_token;
    if (!a) return console.log('[token] pakai secret GitHub (token lama tidak bisa dipakai untuk cek Drive)');
    const H = { Authorization: 'Bearer ' + a };
    const q = encodeURIComponent("'root' in parents and trashed = false and name = '1hertz-token-google.json'");
    const id = ((await (await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)`, { headers: H })).json()).files || [])[0]?.id;
    if (!id) return console.log('[token] pakai secret GitHub');
    const d = await (await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`, { headers: H })).json();
    if (!d.refresh_token) return console.log('[token] file token kosong; pakai secret GitHub');
    console.log('::add-mask::' + d.refresh_token);
    if (process.env.GITHUB_ENV) fs.appendFileSync(process.env.GITHUB_ENV, 'GOOGLE_REFRESH_TOKEN=' + d.refresh_token + '\n');
    console.log('[token] memakai token dari file privat Drive');
  } catch (e) { console.log('[token] dilewati:', e.message); }
})();
