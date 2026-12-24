"""Synthesizes warm, traditional background music for the CIENU holiday postcard videos.

Both melodies are public domain:
- "Noche de paz" (Silent Night, Gruber 1818) for the Christmas video.
- "Auld Lang Syne" (traditional) for the New Year video.

Music box + soft pad + bells. Run: python3 scripts/make-carols.py
"""
import os
import wave
import numpy as np

SR = 44100
rng = np.random.default_rng(3)


def hz(n):
    return 440 * 2 ** ((n - 69) / 12)


def add(buf, sig, t):
    i = int(t * SR)
    if i >= len(buf):
        return
    sig = sig[: len(buf) - i]
    buf[i : i + len(sig)] += sig


def musicbox(n, length=1.6):
    t = np.arange(int(length * SR)) / SR
    f = hz(n)
    e = np.minimum(t / 0.003, 1) * np.exp(-t / 0.55)
    tone = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.25) + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.06)
    return tone * e


def pad(notes, length):
    t = np.arange(int(length * SR)) / SR
    a = np.minimum(t / 0.5, 1) * np.clip((length - t) / 0.6, 0, 1)
    sig = sum(np.sin(2 * np.pi * hz(n) * t + np.sin(2 * np.pi * 0.3 * t) * 0.4) + 0.3 * np.sin(2 * np.pi * hz(n) * 2.003 * t) for n in notes)
    return sig * a / len(notes)


def bass(n, length):
    t = np.arange(int(length * SR)) / SR
    a = np.minimum(t / 0.02, 1) * np.exp(-t / 1.2) * np.clip((length - t) / 0.1, 0, 1)
    return np.sin(2 * np.pi * hz(n) * t) * a


def bells(length=0.12):
    t = np.arange(int(length * SR)) / SR
    noise = rng.standard_normal(len(t))
    X = np.fft.rfft(noise)
    f = np.fft.rfftfreq(len(t), 1 / SR)
    X *= (f > 6000)
    noise = np.fft.irfft(X, len(t))
    jingle = sum(np.sin(2 * np.pi * fr * t) for fr in (5200, 6900, 8300)) * 0.15
    return (noise * 0.6 + jingle) * np.exp(-t / 0.04)


def chime(n):
    t = np.arange(int(3 * SR)) / SR
    f = hz(n)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.4)) * np.exp(-t / 1.2) * np.minimum(t / 0.002, 1)


def render(melody, unit, chords, bar_units, total, jingle, start=0.6, pickup=0):
    N = int(total * SR)
    mel = np.zeros(N)
    acc = np.zeros(N)
    t = start
    for n, d in melody:
        if n is not None:
            add(mel, musicbox(n, max(1.2, d * unit + 0.8)), t)
        t += d * unit
    end = t
    bar = bar_units * unit
    for i, (root, notes) in enumerate(chords):
        tb = start + pickup * unit + i * bar
        last = i == len(chords) - 1
        L = (total - tb - 0.2) if last else bar + 0.4
        add(acc, pad(notes, L) * 0.5, tb)
        add(acc, bass(root, min(L, bar)) * 0.55, tb)
    if jingle:
        k = 0
        tj = start
        while tj < end:
            add(acc, bells() * (0.22 if k % 2 == 0 else 0.12), tj)
            tj += unit * (bar_units / 2)
            k += 1
    add(acc, chime(84) * 0.25, end)
    add(acc, chime(91) * 0.18, end + 0.25)
    music = 0.75 * mel + 0.55 * acc
    tt = np.arange(N) / SR
    music *= np.clip(tt / 0.3, 0, 1) * np.clip((total - tt) / 1.5, 0, 1)
    # Simple room reverb
    rev = np.zeros(N)
    for dly, g in ((0.031, 0.35), (0.047, 0.3), (0.071, 0.25), (0.113, 0.2), (0.167, 0.15)):
        d = int(dly * SR)
        rev[d:] += music[:-d] * g
    return np.tanh((music + 0.6 * rev) * 1.1)


def save(name, x, peak=0.85):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    data = (x * 32767).astype(np.int16)
    with wave.open(name, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(np.repeat(data[:, None], 2, axis=1).tobytes())


G4, A4, B4, C5, D5, E5, F5, G5, A5 = 67, 69, 71, 72, 74, 76, 77, 79, 81
E4, F4 = 64, 65

# Noche de paz, 6/8, en eighth notes
silent = [
    (G4, 3), (A4, 1), (G4, 2), (E4, 6),
    (G4, 3), (A4, 1), (G4, 2), (E4, 6),
    (D5, 4), (D5, 2), (B4, 6),
    (C5, 4), (C5, 2), (G4, 6),
    (A4, 4), (A4, 2), (C5, 3), (B4, 1), (A4, 2),
    (G4, 3), (A4, 1), (G4, 2), (E4, 6),
    (A4, 4), (A4, 2), (C5, 3), (B4, 1), (A4, 2),
    (G4, 3), (A4, 1), (G4, 2), (E4, 6),
]
silent = [(n + 12 if n is not None else None, d) for n, d in silent]
C, F, G7, Am, G = (48, [60, 64, 67]), (53, [60, 65, 69]), (43, [59, 62, 65, 67]), (45, [60, 64, 69]), (43, [59, 62, 67])
silent_chords = [C, C, G7, C, F, C, F, C, C]

# Auld Lang Syne, 4/4, en eighth notes (con anacrusa)
auld = [
    (G4, 2),
    (C5, 3), (C5, 1), (C5, 2), (E5, 2),
    (D5, 3), (C5, 1), (D5, 2), (E5, 1), (D5, 1),
    (C5, 3), (C5, 1), (E5, 2), (G5, 2),
    (A5, 6), (A5, 2),
    (G5, 3), (E5, 1), (E5, 2), (C5, 2),
    (D5, 3), (C5, 1), (D5, 2), (E5, 1), (D5, 1),
    (C5, 3), (A4, 1), (A4, 2), (G4, 2),
    (C5, 8),
]
auld_chords = [C, G, C, F, C, G, F, C, C]

os.makedirs('public/postal', exist_ok=True)
# Navidad: corchea = 0.24 s, compás de 6/8 = 1.44 s
save('public/postal/navidad.wav', render(silent, 0.24, silent_chords, 6, 14.0, True))
# Año Nuevo: corchea = 0.18 s, compás de 4/4 = 1.44 s; acordes empiezan tras la anacrusa
save('public/postal/anio.wav', render(auld, 0.18, auld_chords, 8, 14.0, False, start=0.6, pickup=2))
print('ok')
