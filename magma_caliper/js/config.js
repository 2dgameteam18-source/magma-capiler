/**
 * MAGMA CALIPER — Central Configuration Module
 * Defines immutable engine, viewport, palette, and level metadata constants.
 * Exports: MagmaCaliper.Config
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});

  const Config = Object.freeze({
    TITLE: "MAGMA CALIPER",
    VERSION: "0.2.0",
    PHASE: 2,

    // Logical world coordinate space (16:9 widescreen)
    WORLD: Object.freeze({
      WIDTH: 1280,
      HEIGHT: 720,
      ASPECT_RATIO: 1280 / 720,
      MIN_DISPLAY_WIDTH: 320,
      MIN_DISPLAY_HEIGHT: 180,
      MAX_DPR: 2
    }),

    // Timing and simulation stability limits
    TIMING: Object.freeze({
      TARGET_FPS: 60,
      FIXED_STEP: 1 / 60,
      MAX_DELTA_TIME: 0.05,
      MAX_FIXED_STEPS: 5,
      FPS_SAMPLE_WINDOW: 0.5
    }),

    // Exactly two playable levels planned for the full game
    LEVELS: Object.freeze([
      Object.freeze({
        id: 1,
        code: "L-01",
        name: "THE BASALT FOUNDRY",
        theme: "foundry"
      }),
      Object.freeze({
        id: 2,
        code: "L-02",
        name: "THE INFERNAL CALIBRATION COMPLEX",
        theme: "calibration"
      })
    ]),

    // Shared volcanic industrial color palette
    PALETTE: Object.freeze({
      obsidian: "#0b0807",
      basaltDeep: "#140f0d",
      basaltMid: "#221815",
      basaltLight: "#342520",
      ironDark: "#1c1716",
      ironMid: "#2e2624",
      ironEdge: "#56433b",
      brassDark: "#6a4722",
      brassMid: "#a67032",
      brassBright: "#dfa855",
      magmaCore: "#fff0b3",
      magmaBright: "#ff9b2f",
      magmaMid: "#ff5a14",
      magmaDeep: "#9e2208",
      slagRed: "#d63616",
      soot: "rgba(10, 7, 6, 0.72)",
      textPrimary: "#f5ebe0",
      textSecondary: "#c4aa96",
      textMuted: "#8d7261",
      telemetryBg: "rgba(16, 11, 9, 0.84)",
      telemetryBorder: "rgba(223, 168, 85, 0.42)",
      statusOk: "#7de291",
      statusPaused: "#ffcb57",
      statusError: "#ff6659"
    }),

    AMBIENCE: Object.freeze({
      EMBER_COUNT: 56,
      GRID_SPACING: 64,
      CALIPER_RADIUS: 184
    })
  });

  MC.Config = Config;
})(window);

