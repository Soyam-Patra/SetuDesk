import os
import subprocess
import wave
import numpy as np

SR = 48000
DURATION = 45.0
N = int(SR * DURATION)
WORK_DIR = r"d:\agenticx\brag-output\work"
AUDIO_DIR = os.path.join(WORK_DIR, "audio")
FFMPEG = r"D:\ffmpeg\ffmpeg-2026-07-13-git-9c2aabaa34-essentials_build\bin\ffmpeg.exe"


def load_wav_mono(path):
    with wave.open(path, "rb") as w:
        ch = w.getnchannels()
        sw = w.getsampwidth()
        fr = w.getframerate()
        raw = w.readframes(w.getnframes())
    if sw == 2:
        arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    else:
        arr = np.frombuffer(raw, dtype=np.uint8).astype(np.float32) / 128.0 - 1.0
    if ch > 1:
        arr = arr.reshape(-1, ch).mean(axis=1)
    if fr != SR:
        # Linear resample cleanly to 48kHz
        x_old = np.linspace(0, 1, len(arr), endpoint=False)
        x_new = np.linspace(0, 1, int(len(arr) * SR / fr), endpoint=False)
        arr = np.interp(x_new, x_old, arr).astype(np.float32)
    return arr


def add_tone(buf, start_s, dur_s, freq, amp=0.1, attack=0.015, pan=0.0):
    i0 = int(start_s * SR)
    length = int(dur_s * SR)
    if i0 >= N or length <= 0:
        return
    i1 = min(N, i0 + length)
    m = i1 - i0
    t = np.arange(m, dtype=np.float32) / SR
    env = np.exp(-t * (3.8 / max(dur_s, 0.1)))
    atk_n = max(1, int(attack * SR))
    if m > atk_n:
        env[:atk_n] *= np.linspace(0.0, 1.0, atk_n, dtype=np.float32)
    sig = (
        np.sin(2 * np.pi * freq * t)
        + 0.25 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 6.0)
    ) * env * amp
    gL = np.sqrt(0.5 * (1.0 - pan))
    gR = np.sqrt(0.5 * (1.0 + pan))
    buf[i0:i1, 0] += sig * gL
    buf[i0:i1, 1] += sig * gR


def add_shaker(buf, start_s, amp=0.018):
    i0 = int(start_s * SR)
    m = min(N - i0, int(0.06 * SR))
    if i0 < 0 or m <= 0:
        return
    t = np.arange(m, dtype=np.float32) / SR
    rng = np.random.default_rng(int(start_s * 1000) + 7)
    noise = rng.normal(0.0, 1.0, m).astype(np.float32)
    # Softly band-limit via moving difference
    noise = np.convolve(noise, [0.5, -0.5], mode="same") * np.exp(-t * 55.0) * amp
    buf[i0:i0 + m, 0] += noise
    buf[i0:i0 + m, 1] += noise


def add_kick(buf, start_s, amp=0.14):
    i0 = int(start_s * SR)
    m = min(N - i0, int(0.18 * SR))
    if i0 < 0 or m <= 0:
        return
    t = np.arange(m, dtype=np.float32) / SR
    freq = 55.0 + 75.0 * np.exp(-t * 36.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sig = np.sin(phase) * np.exp(-t * 16.0) * amp
    buf[i0:i0 + m, 0] += sig
    buf[i0:i0 + m, 1] += sig


def main():
    # 1. Process voiceover clips with warm EQ + normalize via ffmpeg first
    vo_schedule = [
        ("vo1", 0.25),
        ("vo2", 5.15),
        ("vo3", 12.35),
        ("vo4", 24.35),
        ("vo5", 33.30),
        ("vo6", 39.95),
    ]
    vo_track = np.zeros(N, dtype=np.float32)
    duck_mask = np.zeros(N, dtype=np.float32)

    for vid, start_s in vo_schedule:
        raw_wav = os.path.join(AUDIO_DIR, f"{vid}.wav")
        eq_wav = os.path.join(AUDIO_DIR, f"{vid}_eq.wav")
        subprocess.run(
            [
                FFMPEG, "-y", "-i", raw_wav,
                "-af", "highpass=f=95,lowpass=f=7200,equalizer=f=220:t=q:w=1.1:g=2.5,acompressor=threshold=-18dB:ratio=2.5:attack=15:release=120,loudnorm=I=-16:TP=-2.0",
                "-ar", str(SR), "-ac", "1", eq_wav,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        clip = load_wav_mono(eq_wav)
        i0 = int(start_s * SR)
        i1 = min(N, i0 + len(clip))
        vo_track[i0:i1] += clip[: i1 - i0]
        pad0 = max(0, i0 - int(0.15 * SR))
        pad1 = min(N, i1 + int(0.25 * SR))
        duck_mask[pad0:pad1] = 1.0

    # Smooth duck envelope (150ms release/attack smoothing)
    win = int(0.12 * SR)
    kernel = np.ones(win, dtype=np.float32) / win
    duck_smooth = np.convolve(duck_mask, kernel, mode="same")
    music_gain = 1.0 - 0.50 * np.clip(duck_smooth, 0.0, 1.0)

    # 2. Synthesize F-major warm beat-locked music bed (100 BPM: beat=0.6s, bar=2.4s)
    music = np.zeros((N, 2), dtype=np.float32)
    chords = [
        (174.61, [261.63, 329.63, 349.23, 440.00]),  # Fmaj7
        (164.81, [261.63, 329.63, 392.00, 440.00]),  # C/E
        (146.83, [261.63, 349.23, 440.00, 523.25]),  # Dm7
        (116.54, [233.08, 293.66, 349.23, 440.00]),  # Bbmaj7
    ]

    beat = 0.60
    total_beats = int(DURATION / beat)
    for b in range(total_beats):
        t_b = b * beat
        bar = b // 4
        chord_idx = (bar // 2) % len(chords)
        bass_f, notes = chords[chord_idx]

        # Warm bass & pad on chord change (every 4 beats)
        if b % 4 == 0:
            add_tone(music, t_b, 2.35, bass_f, amp=0.14, attack=0.04, pan=0.0)
            for idx, nf in enumerate(notes):
                add_tone(music, t_b, 2.35, nf, amp=0.042, attack=0.06, pan=-0.25 + 0.16 * idx)

        # Gentle marimba arpeggio on eighth-beat feel
        note_f = notes[b % len(notes)]
        add_tone(music, t_b, 0.45, note_f * 2.0, amp=0.032, attack=0.008, pan=0.22 if b % 2 else -0.22)
        if b % 2 == 1:
            add_tone(music, t_b + 0.30, 0.30, notes[(b + 1) % len(notes)] * 2.0, amp=0.020, attack=0.008, pan=0.12)

        # Subtle kick + shaker keeping 100 BPM grid
        if b % 4 in (0, 2):
            add_kick(music, t_b, amp=0.095)
        add_shaker(music, t_b + 0.30, amp=0.015)

    # 3. Soft F-major chimes on scene cuts & subtle click plucks on simulated button presses
    for cut_s in (4.8, 12.0, 24.0, 33.0, 39.6):
        add_tone(music, cut_s, 0.90, 698.46, amp=0.055, attack=0.01, pan=-0.15)  # F5
        add_tone(music, cut_s + 0.06, 0.90, 1046.50, amp=0.035, attack=0.01, pan=0.15)  # C6

    for click_s in (9.5, 18.6, 21.2, 25.3, 27.5, 29.5, 31.1, 36.7):
        add_tone(music, click_s, 0.10, 523.25, amp=0.045, attack=0.003, pan=0.0)

    # Fade out last 1.0s smoothly
    fade_n = int(1.0 * SR)
    music[-fade_n:, 0] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
    music[-fade_n:, 1] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)

    # Mix ducked music + centered voiceover
    mix = np.zeros((N, 2), dtype=np.float32)
    mix[:, 0] = music[:, 0] * music_gain * 0.68 + vo_track * 0.92
    mix[:, 1] = music[:, 1] * music_gain * 0.68 + vo_track * 0.92
    mix = np.tanh(mix * 0.92)  # gentle soft clip limiter
    pcm = (np.clip(mix, -0.99, 0.99) * 32767.0).astype(np.int16)

    out_wav = os.path.join(WORK_DIR, "soundtrack.wav")
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print("Wrote soundtrack:", out_wav)


if __name__ == "__main__":
    main()
