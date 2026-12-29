/**
 * MAGMA CALIPER — Core Game Loop & Delta-Time Engine
 * Provides requestAnimationFrame scheduling, clamped delta time, fixed-timestep
 * accumulator, FPS/frame-time telemetry, visibility pause handling, and error guards.
 * Depends on: Config, Utils
 * Exports: MagmaCaliper.Engine
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});
  MC.Utils.assertDependencies(["Config", "Utils"], "Engine");

  const { TIMING } = MC.Config;
  const { clamp } = MC.Utils;

  class Engine {
    constructor(options) {
      const opts = options || {};
      if (typeof opts.onFixedUpdate !== "function") {
        throw new TypeError("Engine requires an onFixedUpdate callback.");
      }
      if (typeof opts.onUpdate !== "function") {
        throw new TypeError("Engine requires an onUpdate callback.");
      }
      if (typeof opts.onRender !== "function") {
        throw new TypeError("Engine requires an onRender callback.");
      }

      this._onFixedUpdate = opts.onFixedUpdate;
      this._onUpdate = opts.onUpdate;
      this._onRender = opts.onRender;
      this._onError = typeof opts.onError === "function" ? opts.onError : null;
      this._onVisibilityPause =
        typeof opts.onVisibilityPause === "function" ? opts.onVisibilityPause : null;
      this._isSimulationPaused =
        typeof opts.isSimulationPaused === "function"
          ? opts.isSimulationPaused
          : () => false;

      this._rafId = null;
      this._running = false;
      this._lastTimestamp = 0;
      this._accumulator = 0;

      this.elapsedTime = 0;
      this.rawDeltaTime = 0;
      this.deltaTime = 0;
      this.fixedDeltaTime = TIMING.FIXED_STEP;
      this.frameCount = 0;
      this.fixedStepCount = 0;
      this.fps = 0;
      this._fpsFrames = 0;
      this._fpsTimer = 0;
      this.lastFixedStepsThisFrame = 0;

      this._boundTick = (timestamp) => this._tick(timestamp);
      this._boundVisibilityChange = () => this._handleVisibilityChange();
    }

    get isRunning() {
      return this._running;
    }

    start() {
      if (this._running) {
        return;
      }
      this._running = true;
      this._lastTimestamp = 0;
      this._accumulator = 0;

      document.addEventListener("visibilitychange", this._boundVisibilityChange);
      this._rafId = window.requestAnimationFrame(this._boundTick);
    }

    stop() {
      this._running = false;
      if (this._rafId !== null) {
        window.cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
      document.removeEventListener("visibilitychange", this._boundVisibilityChange);
    }

    resetClock() {
      this.elapsedTime = 0;
      this.rawDeltaTime = 0;
      this.deltaTime = 0;
      this._accumulator = 0;
      this.frameCount = 0;
      this.fixedStepCount = 0;
      this._fpsFrames = 0;
      this._fpsTimer = 0;
      this._lastTimestamp = 0;
    }

    getTelemetry() {
      return {
        fps: this.fps,
        deltaTime: this.deltaTime,
        rawDeltaTime: this.rawDeltaTime,
        fixedStep: this.fixedDeltaTime,
        elapsedTime: this.elapsedTime,
        frameCount: this.frameCount,
        fixedStepCount: this.fixedStepCount,
        fixedStepsLastFrame: this.lastFixedStepsThisFrame
      };
    }

    _handleVisibilityChange() {
      if (document.hidden) {
        this._lastTimestamp = 0;
        this._accumulator = 0;
        if (this._onVisibilityPause) {
          this._onVisibilityPause();
        }
      } else {
        this._lastTimestamp = 0;
      }
    }

    _tick(timestamp) {
      if (!this._running) {
        return;
      }

      try {
        if (this._lastTimestamp === 0) {
          this._lastTimestamp = timestamp;
        }

        const rawDt = Math.max(0, (timestamp - this._lastTimestamp) / 1000);
        this._lastTimestamp = timestamp;

        const dt = clamp(rawDt, 0, TIMING.MAX_DELTA_TIME);
        this.rawDeltaTime = rawDt;
        this.deltaTime = dt;
        this.frameCount += 1;

        this._fpsFrames += 1;
        this._fpsTimer += rawDt > 0 ? Math.min(rawDt, 1) : 0;
        if (this._fpsTimer >= TIMING.FPS_SAMPLE_WINDOW) {
          this.fps = this._fpsFrames / this._fpsTimer;
          this._fpsFrames = 0;
          this._fpsTimer = 0;
        } else if (this.fps === 0 && this._fpsTimer > 0) {
          this.fps = this._fpsFrames / this._fpsTimer;
        }

        const paused = Boolean(this._isSimulationPaused());
        let steps = 0;

        if (!paused) {
          this.elapsedTime += dt;
          this._accumulator += dt;

          while (
            this._accumulator >= this.fixedDeltaTime &&
            steps < TIMING.MAX_FIXED_STEPS
          ) {
            this._onFixedUpdate(this.fixedDeltaTime, this.elapsedTime);
            this._accumulator -= this.fixedDeltaTime;
            this.fixedStepCount += 1;
            steps += 1;
          }

          if (steps === TIMING.MAX_FIXED_STEPS && this._accumulator >= this.fixedDeltaTime) {
            this._accumulator = 0;
          }

          this._onUpdate(dt, this.elapsedTime);
        }

        this.lastFixedStepsThisFrame = steps;
        const alpha = paused ? 0 : clamp(this._accumulator / this.fixedDeltaTime, 0, 1);

        this._onRender({
          dt,
          rawDt,
          alpha,
          elapsedTime: this.elapsedTime,
          paused,
          telemetry: this.getTelemetry()
        });

        this._rafId = window.requestAnimationFrame(this._boundTick);
      } catch (err) {
        this.stop();
        if (this._onError) {
          this._onError(err);
        } else {
          console.error("[MAGMA CALIPER] Unhandled engine loop error:", err);
        }
      }
    }
  }

  MC.Engine = Engine;
})(window);

