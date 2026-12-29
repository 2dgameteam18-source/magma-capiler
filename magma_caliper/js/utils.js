/**
 * MAGMA CALIPER — Utility Module
 * Pure math, validation, formatting, and deterministic RNG helpers.
 * Exports: MagmaCaliper.Utils
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});

  function isFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
  }

  function clamp(value, min, max) {
    if (!isFiniteNumber(value)) {
      return min;
    }
    if (value < min) {
      return min;
    }
    if (value > max) {
      return max;
    }
    return value;
  }

  function lerp(start, end, t) {
    return start + (end - start) * t;
  }

  function inverseLerp(start, end, value) {
    if (end === start) {
      return 0;
    }
    return clamp((value - start) / (end - start), 0, 1);
  }

  function remap(value, inMin, inMax, outMin, outMax) {
    return lerp(outMin, outMax, inverseLerp(inMin, inMax, value));
  }

  function formatMs(seconds) {
    if (!isFiniteNumber(seconds)) {
      return "0.0 ms";
    }
    return (seconds * 1000).toFixed(1) + " ms";
  }

  function formatNumber(value, decimals) {
    const places = isFiniteNumber(decimals) ? Math.max(0, Math.floor(decimals)) : 0;
    if (!isFiniteNumber(value)) {
      return (0).toFixed(places);
    }
    return value.toFixed(places);
  }

  function createSeededRng(seed) {
    let state = (seed >>> 0) || 1;
    return function nextRandom() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function assertDependencies(requiredNames, requester) {
    const missing = [];
    for (let i = 0; i < requiredNames.length; i += 1) {
      const name = requiredNames[i];
      if (!MC[name]) {
        missing.push(name);
      }
    }
    if (missing.length > 0) {
      throw new Error(
        requester + " missing required modules: " + missing.join(", ")
      );
    }
  }

  MC.Utils = Object.freeze({
    isFiniteNumber,
    clamp,
    lerp,
    inverseLerp,
    remap,
    formatMs,
    formatNumber,
    createSeededRng,
    assertDependencies
  });
})(window);

