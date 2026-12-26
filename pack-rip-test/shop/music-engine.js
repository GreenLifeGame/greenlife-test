/* ============================================================================
   GAME MUSIC ENGINE — background music + pack-buy suspense, all made in code
   ----------------------------------------------------------------------------
   Cody 2026-12-11: "all the games need music like simple farmer has. Different
   styles in each game but never the same music used more than 1 time" and "all
   packs/chests need suspenseful music start after you click buy".
   Same approach as Simple Farmer's farmer-music.js: zero audio files, zero
   licensing — every drum and synth is built live with the Web Audio API. Each
   game keeps its OWN copy of this file and its OWN songs (the games never share
   code), so no track or cue is ever reused between games.

   Background: 4 tracks per game, each one 32-bar arrangement (~1 minute), then
   the next track starts:
     bars  0– 3 intro (drums) · 4–15 groove (+snare, bass, chords)
     16–23 lift (+lead) · 24–27 breakdown (no kick, filter opens) · 28–31 build
   Suspense: a separate loop that starts when Buy is tapped, accelerates and
   rises for `riseSec`, then holds at the top until stopSuspense() (the reveal
   starting, the purchase failing, or a 60 s safety stop). The background music
   dips under it and comes back after.

   Timing uses the look-ahead scheduler (a 25 ms timer queues notes ~120 ms ahead
   on the audio clock). Browsers only allow audio after a tap, so start calls
   come from a user gesture; the music on/off choice is remembered per device.
   ========================================================================== */

const LOOKAHEAD = 0.12;
const TICK_MS = 25;
const BARS = 32;

export function createGameMusic({ songs, suspense, prefKey, volume = 0.26 }) {
  let sfx = null;
  let ctx = null, master = null, musicBus = null, duckBus = null, delay = null, susBus = null, noiseBuf = null;
  let timer = null, nextTime = 0, songIdx = 0, songStep = 0, step16 = 0, playing = false;
  let sus = null;   // { timer, next, beat, t0, stopAt }

  const preferred = () => { try { return localStorage.getItem(prefKey) !== "0"; } catch { return true; } };
  const savePref = (on) => { try { localStorage.setItem(prefKey, on ? "1" : "0"); } catch { /* private mode */ } };
  // a player can lock one song (it loops) or leave it on shuffle (Cody 2026-12-11); remembered per device
  let locked = (() => { try { const v = localStorage.getItem(prefKey + ":track"); const n = v == null ? NaN : Number(v); return Number.isInteger(n) && n >= 0 && n < songs.length ? n : null; } catch { return null; } })();

  function loadSong(i) {
    songIdx = ((i % songs.length) + songs.length) % songs.length;
    songStep = 0;
    step16 = 60 / songs[songIdx].bpm / 4;
    if (delay) delay.delayTime.setValueAtTime(step16 * 3, ctx.currentTime);   // dotted-8th echo
  }
  function setup() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    // a context made before the first tap starts suspended: wake it on the next tap anywhere
    const resumeOnTap = () => { if (ctx.state === "suspended") ctx.resume(); };
    window.addEventListener("pointerdown", resumeOnTap); window.addEventListener("keydown", resumeOnTap);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.15;
    master = ctx.createGain(); master.gain.value = 1; master.connect(comp).connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    duckBus = ctx.createGain(); duckBus.connect(musicBus);
    susBus = ctx.createGain(); susBus.gain.value = 0; susBus.connect(master);
    sfx = ctx.createGain(); sfx.gain.value = 1; sfx.connect(master);
    delay = ctx.createDelay(1);
    const fb = ctx.createGain(); fb.gain.value = 0.34;
    const wet = ctx.createGain(); wet.gain.value = 0.35;
    delay.connect(fb).connect(delay); delay.connect(wet).connect(duckBus);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    loadSong(locked ?? Math.floor(Math.random() * songs.length));
    return true;
  }

  /* ---------------- instruments (out = the bus they play into) ---------------- */
  function kick(t, { tone = "punch", out = musicBus, gain = 1, pump = true } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    const [f0, f1, len] = tone === "deep" ? [120, 38, 0.5] : tone === "soft" ? [110, 50, 0.3] : [170, 45, 0.34];
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + 0.12);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.05);
    if (pump && out === musicBus) { duckBus.gain.cancelScheduledValues(t); duckBus.gain.setValueAtTime(0.4, t); duckBus.gain.linearRampToValueAtTime(1, t + 0.22); }
  }
  function noise(t, { dur, type, freq, q = 0.8, gain, out = musicBus, sweepTo }) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function tone(t, { f, f2, wave = "sine", dur, gain, out = musicBus, cutoff = 6000, q = 1, attack = 0.004 }) {
    const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = wave; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    fl.type = "lowpass"; fl.frequency.value = cutoff; fl.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(fl).connect(g).connect(out); o.start(t); o.stop(t + dur + 0.03);
  }
  const hat = (t, open, accent, out) => noise(t, { dur: open ? 0.16 : 0.04, type: "highpass", freq: open ? 6500 : 8500, gain: open ? 0.14 : accent ? 0.1 : 0.055, out });
  function snareHit(t, type, out = musicBus, gain = 1) {
    if (type === "clap") [0, 0.011, 0.023].forEach((o, i) => noise(t + o, { dur: i === 2 ? 0.16 : 0.03, type: "bandpass", freq: 1500, q: 1.2, gain: 0.28 * gain, out }));
    else if (type === "rim") { noise(t, { dur: 0.03, type: "bandpass", freq: 3200, q: 4, gain: 0.3 * gain, out }); tone(t, { f: 900, dur: 0.03, gain: 0.12 * gain, wave: "square", out }); }
    else if (type === "gated") { noise(t, { dur: 0.22, type: "bandpass", freq: 1700, q: 0.6, gain: 0.34 * gain, out }); tone(t, { f: 200, f2: 140, dur: 0.12, gain: 0.2 * gain, out }); }
    else { noise(t, { dur: 0.12, type: "bandpass", freq: 2000, q: 0.8, gain: 0.3 * gain, out }); tone(t, { f: 230, f2: 150, dur: 0.09, gain: 0.16 * gain, out }); }
  }
  function perc(t, type, out = musicBus, gain = 1) {
    if (type === "anvil") { [1, 2.76, 5.4].forEach((m, i) => tone(t, { f: 520 * m, dur: 0.35 - i * 0.08, gain: (0.06 - i * 0.015) * gain, wave: "square", cutoff: 9000, out })); }
    else if (type === "wood") tone(t, { f: 1150, f2: 900, dur: 0.06, gain: 0.16 * gain, wave: "triangle", out });
    else if (type === "shaker") noise(t, { dur: 0.06, type: "highpass", freq: 5200, q: 0.7, gain: 0.07 * gain, out });
    else if (type === "cowbell") { tone(t, { f: 540, dur: 0.18, gain: 0.07 * gain, wave: "square", cutoff: 3000, out }); tone(t, { f: 800, dur: 0.18, gain: 0.05 * gain, wave: "square", cutoff: 3000, out }); }
    else if (type === "metal") noise(t, { dur: 0.08, type: "bandpass", freq: 4800, q: 9, gain: 0.22 * gain, out });
  }
  const tom = (t, f, out = musicBus, gain = 1) => tone(t, { f: f * 1.6, f2: f, dur: 0.32, gain: 0.32 * gain, wave: "sine", out });
  function synth(t, { freqs, wave, cutoff, cutoffStart, q = 2, gain, dur, detune = [0], toDelay = false, out }) {
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.Q.value = q;
    f.frequency.setValueAtTime(cutoffStart ?? cutoff, t);
    if (cutoffStart) f.frequency.exponentialRampToValueAtTime(cutoff, t + Math.min(0.12, dur));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.01, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    f.connect(g); g.connect(out || duckBus); if (toDelay) g.connect(delay);
    freqs.forEach((fr) => detune.forEach((det) => { const o = ctx.createOscillator(); o.type = wave; o.frequency.value = fr; o.detune.value = det; o.connect(f); o.start(t); o.stop(t + dur + 0.02); }));
  }

  /* ---------------- arrangement ---------------- */
  const has = (arr, i) => Array.isArray(arr) && arr.includes(i);
  function playStep(song, s, t) {
    const bar = Math.floor(s / 16), i = s % 16, chord = song.chords[bar % song.chords.length];
    const intro = bar < 4, breakdown = bar >= 24 && bar < 28, build = bar >= 28, groove = !intro && !breakdown;
    const d = song.drums;
    if (!breakdown && has(d.kick, i)) kick(t, { tone: d.kickTone, pump: song.pump !== false });
    if (!breakdown || bar >= 26) { if (has(d.hatOpen, i)) hat(t, true); else if (has(d.hats, i)) hat(t, false, i % 4 === 0); }
    if (groove && !build && has(d.snare, i)) snareHit(t, d.snareType);
    if (d.perc && (groove || bar >= 2) && has(d.perc.steps, i)) perc(t, d.perc.type);
    if (d.toms && groove) d.toms.forEach(([st, f]) => { if (st === i && (!d.tomsEvery || bar % d.tomsEvery === d.tomsEvery - 1)) tom(t, f); });
    if (build) { const every = bar < 30 ? 4 : bar < 31 ? 2 : 1; if (i % every === 0) snareHit(t, d.rollType || "snare", musicBus, 0.3 + ((bar - 28) * 16 + i) / 64 * 0.7); }
    if (song.crackle && Math.random() < 0.35) noise(t, { dur: 0.012, type: "highpass", freq: 3000, gain: 0.02 + Math.random() * 0.03 });
    // bass
    const b = song.bass;
    if (groove && b && has(b.steps, i)) {
      const mult = b.up && has(b.up, i) ? 2 : 1, wob = b.wobble ? 260 + 220 * Math.sin((s / 64) * Math.PI) : b.cutoff;
      synth(t, { freqs: [chord.root * mult], wave: b.wave, cutoff: wob, cutoffStart: b.cutoffStart, q: b.q ?? 2, gain: b.gain ?? 0.3, dur: step16 * (b.len ?? 1.8), detune: b.detune || [0] });
    }
    // chords
    const c = song.chord;
    if (!intro && c && has(c.steps, i)) {
      const open = breakdown ? 900 + ((bar - 24) * 16 + i) * 40 : c.cutoff ?? 2000;
      synth(t, { freqs: chord.notes, wave: c.wave, cutoff: open, cutoffStart: c.cutoffStart, q: c.q ?? 1, gain: c.gain ?? 0.08, dur: step16 * (c.len ?? 2), detune: c.detune || [0], toDelay: !!c.echo });
    }
    // lead
    const l = song.lead;
    if (l && bar >= 16 && bar < 28 && i % l.every === 0) {
      const tones = [...chord.notes.slice(0, 3), chord.notes[0] * 2];
      const n = tones[l.pattern[(i / l.every) % l.pattern.length] % tones.length];
      if (n) synth(t, { freqs: [n * l.octave], wave: l.wave, cutoff: l.cutoff ?? 3200, q: 1, gain: l.gain ?? 0.04, dur: step16 * l.every * (l.len ?? 0.9), toDelay: true });
    }
  }
  function tick() {
    while (nextTime < ctx.currentTime + LOOKAHEAD) {
      const song = songs[songIdx], swing = songStep % 2 === 1 ? (song.swing || 0) * step16 : 0;
      playStep(song, songStep, nextTime + swing);
      nextTime += step16; songStep++;
      if (songStep >= BARS * 16) loadSong(locked ?? songIdx + 1);   // a locked song loops
    }
  }

  /* ---------------- suspense (pack buy) ---------------- */
  function susTick() {
    const S = suspense, now = ctx.currentTime;
    while (sus.next < now + LOOKAHEAD) {
      const t = sus.next, k = Math.min(1, (t - sus.t0) / S.riseSec);   // 0 → 1 over the rise, then holds
      const bpm = S.bpmFrom + (S.bpmTo - S.bpmFrom) * k * k, beat = 60 / bpm / 2;   // 8th notes
      const n = sus.beat;
      if (n % 2 === 0) { kick(t, { tone: "deep", out: susBus, gain: 0.85, pump: false }); if (S.heartbeat) kick(t + 0.16, { tone: "soft", out: susBus, gain: 0.5, pump: false }); }
      if (S.tick) perc(t, S.tick, susBus, 0.6 + 0.6 * k);
      if (S.toms && n % 4 === 3) tom(t, S.toms[Math.floor(n / 4) % S.toms.length], susBus, 0.6 + 0.5 * k);
      if (S.arp) { const note = S.arp[n % S.arp.length] * (k > 0.6 ? 2 : 1); tone(t, { f: note, dur: beat * 0.9, gain: 0.025 + 0.03 * k, wave: S.arpWave || "triangle", out: susBus, cutoff: 1500 + 4000 * k }); }
      if (n % 16 === 0) {   // a drone + riser bar
        const bar = beat * 16;
        tone(t, { f: S.root, dur: bar * 1.05, gain: 0.12, wave: S.droneWave || "sawtooth", out: susBus, cutoff: 300 + 1600 * k, attack: 0.3 });
        tone(t, { f: S.root * 1.5, dur: bar * 1.05, gain: 0.06, wave: S.droneWave || "sawtooth", out: susBus, cutoff: 300 + 1600 * k, attack: 0.3 });
        noise(t, { dur: bar, type: "bandpass", freq: 300 + 1500 * k, sweepTo: 1200 + 4000 * k, q: 3, gain: 0.05 + 0.07 * k, out: susBus });
        if (S.siren) tone(t, { f: S.root * 4, f2: S.root * 8, dur: bar * 0.9, gain: 0.03 + 0.03 * k, wave: "sine", out: susBus, attack: 0.2 });
      }
      sus.next += beat; sus.beat++;
    }
    if (now > sus.stopAt) stopSuspense();
  }
  function startSuspense() {
    if (!suspense || !setup()) return;
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;
    if (sus) { sus.stopAt = now + 60; return; }   // already building: keep going
    sus = { next: now + 0.05, beat: 0, t0: now, stopAt: now + 60, timer: setInterval(susTick, TICK_MS) };
    susBus.gain.cancelScheduledValues(now); susBus.gain.setValueAtTime(susBus.gain.value, now); susBus.gain.linearRampToValueAtTime(suspense.volume ?? 0.42, now + 0.25);
    musicBus.gain.cancelScheduledValues(now); musicBus.gain.setValueAtTime(musicBus.gain.value, now); musicBus.gain.linearRampToValueAtTime(playing ? volume * 0.15 : 0, now + 0.4);
  }
  function stopSuspense() {
    if (!sus || !ctx) return;
    clearInterval(sus.timer); sus = null;
    const now = ctx.currentTime;
    susBus.gain.cancelScheduledValues(now); susBus.gain.setValueAtTime(susBus.gain.value, now); susBus.gain.linearRampToValueAtTime(0, now + 0.5);
    musicBus.gain.cancelScheduledValues(now); musicBus.gain.setValueAtTime(musicBus.gain.value, now); musicBus.gain.linearRampToValueAtTime(playing ? volume : 0, now + 2);
  }

  /* ---------------- game stings: the pack show's musical hits, played in the CURRENT song's key and sound ---------------- */
  // kind: "clue" (a clue lands), "rarity" (the rarity shows), "prize" (the slab flips). tier 0..5 makes it bigger.
  function sting(kind, tier = 0) {
    if (!setup()) return;
    if (ctx.state === "suspended") ctx.resume();
    const song = songs[songIdx], st = song.sting || {};
    // land ON the music: wait for the next sixteenth the song is about to play (at most about a tenth of a second away)
    const t = playing ? Math.max(nextTime, ctx.currentTime + 0.01) : ctx.currentTime + 0.02;
    const at16 = playing ? songStep : 0;
    const bar = Math.floor(songStep / 16), chord = song.chords[bar % song.chords.length];
    const wave = st.wave || "sawtooth", detune = st.detune || [-8, 8], cut = st.cutoff || 2200, beat = step16 * 4;
    if (kind === "clue") {
      tone(t, { f: chord.root * 4, f2: chord.root * 2, dur: 0.28, gain: 0.3, wave: "triangle", out: sfx, cutoff: 900 });
      if (st.toms) tom(t, chord.root * 2, sfx, 0.9);
      if (st.tick) perc(t, st.tick, sfx, 0.9);
      return;
    }
    if (kind === "rarity") {
      synth(t, { freqs: chord.notes.map((n) => n * 2), wave, cutoff: cut + 500 * tier, cutoffStart: cut * 0.35, q: 3, gain: 0.1, dur: 0.9 + 0.12 * tier, detune, toDelay: !!st.echo, out: sfx });
      tone(t, { f: chord.root * 2, dur: 0.7, gain: 0.3, wave: st.sub ? "sine" : "triangle", out: sfx, cutoff: 700 });
      if (st.toms) tom(t, chord.root * 2, sfx, 1);
      return;
    }
    // prize: a chord hit on the beat, an answer chord a beat later from Rare up, a third from Legendary up
    const hits = tier >= 4 ? 3 : tier >= 2 ? 2 : 1;
    for (let h = 0; h < hits; h++) {
      const c = song.chords[(bar + h) % song.chords.length], at = t + h * beat, top = h === hits - 1;
      const freqs = c.notes.map((n) => n * 2).concat(tier >= 3 && top ? c.notes.map((n) => n * 4) : []);
      synth(at, { freqs, wave, cutoff: cut + 600 * tier, cutoffStart: st.slow ? cut * 0.3 : undefined, q: 2, gain: 0.11, dur: top ? 1.2 + 0.25 * tier : beat * 1.1, detune, toDelay: !!st.echo, out: sfx });
      kick(at, { tone: "deep", out: sfx, gain: 0.9, pump: false });
      if (st.sub) tone(at, { f: c.root * 4, f2: c.root * 2, dur: 1.1, gain: 0.45, wave: "sine", out: sfx, cutoff: 600 });
      if (st.toms) { tom(at, c.root * 3, sfx, 1); tom(at + step16 * 2, c.root * 2, sfx, 1); }
      noise(at, { dur: 0.5 + 0.2 * tier, type: "highpass", freq: 5000, gain: 0.08 + 0.02 * tier, out: sfx });
    }
    // then the song's own lead takes over and ROLLS with the track: its pattern, its sound, on the sixteenths, through the echo,
    // following whatever chord the song is on, for one bar (two from Epic up). Soft-edged and filtered, so it reads as part of the music.
    const l = song.lead || { wave: "sawtooth", pattern: [0, 1, 2, 3], octave: 2, every: 2 };
    const steps = (tier >= 3 ? 32 : 16), from = hits * 4;
    for (let k = from; k < from + steps; k += l.every) {
      const sAbs = at16 + k, c = song.chords[Math.floor(sAbs / 16) % song.chords.length];
      const tones = [...c.notes.slice(0, 3), c.notes[0] * 2];
      const n = tones[l.pattern[Math.floor(k / l.every) % l.pattern.length] % tones.length];
      const fade = 1 - (k - from) / steps;
      synth(t + k * step16, { freqs: [n * l.octave], wave: l.wave, cutoff: 1400 + 1800 * fade, cutoffStart: 600, q: 2, gain: (l.gain ?? 0.04) * (1.2 + 0.25 * tier) * (0.35 + 0.65 * fade), dur: step16 * l.every * 1.6, detune: [-7, 7], toDelay: true, out: sfx });
    }
  }

  /* ---------------- public API ---------------- */
  function startMusic() {
    if (!setup()) return false;
    if (ctx.state === "suspended") ctx.resume();
    savePref(true);
    if (playing) return true;
    playing = true; nextTime = ctx.currentTime + 0.08;
    musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
    musicBus.gain.linearRampToValueAtTime(sus ? volume * 0.15 : volume, ctx.currentTime + 1.5);
    timer = setInterval(tick, TICK_MS);
    return true;
  }
  function stopMusic(remember = true) {
    if (remember) savePref(false);
    if (!ctx || !playing) return;
    playing = false; clearInterval(timer); timer = null;
    musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
    musicBus.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
  }
  return {
    sting, startMusic, stopMusic, startSuspense, stopSuspense, musicPreferred: preferred,
    skipTrack: () => { if (ctx) loadSong(songIdx + 1); },
    trackNames: () => songs.map((x) => x.name),
    lockedTrack: () => locked,
    /** Lock one song by index (it loops), or null for shuffle. Jumps to it straight away if music is playing. */
    setLockedTrack: (i) => { locked = Number.isInteger(i) && i >= 0 && i < songs.length ? i : null; try { if (locked == null) localStorage.removeItem(prefKey + ":track"); else localStorage.setItem(prefKey + ":track", String(locked)); } catch { /* private mode */ } if (ctx && locked != null) { loadSong(locked); nextTime = Math.max(nextTime, ctx.currentTime + 0.05); } },
    musicPlaying: () => playing, currentTrackName: () => songs[songIdx]?.name || "",
  };
}
