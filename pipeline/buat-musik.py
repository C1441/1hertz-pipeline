# Membuat bed musik ORISINAL (sintesis sendiri, tanpa sampel pihak lain) -> aman dari klaim Content ID.
# Pemakaian: python3 pipeline/buat-musik.py   (hasil: remotion/public/musik/bed-*.wav, loop mulus 19,2 dtk)
import numpy as np, wave, os
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'remotion', 'public', 'musik')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def nf(n): return 440.0 * 2 ** ((n - 69) / 12)

def pluck(f, dur, amp=1.0):
    t = np.arange(int(SR * dur)) / SR
    env = np.exp(-t * 7.0) * (1 - np.exp(-t * 400))
    w = np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t)*np.exp(-t*9) + 0.15*np.sin(6*np.pi*f*t)*np.exp(-t*14)
    return amp * env * w

def pad(freqs, dur, amp=1.0):
    t = np.arange(int(SR * dur)) / SR
    y = np.zeros_like(t)
    for i, f in enumerate(freqs):
        y += np.sin(2*np.pi*f*t + i) + 0.5*np.sin(2*np.pi*f*1.003*t)
    a = np.minimum(1, t / 0.9) * np.minimum(1, (dur - t) / 0.9)
    return amp * a * y / (len(freqs) * 1.5)

def tick(dur=0.05, amp=1.0):
    t = np.arange(int(SR * dur)) / SR
    return amp * rng.standard_normal(len(t)) * np.exp(-t * 90)

def kick(dur=0.22, amp=1.0):
    t = np.arange(int(SR * dur)) / SR
    f = 120 * np.exp(-t * 18) + 42
    return amp * np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 14)

def buat(nama, bpm, root, chords, pola, kick_on, hat_on, vol=0.8):
    beat = 60.0 / bpm
    bars = 8
    total = int(SR * beat * 4 * bars)
    y = np.zeros(total + SR)
    def taruh(sig, t0):
        i = int(t0 * SR); y[i:i+len(sig)] += sig[:len(y)-i]
    for bar in range(bars):
        ch = chords[(bar // 2) % len(chords)]
        t0 = bar * 4 * beat
        taruh(pad([nf(root + x) for x in ch], 4 * beat + 0.3, 0.55), t0)
        for s in range(16):
            n = pola[s % len(pola)]
            if n is None: continue
            taruh(pluck(nf(root + ch[n % len(ch)] + 12 * (n // len(ch))), beat * 0.9, 0.34), t0 + s * beat / 4)
        if kick_on:
            for b in range(4): taruh(kick(amp=0.55), t0 + b * beat)
        if hat_on:
            for s in range(16):
                if s % 2 == 1: taruh(tick(amp=0.07), t0 + s * beat / 4)
    loop = y[:total].copy()
    loop[:len(y) - total] += y[total:]            # ekor dilipat ke awal -> loop mulus
    loop = np.tanh(loop * 0.9)
    loop = loop / max(1e-6, np.abs(loop).max()) * vol
    with wave.open(os.path.join(OUT, nama), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((loop * 32767).astype(np.int16).tobytes())
    print(nama, round(len(loop) / SR, 2), 'dtk')

buat('bed-pulsa.wav', 100, 57, [[0,3,7],[ -4,0,3],[ -2,2,5],[ -5,-2,2]], [0,None,1,None,2,None,1,None,0,None,1,None,2,None,3,None], True, True)
buat('bed-malam.wav', 100, 62, [[0,3,7],[ -2,2,5],[ -4,0,3],[ -7,-4,0]], [0,None,None,1,None,None,2,None,None,1,None,None,0,None,2,None], False, True)
buat('bed-terang.wav', 100, 64, [[0,4,7],[ -3,0,4],[ -5,-1,2],[ -7,-3,0]], [0,1,2,1,0,1,2,3,0,1,2,1,0,1,2,3], True, True, 0.75)
