// Komponen motion graphic 1Hertz v3 yang digerakkan data JSON (lintas tema).
// Kosakata: slam, hitung, alur, banding, ketik, ungkap. Tidak ada teks/tema yang dikunci di kode.
// Semua fungsi murni terhadap waktu lokal (lt, detik sejak adegan mulai) dan durasi adegan (d).
import React from 'react';
import { AbsoluteFill, Easing, interpolate } from 'remotion';
import { K, MONO } from './pustaka';
import { ukuranPas } from './ukur';
import { C, HURUF, pr, eBack, sampah, resolusi, Gelombang, Slam, Ungkap } from './mg';

export type P = { lt: number; d: number; data: any; teks?: string };
const W: Record<string, string> = { cyan: K.cyan, err: K.err, merah: K.err, ok: K.ok, hijau: K.ok, amber: K.amber, kuning: K.amber, putih: '#FFFFFF', dim: K.dim };
const warna = (n: any, cad: string) => W[String(n || '')] ?? cad;
const redam = (o = 0.5) => <AbsoluteFill data-qa="hias" style={{ background: `rgba(7,11,16,${o})` }} />;
/** adegan lebih pendek dari koreografi → percepat, jangan terpotong */
const skala = (d: number, butuh: number) => Math.max(1, butuh / Math.max(0.8, d));
const ribuan = (n: number) => (Math.abs(n) >= 10000 ? String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(Math.round(n)));
const kotak = (c: string, glow = 0.3): React.CSSProperties => ({ background: '#0E141A', border: `5px solid ${c}`, borderRadius: 26, boxShadow: `0 0 34px ${c}${Math.round(glow * 255).toString(16).padStart(2, '0')}` });

/* ---------------- SLAM ---------------- */
export const SlamD: React.FC<P> = ({ lt, data }) => {
  const b: string[] = (Array.isArray(data?.baris) && data.baris.length ? data.baris : [String(data?.kata || '')]).slice(0, 2).map((x: any) => String(x).toUpperCase());
  return <Slam t={lt} a={0} baris={[b[0], b[1]]} sampahLatar={!!data?.sampah} />;
};

/* ---------------- HITUNG ---------------- */
const Angka: React.FC<{ top: number; item: any; nilai: number; p: number; wrn: string; getar?: number }> = ({ top, item, nilai, p, wrn, getar = 0 }) => {
  const teks = ribuan(nilai);
  const penuh = ribuan(Number(item.nilai) || 0);
  const ukr = ukuranPas(penuh, 250, 940, HURUF, 900, -8, 90);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 50}px) translateX(${getar}px)` }}>
      <div style={{ fontFamily: MONO, fontSize: 36, letterSpacing: 10, color: wrn }}>{String(item.label || '').toUpperCase()}</div>
      <div style={{ fontFamily: HURUF, fontWeight: 900, fontSize: ukr, letterSpacing: -8, color: wrn === K.cyan ? '#fff' : wrn, lineHeight: 1.05, textShadow: `0 0 50px ${wrn}88` }}>{teks}</div>
      <div style={{ fontFamily: MONO, fontSize: 40, letterSpacing: 10, color: K.dim }}>{String(item.satuan || '').toUpperCase()}</div>
    </div>
  );
};
export const HitungD: React.FC<P> = ({ lt, d, data }) => {
  const atas = data?.atas || {};
  const bawah = data?.bawah;
  const sk = skala(d, bawah ? 2.2 : 1.5);
  const l = lt * sk;
  const v1 = (Number(atas.nilai) || 0) * interpolate(l, [0.1, 1.0], [0, 1], { ...C, easing: Easing.out(Easing.exp) });
  const p1 = pr(l, 0, 0.35);
  const c1 = warna(atas.warna, K.cyan);
  if (!bawah) {
    return (
      <AbsoluteFill>
        {redam(0.45)}
        <Angka top={470} item={atas} nilai={v1} p={p1} wrn={c1} />
        {data?.gelombang && (
          <svg data-qa="hias" width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: p1 }}>
            <Gelombang t={lt} y={1180} periode={46} kecepatan={560} warna={c1} />
          </svg>
        )}
        {data?.catatan && (
          <div style={{ position: 'absolute', left: 120, right: 120, top: 1130, textAlign: 'center', fontFamily: HURUF, fontWeight: 800, fontSize: ukuranPas(String(data.catatan), 60, 840, HURUF, 800, -1, 34), color: '#fff', opacity: pr(l, 1.0, 0.4) }}>{data.catatan}</div>
        )}
      </AbsoluteFill>
    );
  }
  const v2 = (Number(bawah.nilai) || 0) * interpolate(l, [1.0, 1.7], [0, 1], { ...C, easing: Easing.out(Easing.exp) });
  const p2 = pr(l, 0.9, 0.35);
  const neq = pr(l, 1.65, 0.3, eBack);
  const getar = l > 1.65 && l < 2.0 ? Math.sin((l - 1.65) * 160) * 12 * (1 - (l - 1.65) / 0.35) : 0;
  const c2 = warna(bawah.warna, K.amber);
  return (
    <AbsoluteFill>
      {redam(0.45)}
      <Angka top={300} item={atas} nilai={v1} p={p1} wrn={c1} />
      {data?.gelombang && (
        <svg data-qa="hias" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          <g opacity={p1}><Gelombang t={lt} y={800} periode={46} kecepatan={560} warna={c1} /></g>
          <g opacity={p2}><Gelombang t={lt} y={1440} periode={320} kecepatan={170} warna={c2} /></g>
        </svg>
      )}
      <Angka top={960} item={bawah} nilai={v2} p={p2} wrn={c2} getar={getar} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 835, textAlign: 'center', fontFamily: HURUF, fontWeight: 900, fontSize: 130, color: K.err, opacity: neq, transform: `scale(${0.4 + 0.6 * neq}) translateX(${getar}px)`, textShadow: '0 0 36px rgba(255,107,107,0.6)' }}>{String(data?.simbol || '≠')}</div>
    </AbsoluteFill>
  );
};

/* ---------------- ALUR: rantai node dengan cahaya berjalan ---------------- */
export const AlurD: React.FC<P> = ({ lt, d, data }) => {
  const node: any[] = (Array.isArray(data?.node) ? data.node : []).slice(0, 5);
  const n = node.length;
  const sk = skala(d, 0.5 + 0.45 * n + (data?.hasil ? 0.6 : 0));
  const l = lt * sk;
  const tinggi = n <= 3 ? 190 : 150;
  const celah = n <= 3 ? 80 : 70;
  const y0 = n <= 3 ? 380 : 300;
  const x0 = 220, lebar = 680;
  const topNode = (i: number) => y0 + i * (tinggi + celah);
  const zonaWarna = [K.cyan, '#9FB3C8'];
  const zl: string[] = Array.isArray(data?.zona) ? data.zona : [];
  const akhirY = topNode(n - 1) + tinggi;
  const mulaiCahaya = 0.4 + 0.45 * n;
  // braket zona (grup berurutan dengan zona sama)
  const grup: { z: number; a: number; b: number }[] = [];
  node.forEach((nd, i) => {
    const z = nd.zona === 1 ? 1 : 0;
    if (grup.length && grup[grup.length - 1].z === z) grup[grup.length - 1].b = i;
    else grup.push({ z, a: i, b: i });
  });
  return (
    <AbsoluteFill>
      {redam(0.5)}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <filter id="pendar3" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="9" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {zl.length > 0 && grup.map((g, k) => {
          const p = pr(l, 0.15 + 0.45 * g.a, 0.4);
          const ya = topNode(g.a), yb = topNode(g.b) + tinggi;
          const c = zonaWarna[g.z];
          return (
            <g key={k} opacity={p}>
              <line x1={176} x2={176} y1={ya} y2={ya + (yb - ya) * p} stroke={c} strokeWidth={6} strokeLinecap="round" />
              <text x={140} y={(ya + yb) / 2} transform={`rotate(-90 140 ${(ya + yb) / 2})`} textAnchor="middle" fontFamily={MONO} fontSize={28} letterSpacing={6} fill={c}>{String(zl[g.z] || '').toUpperCase()}</text>
            </g>
          );
        })}
        {node.slice(0, -1).map((_, i) => {
          const p = pr(l, 0.45 + 0.45 * i, 0.3);
          const ya = topNode(i) + tinggi, yb = topNode(i + 1);
          return <line key={i} x1={560} x2={560} y1={ya} y2={ya + (yb - ya) * p} stroke="#2B3A47" strokeWidth={14} strokeLinecap="round" />;
        })}
        {l > mulaiCahaya && Array.from({ length: 4 }, (_, i) => {
          const u = ((l - mulaiCahaya) * 0.7 + i / 4) % 1;
          const y = topNode(0) + tinggi / 2 + u * (akhirY - tinggi / 2 - (topNode(0) + tinggi / 2));
          return <circle key={i} cx={560} cy={y} r={14} fill="#fff" filter="url(#pendar3)" opacity={0.95} />;
        })}
      </svg>
      {node.map((nd, i) => {
        const p = pr(l, 0.15 + 0.45 * i, 0.4, eBack);
        const c = nd.warna ? warna(nd.warna, zonaWarna[0]) : zonaWarna[nd.zona === 1 ? 1 : 0];
        const teks = String(nd.teks || '');
        return (
          <div key={i} style={{ position: 'absolute', left: x0, top: topNode(i), width: lebar, height: tinggi, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, ...kotak(c, 0.3), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: HURUF, fontWeight: 900, fontSize: ukuranPas(teks, 70, lebar - 60, HURUF, 900, -2, 30), letterSpacing: -2, color: '#fff', whiteSpace: 'nowrap' }}>{teks}</div>
            {nd.sub && <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: 3, color: c, marginTop: 6 }}>{String(nd.sub)}</div>}
          </div>
        );
      })}
      {data?.hasil && (() => {
        const p = pr(l, 0.5 + 0.45 * n, 0.3, eBack);
        const c = warna(data.hasil.warna, K.ok);
        const t = String(data.hasil.teks || '');
        return <div style={{ position: 'absolute', left: 140, right: 140, top: akhirY + 50, textAlign: 'center', opacity: p, transform: `scale(${0.6 + 0.4 * p})`, fontFamily: HURUF, fontWeight: 900, fontSize: ukuranPas(t, 64, 790, HURUF, 900, -1, 30), color: c, textShadow: `0 0 30px ${c}88` }}>{t}</div>;
      })()}
    </AbsoluteFill>
  );
};

/* ---------------- BANDING: dua kartu bertumpuk ---------------- */
export const BandingD: React.FC<P> = ({ lt, d, data }) => {
  const sk = skala(d, 2.0);
  const l = lt * sk;
  const sisi = [data?.kiri || {}, data?.kanan || {}];
  const wr = [warna(sisi[0].warna, K.cyan), warna(sisi[1].warna, '#9FB3C8')];
  const tops = [320, 860];
  const vs = pr(l, 0.7, 0.3, eBack);
  return (
    <AbsoluteFill>
      {redam(0.5)}
      {sisi.map((s: any, k: number) => {
        const p = pr(l, 0.1 + 0.45 * k, 0.4);
        const baris: string[] = (Array.isArray(s.baris) ? s.baris : []).slice(0, 3).map(String);
        const ukr = Math.min(60, ...baris.map((b) => ukuranPas(b, 60, 680, HURUF, 800, -1, 30)));
        return (
          <div key={k} style={{ position: 'absolute', left: 150, top: tops[k], width: 780, height: 430, ...kotak(wr[k], 0.3), opacity: p, transform: `translateX(${(k ? 1 : -1) * (1 - p) * 120}px)`, padding: '30px 40px', boxSizing: 'border-box' }}>
            <div style={{ fontFamily: MONO, fontSize: 34, letterSpacing: 8, color: wr[k], marginBottom: 14 }}>{String(s.judul || '').toUpperCase()}</div>
            {baris.map((b, i) => (
              <div key={i} style={{ fontFamily: HURUF, fontWeight: 800, fontSize: ukr, lineHeight: 1.3, color: '#fff', whiteSpace: 'nowrap', opacity: pr(l, 0.45 + 0.45 * k + 0.18 * i, 0.25) }}>{b}</div>
            ))}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 765, textAlign: 'center', fontFamily: HURUF, fontWeight: 900, fontSize: 70, color: K.cyan, opacity: vs, transform: `scale(${0.4 + 0.6 * vs})`, textShadow: '0 0 30px rgba(79,227,236,0.55)' }}>{String(data?.vs || 'VS')}</div>
    </AbsoluteFill>
  );
};

/* ---------------- KETIK: kode diketik → hasil di monitor ---------------- */
export const KetikD: React.FC<P> = ({ lt, d, data }) => {
  const kode: string[] = (Array.isArray(data?.kode) ? data.kode : []).slice(0, 4).map(String);
  const gabung = kode.join('\n');
  const cps = Math.max(26, gabung.length / 1.6);
  const tEnd = 0.15 + gabung.length / cps;
  const hasil = data?.hasil;
  const sk = skala(d, hasil ? tEnd + 1.9 : tEnd + 0.7);
  const l = lt * sk;
  const n = Math.floor(Math.max(0, l - 0.15) * cps);
  const tampil = gabung.slice(0, Math.min(gabung.length, n)).split('\n');
  const kursor = Math.floor(l * 3) % 2 === 0;
  const panel = pr(l, 0, 0.3);
  const panelH = 100 + kode.length * 76;
  const sorot = String(data?.sorot || '');
  const sorotP = pr(l, tEnd + 0.25, 0.25);
  const monTop = 330 + panelH + 150;
  const mon = pr(l, tEnd - 0.4, 0.4);
  const chip = pr(l, tEnd + 0.5, 0.3, eBack);
  const baca = pr(l, tEnd + 0.65, 0.9, Easing.linear);
  const hijau = hasil ? l > tEnd + 1.55 : false;
  const baris: string[] = hasil && Array.isArray(hasil.baris) ? hasil.baris.slice(0, 3).map(String) : [];
  const bs = hasil?.badgeSebelum, bk = hasil?.badgeSesudah;
  const cb = chip > 0.5 ? warna(bk?.warna, K.cyan) : warna(bs?.warna, K.amber);
  const ukrKode = Math.min(50, ...kode.map((k) => ukuranPas(k, 50, 850, MONO, 500, 0, 26)));
  return (
    <AbsoluteFill>
      {redam(0.5)}
      <div style={{ position: 'absolute', left: 80, top: 330, width: 920, ...kotak(K.cyan, 0.3), opacity: panel, transform: `translateY(${(1 - panel) * 40}px)`, borderWidth: 4 }}>
        <div style={{ padding: '10px 28px', fontFamily: MONO, fontSize: 28, letterSpacing: 6, color: K.dim, background: '#151D26', borderRadius: '20px 20px 0 0' }}>{String(data?.berkas || 'main.cpp')}</div>
        <div style={{ padding: '24px 34px 30px', fontFamily: MONO, fontSize: ukrKode, lineHeight: 1.5, color: K.text }}>
          {kode.map((full, i) => {
            const s = tampil[i] ?? '';
            const akhirBaris = i === Math.max(0, tampil.length - 1);
            const at = sorot ? full.indexOf(sorot) : -1;
            const isi = at >= 0 && s.length > at ? (
              <>
                {s.slice(0, at)}
                <span style={{ background: `rgba(79,227,236,${0.9 * sorotP})`, color: sorotP > 0.5 ? K.bg : K.cyan, borderRadius: 8, padding: '0 6px', margin: '0 -6px', fontWeight: 700 }}>{s.slice(at, at + sorot.length)}</span>
                {s.slice(at + sorot.length)}
              </>
            ) : s;
            return (
              <div key={i} style={{ whiteSpace: 'pre', minHeight: 75, color: i === 0 && !/[;=]/.test(full) ? K.cyan : K.text }}>
                {isi}
                {akhirBaris && kursor && l < tEnd + 0.4 && <span style={{ color: K.cyan }}>▌</span>}
              </div>
            );
          })}
        </div>
      </div>
      {hasil && (
        <>
          <svg data-qa="hias" width={1080} height={1920} style={{ position: 'absolute', inset: 0, opacity: mon }}>
            <line x1={540} y1={330 + panelH + 20} x2={540} y2={monTop - 50} stroke={K.cyan} strokeWidth={5} strokeDasharray="14 12" strokeDashoffset={-l * 120} opacity={0.8} />
            <path d={`M510,${monTop - 68} L540,${monTop - 34} L570,${monTop - 68}`} fill="none" stroke={K.cyan} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ position: 'absolute', left: 150, top: monTop, width: 780, height: 500, transform: `scale(${0.6 + 0.4 * mon})`, transformOrigin: '540px 0', opacity: mon, ...kotak(hijau ? K.ok : K.err, hijau ? 0.45 : 0.35), overflow: 'hidden' }}>
            <div style={{ height: 66, background: '#151D26', display: 'flex', alignItems: 'center', padding: '0 24px', gap: 12 }}>
              {['#FF6B6B', '#FFB547', '#45D99A'].map((c) => <div key={c} data-qa="hias" style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
              <div style={{ fontFamily: HURUF, fontWeight: 700, fontSize: 30, color: K.text, marginLeft: 12 }}>{String(hasil.judul || 'Serial Monitor')}</div>
              {(bs || bk) && <div style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 28, color: cb, border: `2px solid ${cb}`, borderRadius: 10, padding: '4px 14px' }}>{chip > 0.5 ? bk?.teks ?? bs?.teks : bs?.teks ?? bk?.teks}</div>}
            </div>
            <div style={{ padding: '30px 30px', fontFamily: MONO, fontSize: 46, lineHeight: 1.7, color: hijau ? '#EEF3F6' : '#C9D1C8' }}>
              {baris.map((b, i) => <div key={i} style={{ whiteSpace: 'nowrap' }}>{baca >= 1 ? b : resolusi(b, Math.max(0, Math.min(1, baca * 1.2 - i * 0.12)), i * 9 + 3)}</div>)}
            </div>
          </div>
          {hasil.label && (
            <div style={{ position: 'absolute', left: 0, right: 0, top: monTop + 520, textAlign: 'center', opacity: pr(l, tEnd + 1.55, 0.3, eBack), transform: `scale(${0.6 + 0.4 * pr(l, tEnd + 1.55, 0.3, eBack)})`, fontFamily: HURUF, fontWeight: 900, fontSize: 70, color: K.ok, textShadow: '0 0 30px rgba(69,217,154,0.5)' }}>{String(hasil.label)}</div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- UNGKAP: penutup ---------------- */
export const UngkapD: React.FC<P> = ({ lt, d, data }) => {
  const sk = skala(d, 2.6);
  return <Ungkap t={lt * sk} a={0} teaser={String(data?.teaser || '')} tagline={data?.tagline} kicker={data?.kicker} />;
};

export const KOMPONEN_V3: Record<string, React.FC<P>> = { slam: SlamD, hitung: HitungD, alur: AlurD, banding: BandingD, ketik: KetikD, ungkap: UngkapD };
/** lama koreografi alami (detik) — dipakai validasi/SFX */
export const sfxV3 = (k: string, data: any, d: number): { t: number; f: string; v: number }[] => {
  if (k === 'slam') return [{ t: 0.02, f: 'impact', v: 0.65 }];
  if (k === 'hitung') return data?.bawah ? [{ t: 0.3, f: 'beep', v: 0.3 }, { t: 1.2, f: 'beep', v: 0.3 }, { t: 1.8, f: 'glitch', v: 0.4 }] : [{ t: 0.3, f: 'beep', v: 0.3 }, { t: 1.0, f: 'ding', v: 0.35 }];
  if (k === 'alur') return (data?.node ?? []).slice(0, 5).map((_: any, i: number) => ({ t: 0.2 + 0.45 * i, f: 'pop', v: 0.3 }));
  if (k === 'banding') return [{ t: 0.15, f: 'pop', v: 0.35 }, { t: 0.6, f: 'pop', v: 0.35 }, { t: 0.8, f: 'impact', v: 0.3 }];
  if (k === 'ketik') {
    const n = (data?.kode ?? []).join('\n').length;
    const tEnd = 0.15 + n / Math.max(26, n / 1.6);
    const out = [{ t: 0.2, f: 'klik', v: 0.25 }, { t: 0.6, f: 'klik', v: 0.25 }, { t: 1.0, f: 'klik', v: 0.25 }];
    if (data?.hasil) out.push({ t: tEnd + 1.55, f: 'ding', v: 0.5 });
    return out.filter((s) => s.t < d);
  }
  if (k === 'ungkap') return [{ t: 0.1, f: 'riser', v: 0.35 }, { t: 1.3, f: 'pop', v: 0.5 }];
  return [];
};
