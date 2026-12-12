import os
import wave
import numpy as np

SR = 48000
DURATION = 20.0
N = int(SR * DURATION)
OUT_WAV = r"d:\agenticx\brag-output-2026-12-12-220046\work\soundtrack.wav"


def add_tone(buf, start_s, dur_s, freq, amp=0.1, attack=0.01, pan=0.0, harm=0.28):
    i0 = int(start_s * SR)
    length = int(dur_s * SR)
    if i0 < 0 or i0 >= N or length <= 0:
        return
    i1 = min(N, i0 + length)
    m = i1 - i0
    t = np.arange(m, dtype=np.float32) / SR
    env = np.exp(-t * (4.2 / max(dur_s, 0.08)))
    atk_n = max(1, int(attack * SR))
    if m > atk_n:
        env[:atk_n] *= np.linspace(0.0, 1.0, atk_n, dtype=np.float32)
    sig = (
        np.sin(2 * np.pi * freq * t)
        + harm * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 7.0)
        + 0.10 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 10.0)
    ) * env * amp
    gL = np.sqrt(0.5 * (1.0 - pan))
    gR = np.sqrt(0.5 * (1.0 + pan))
    buf[i0:i1, 0] += sig * gL
    buf[i0:i1, 1] += sig * gR


def add_kick(buf, start_s, amp=0.22):
    i0 = int(start_s * SR)
    m = min(N - i0, int(0.16 * SR))
    if i0 < 0 or m <= 0:
        return
    t = np.arange(m, dtype=np.float32) / SR
    freq = 52.0 + 95.0 * np.exp(-t * 42.0)
    sig = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 17.0) * amp
    buf[i0:i0 + m, 0] += sig
    buf[i0:i0 + m, 1] += sig


def add_snap(buf, start_s, amp=0.08):
    i0 = int(start_s * SR)
    m = min(N - i0, int(0.07 * SR))
    if i0 < 0 or m <= 0:
        return
    t = np.arange(m, dtype=np.float32) / SR
    rng = np.random.default_rng(int(start_s * 1000) + 19)
    n = np.convolve(rng.normal(0.0, 1.0, m).astype(np.float32), [0.5, -0.5], mode="same")
    tone = np.sin(2 * np.pi * 1180.0 * t) * np.exp(-t * 60.0) * 0.35
    sig = (n * np.exp(-t * 48.0) + tone) * amp
    buf[i0:i0 + m, 0] += sig
    buf[i0:i0 + m, 1] += sig


def add_hat(buf, start_s, amp=0.024):
    i0 = int(start_s * SR)
    m = min(N - i0, int(0.04 * SR))
    if i0 < 0 or m <= 0:
        return
    t = np.arange(m, dtype=np.float32) / SR
    rng = np.random.default_rng(int(start_s * 1000) + 53)
    n = np.convolve(rng.normal(0.0, 1.0, m).astype(np.float32), [0.5, -0.5], mode="same")
    sig = n * np.exp(-t * 85.0) * amp
    buf[i0:i0 + m, 0] += sig * 0.9
    buf[i0:i0 + m, 1] += sig * 1.1


def main():
    music = np.zeros((N, 2), dtype=np.float32)
    # 120 BPM -> beat = 0.50s, 40 beats = 20.0s
    # G major progression: Gmaj7 -> D/F# -> Em7 -> Cmaj7 (4 beats each)
    chords = [
        (98.00, [196.00, 246.94, 293.66, 369.99]),   # Gmaj7
        (92.50, [220.00, 293.66, 369.99, 440.00]),   # D/F#
        (82.41, [196.00, 246.94, 293.66, 392.00]),   # Em7
        (130.81, [196.00, 246.94, 329.63, 392.00]),  # Cmaj7
    ]
    melody = [392.00, 493.88, 587.33, 739.99, 587.33, 493.88, 659.25, 587.33]

    beat = 0.50
    for b in range(40):
        t_b = b * beat
        chord_idx = (b // 4) % len(chords)
        bass_f, notes = chords[chord_idx]

        # Warm chord stab on downbeat + syncopated beat 2.5
        if b % 4 == 0:
            add_tone(music, t_b, 1.4, bass_f, amp=0.22, attack=0.015, pan=0.0, harm=0.18)
            for idx, nf in enumerate(notes):
                add_tone(music, t_b, 1.35, nf, amp=0.068, attack=0.02, pan=-0.3 + 0.2 * idx)
        if b % 4 == 2:
            add_tone(music, t_b + 0.25, 0.75, bass_f * 1.5, amp=0.11, attack=0.01, pan=0.0, harm=0.15)
            for idx, nf in enumerate(notes):
                add_tone(music, t_b + 0.25, 0.55, nf, amp=0.045, attack=0.01, pan=-0.25 + 0.16 * idx)

        # Bright marimba melody pulse on every beat
        mf = melody[b % len(melody)]
        add_tone(music, t_b, 0.36, mf, amp=0.055, attack=0.005, pan=0.25 if b % 2 else -0.25, harm=0.35)
        if b % 2 == 1 and b < 36:
            add_tone(music, t_b + 0.25, 0.25, notes[(b + 1) % 4] * 2.0, amp=0.032, attack=0.004, pan=0.18)

        # Beat-locked drums
        if b < 36:
            if b % 2 == 0:
                add_kick(music, t_b, amp=0.19)
            else:
                add_snap(music, t_b, amp=0.075)
            add_hat(music, t_b + 0.25, amp=0.025)

    # Final Gmaj7 ring on scene 6 (18.0s)
    add_tone(music, 18.0, 1.95, 98.00, amp=0.22, attack=0.02)
    for nf in [196.00, 293.66, 392.00, 493.88, 739.99]:
        add_tone(music, 18.0, 1.90, nf, amp=0.055, attack=0.02)

    # Soft G-major scene transition chimes & UI click plucks (all in key)
    for cut_s in (2.5, 6.0, 11.5, 15.5, 18.0):
        add_tone(music, cut_s, 0.65, 783.99, amp=0.07, attack=0.006, pan=-0.2)   # G5
        add_tone(music, cut_s + 0.04, 0.65, 1174.66, amp=0.045, attack=0.006, pan=0.2)  # D6

    for click_s in (4.8, 9.0, 10.4, 12.3, 13.4, 14.3, 15.0, 16.9):
        add_tone(music, click_s, 0.08, 587.33, amp=0.06, attack=0.002)

    # Clean 0.6s outro tail fade
    fade_n = int(0.6 * SR)
    music[-fade_n:, 0] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
    music[-fade_n:, 1] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)

    mix = np.tanh(music * 0.95)
    pcm = (np.clip(mix, -0.99, 0.99) * 32767.0).astype(np.int16)

    with wave.open(OUT_WAV, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print("Wrote 20s soundtrack:", OUT_WAV)


if __name__ == "__main__":
    main()
