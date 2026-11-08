import React from 'react';
import { Composition } from 'remotion';
import { Short1Hertz } from './Short1Hertz';
import { Short1Hertz as Short1HertzLama } from './aset/template-lama/Short1Hertz';
import contoh from './contoh-konten.json';
import contohV3 from './contoh-konten-v3.json';
import { Panjang1Hertz, linimasaKira } from './Panjang1Hertz';
import { Short1HertzV3 } from './Short1HertzV3';
import { Proto15 } from './Proto15';
import contohPanjang from './contoh-panjang-mikrokontroler.json';

export const FPS = 30;

const metadata = ({ props }: { props: any }) => {
  const adegan = (props.konten as any)?.adegan ?? [];
  const akhir = adegan.length ? adegan[adegan.length - 1].selesai : 38;
  return { durationInFrames: Math.max(1, Math.round(akhir * FPS)) };
};

export const Root: React.FC = () => {
  return (
    <>
      {/* Template aktif: gaya guidebook motion graphics (16 Okt 2026) */}
      <Composition
        id="Short1Hertz"
        component={Short1Hertz}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={FPS * 38}
        defaultProps={{ konten: contoh as any }}
        calculateMetadata={metadata}
      />
      {/* Video panjang 16:9 (format katalog) */}
      <Composition
        id="Panjang1Hertz"
        component={Panjang1Hertz as any}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={FPS * 300}
        defaultProps={{ data: contohPanjang as any }}
        calculateMetadata={({ props }: { props: any }) => {
          const seg = props.segmen ?? linimasaKira(props.data);
          const akhir = props.total ?? seg[seg.length - 1].selesai;
          return { durationInFrames: Math.max(1, Math.round(akhir * FPS)) };
        }}
      />
      {/* Template utama v3 (motion graphic, 3 Nov 2026) */}
      <Composition
        id="Short1HertzV3"
        component={Short1HertzV3}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={FPS * 38}
        defaultProps={{ konten: contohV3 as any }}
        calculateMetadata={metadata}
      />
      <Composition id="Proto15" component={Proto15} width={1080} height={1920} fps={FPS} durationInFrames={450} />
      {/* Template lama (arsip), tidak dipakai pipeline */}
      <Composition
        id="Short1HertzLama"
        component={Short1HertzLama}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={FPS * 38}
        defaultProps={{ konten: contoh as any }}
        calculateMetadata={metadata}
      />
    </>
  );
};
