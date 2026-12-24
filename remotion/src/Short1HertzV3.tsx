// Template utama Shorts 1Hertz v3 (motion graphic, aksen cyan, layar penuh tanpa bingkai).
// Membaca JSON konten skema 1.0 dengan komponen v3: slam, hitung, alur, banding, ketik, ungkap.
// Sinkron suara: waktu adegan dan kata dari selaras.js (props.kata). Template lama: Short1Hertz.
import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { K, MONO, SANS } from './gaya/pustaka';
import { C, LatarHidup, Seg } from './gaya/mg';
import { KOMPONEN_V3, sfxV3 } from './gaya/mg3';
import { Grain } from './gaya/gb';
import { PemeriksaQA } from './gaya/qa';
import { resetPotong } from './gaya/ukur';

type AdeganJson = { no: number; mulai: number; selesai: number; voiceover: string; kata_kunci?: string; komponen: string; data?: any };
export type Kata = { teks: string; mulai: number; selesai: number; adegan: number; akhirFrasa?: boolean };
type Props = { konten: any; audio?: string; kata?: Kata[]; amplitudo?: number[]; musik?: string; sfx?: boolean; qa?: boolean };

const bersih = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

const SubtitleKata: React.FC<{ t: number; kata: Kata[]; adegan: AdeganJson[] }> = ({ t, kata, adegan }) => {
  const frasa = useMemo(() => {
    const out: Kata[][] = [];
    let cur: Kata[] = [];
    kata.forEach((k, i) => {
      if (cur.length && k.adegan !== cur[0].adegan) { out.push(cur); cur = []; }
      cur.push(k);
      const panjang = cur.map((x) => x.teks).join(' ').length;
      if (k.akhirFrasa || cur.length >= 6 || panjang > 30 || i === kata.length - 1) { out.push(cur); cur = []; }
    });
    if (cur.length) out.push(cur);
    return out;
  }, [kata]);
  let idx = -1;
  frasa.forEach((f, i) => { if (f[0].mulai - 0.05 <= t) idx = i; });
  if (idx < 0) return null;
  const f = frasa[idx];
  const op = interpolate(t, [f[0].mulai - 0.05, f[0].mulai + 0.08], [0.4, 1], C);
  const kunci = bersih(adegan[f[0].adegan]?.kata_kunci ?? '');
  return (
    // y 1560-1700: di bawah semua isi adegan, di atas judul/nama channel YouTube (y>=1720), lebar tidak masuk kolom tombol (x<945)
    <div style={{ position: 'absolute', top: 1560, left: 140, right: 140 }}>
      <div style={{ textAlign: 'center', fontFamily: SANS, fontSize: 56, fontWeight: 800, lineHeight: 1.25, letterSpacing: -0.5, opacity: op, textShadow: '0 3px 14px rgba(0,0,0,0.9)' }}>
        {f.map((k, i) => (
          <React.Fragment key={i}>{i > 0 ? ' ' : ''}<span style={{ whiteSpace: 'nowrap', color: kunci && bersih(k.teks).includes(kunci) ? K.cyan : K.text, opacity: k.mulai <= t ? 1 : 0.38 }}>
            {k.teks.replace(/[.,:;!]+$/, '')}
          </span></React.Fragment>
        ))}
      </div>
    </div>
  );
};

const kataCadangan = (adegan: AdeganJson[]): Kata[] => {
  const out: Kata[] = [];
  adegan.forEach((a, ai) => {
    const ws = String(a.voiceover || '').split(/\s+/).filter(Boolean);
    const bobot = ws.map((w) => w.length + 2);
    const total = bobot.reduce((x, y) => x + y, 0) || 1;
    let acc = 0;
    ws.forEach((w, i) => {
      const m = a.mulai + (acc / total) * (a.selesai - a.mulai);
      acc += bobot[i];
      out.push({ teks: w, mulai: m, selesai: a.mulai + (acc / total) * (a.selesai - a.mulai), adegan: ai, akhirFrasa: /[.,!?;:]$/.test(w) || i === ws.length - 1 });
    });
  });
  return out;
};

export const Short1HertzV3: React.FC<Props> = ({ konten, audio, kata, amplitudo, musik, sfx = true, qa = false }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  resetPotong();
  const t = frame / fps;
  const adegan: AdeganJson[] = konten?.adegan ?? [];
  const daftarKata = useMemo(() => (kata?.length ? kata : kataCadangan(adegan)), [kata, adegan]);
  const amp = amplitudo ?? [];
  const tag = useMemo(() => {
    const h = (konten?.publikasi?.hashtag_youtube ?? []).map((x: string) => x.replace('#', '')).find((x: string) => x && !/shorts|1hertz/i.test(x));
    const seri = String(konten?.strategi?.seri_label || '').trim();
    if (seri) return `1HERTZ · ${seri.toUpperCase().slice(0, 22)}`;   // penanda seri bernomor, mis. "ESP32 ERROR #1"
    return `1HERTZ · ${String(h || 'IOT').toUpperCase().slice(0, 12)}`;
  }, [konten]);

  const bunyi = useMemo(() => {
    if (!sfx) return [];
    const out: { t: number; f: string; v: number }[] = [];
    adegan.forEach((a, i) => {
      if (i > 0) out.push({ t: Math.max(0, a.mulai - 0.2), f: 'whoosh', v: 0.4 });
      for (const s of sfxV3(a.komponen, a.data ?? {}, a.selesai - a.mulai)) out.push({ t: a.mulai + s.t, f: s.f, v: s.v });
    });
    return out.filter((s) => s.t >= 0 && s.t * fps < durationInFrames - 2);
  }, [adegan, sfx, fps, durationInFrames]);

  return (
    <AbsoluteFill style={{ backgroundColor: K.bg }} data-qa-akar>
      {audio ? <Audio src={staticFile(audio)} /> : null}
      {musik ? (
        <Audio
          src={staticFile(musik)}
          loop
          volume={(f) => {
            const fade = Math.min(1, f / (fps * 1.2), (durationInFrames - f) / (fps * 1.5));
            return Math.max(0, 0.12 * fade * (1 - 0.6 * (amp[f] ?? 0)));
          }}
        />
      ) : null}
      {bunyi.map((s, i) => (
        <Sequence key={`sfx${i}`} from={Math.round(s.t * fps)} durationInFrames={fps * 2} layout="none">
          <Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v} />
        </Sequence>
      ))}

      <LatarHidup t={t} />
      {adegan.map((a, i) => {
        const Komp = KOMPONEN_V3[a.komponen] ?? KOMPONEN_V3.slam;
        return (
          <Seg key={i} t={t} a={a.mulai} b={a.selesai} awal={i === 0} akhir={i === adegan.length - 1}>
            <Komp lt={t - a.mulai} d={a.selesai - a.mulai} data={a.data ?? {}} />
          </Seg>
        );
      })}
      <div data-qa-tag style={{ position: 'absolute', top: 120, left: 60, fontFamily: MONO, fontSize: 30, letterSpacing: 4, color: K.cyan, opacity: 0.85 }}>{tag}</div>
      <SubtitleKata t={t} kata={daftarKata} adegan={adegan} />
      <Grain frame={frame} />
      {qa && <PemeriksaQA frame={frame} info={{ debug: !!(konten as any)?.__debug, hantaman: [], catatan: [] }} />}
    </AbsoluteFill>
  );
};
