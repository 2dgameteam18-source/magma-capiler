/**
 * MAGMA CALIPER — Responsive Viewport & Canvas Scaling Module
 * Maintains a crisp DPR-scaled HTML5 Canvas fitting the container at 16:9 logical coordinates.
 * Depends on: Config, Utils
 * Exports: MagmaCaliper.Viewport
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});
  MC.Utils.assertDependencies(["Config", "Utils"], "Viewport");

  const { WORLD } = MC.Config;
  const { clamp } = MC.Utils;

  class Viewport {
    constructor(canvas, container, eventBus) {
      if (!(canvas instanceof HTMLCanvasElement)) {
        throw new TypeError("Viewport requires a valid HTMLCanvasElement.");
      }
      if (!(container instanceof HTMLElement)) {
        throw new TypeError("Viewport requires a valid container HTMLElement.");
      }

      this.canvas = canvas;
      this.container = container;
      this._events = eventBus || null;

      this.logicalWidth = WORLD.WIDTH;
      this.logicalHeight = WORLD.HEIGHT;
      this.displayWidth = WORLD.WIDTH;
      this.displayHeight = WORLD.HEIGHT;
      this.dpr = 1;
      this.scale = 1;

      this._resizeObserver = null;
      this._boundWindowResize = () => this.resize();
      this._isAttached = false;
    }

    attach() {
      if (this._isAttached) {
        return;
      }
      this._isAttached = true;

      window.addEventListener("resize", this._boundWindowResize, { passive: true });
      window.addEventListener("orientationchange", this._boundWindowResize, { passive: true });

      if (typeof ResizeObserver === "function") {
        this._resizeObserver = new ResizeObserver(() => this.resize());
        this._resizeObserver.observe(this.container);
      }

      this.resize();
    }

    detach() {
      if (!this._isAttached) {
        return;
      }
      this._isAttached = false;

      window.removeEventListener("resize", this._boundWindowResize);
      window.removeEventListener("orientationchange", this._boundWindowResize);

      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
        this._resizeObserver = null;
      }
    }

    resize() {
      const rect = this.container.getBoundingClientRect();
      const availWidth = Math.max(WORLD.MIN_DISPLAY_WIDTH, Math.floor(rect.width || window.innerWidth));
      const availHeight = Math.max(WORLD.MIN_DISPLAY_HEIGHT, Math.floor(rect.height || window.innerHeight));

      const targetAspect = this.logicalWidth / this.logicalHeight;
      const availAspect = availWidth / availHeight;

      let cssWidth;
      let cssHeight;

      if (availAspect > targetAspect) {
        cssHeight = availHeight;
        cssWidth = Math.floor(cssHeight * targetAspect);
      } else {
        cssWidth = availWidth;
        cssHeight = Math.floor(cssWidth / targetAspect);
      }

      const rawDpr = window.devicePixelRatio || 1;
      const dpr = clamp(rawDpr, 1, WORLD.MAX_DPR);

      const pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
      const pixelHeight = Math.max(1, Math.round(cssHeight * dpr));

      const changed =
        this.displayWidth !== cssWidth ||
        this.displayHeight !== cssHeight ||
        this.dpr !== dpr ||
        this.canvas.width !== pixelWidth ||
        this.canvas.height !== pixelHeight;

      this.displayWidth = cssWidth;
      this.displayHeight = cssHeight;
      this.dpr = dpr;
      this.scale = cssWidth / this.logicalWidth;

      if (changed) {
        this.canvas.style.width = cssWidth + "px";
        this.canvas.style.height = cssHeight + "px";
        this.canvas.width = pixelWidth;
        this.canvas.height = pixelHeight;

        if (this._events) {
          this._events.emit("viewport:resize", this.getMetrics());
        }
      }

      return this.getMetrics();
    }

    screenToWorld(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return { x: 0, y: 0 };
      }
      return {
        x: ((clientX - rect.left) / rect.width) * this.logicalWidth,
        y: ((clientY - rect.top) / rect.height) * this.logicalHeight
      };
    }

    getMetrics() {
      return {
        logicalWidth: this.logicalWidth,
        logicalHeight: this.logicalHeight,
        displayWidth: this.displayWidth,
        displayHeight: this.displayHeight,
        pixelWidth: this.canvas.width,
        pixelHeight: this.canvas.height,
        dpr: this.dpr,
        scale: this.scale
      };
    }
  }

  MC.Viewport = Viewport;
})(window);

