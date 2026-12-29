/**
 * MAGMA CALIPER — Procedural Web Audio API Sound Engine (Phase 7)
 * Synthesizes collection, checkpoint, and damage sounds with zero external assets.
 * Exports: MagmaCaliper.SoundEngine
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});

  class SoundEngine {
    constructor(initialVolume) {
      this._ctx = null;
      this._volume = typeof initialVolume === "number" ? initialVolume / 100 : 0.8;
      this._ambienceGain = null;
      this._ambienceOsc = null;
    }

    setVolume(percent) {
      if (typeof percent === "number" && Number.isFinite(percent)) {
        this._volume = Math.max(0, Math.min(1, percent / 100));
        if (this._ambienceGain && this._ctx) {
          this._ambienceGain.gain.setTargetAtTime(0.035 * this._volume, this._ctx.currentTime, 0.05);
        }
      }
    }

    startAmbience() {
      const ctx = this._ensureContext();
      if (!ctx || this._ambienceOsc) {
        return;
      }
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(48, ctx.currentTime);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(110, ctx.currentTime);
      gain.gain.setValueAtTime(0.035 * this._volume, ctx.currentTime);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this._ambienceOsc = osc;
      this._ambienceGain = gain;
    }

    stopAmbience() {
      if (this._ambienceOsc) {
        try {
          this._ambienceOsc.stop();
        } catch (_e) {}
        this._ambienceOsc = null;
        this._ambienceGain = null;
      }
    }

    playMachineryClank() {
      const ctx = this._ensureContext();
      if (!ctx || this._volume <= 0) {
        return;
      }
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2 * this._volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      gain.connect(ctx.destination);

      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.16);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    _ensureContext() {
      if (!this._ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          return null;
        }
        this._ctx = new AudioCtx();
      }
      if (this._ctx.state === "suspended") {
        this._ctx.resume().catch(() => {});
      }
      return this._ctx;
    }

    playTokenCollect() {
      const ctx = this._ensureContext();
      if (!ctx || this._volume <= 0) {
        return;
      }
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18 * this._volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      gain.connect(ctx.destination);

      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    playCheckpointActivate() {
      const ctx = this._ensureContext();
      if (!ctx || this._volume <= 0) {
        return;
      }
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22 * this._volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      gain.connect(ctx.destination);

      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(329.63, now + 0.1);
      osc.frequency.setValueAtTime(440, now + 0.2);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.35);
    }

    playDamage() {
      const ctx = this._ensureContext();
      if (!ctx || this._volume <= 0) {
        return;
      }
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24 * this._volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      gain.connect(ctx.destination);

      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.18);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.18);
    }
  }

  MC.SoundEngine = SoundEngine;
})(window);
