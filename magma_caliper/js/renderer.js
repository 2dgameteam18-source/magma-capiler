/**
 * MAGMA CALIPER — Layered 2D Canvas Rendering System
 * Manages context acquisition, logical-to-physical DPR scaling, ordered render layers,
 * and reusable volcanic industrial drawing helpers.
 * Depends on: Config, Utils
 * Exports: MagmaCaliper.Renderer
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});
  MC.Utils.assertDependencies(["Config", "Utils"], "Renderer");

  const { PALETTE } = MC.Config;

  class Renderer {
    constructor(canvas, viewport) {
      if (!(canvas instanceof HTMLCanvasElement)) {
        throw new TypeError("Renderer requires a valid HTMLCanvasElement.");
      }
      if (!viewport) {
        throw new TypeError("Renderer requires a valid Viewport instance.");
      }

      const context = canvas.getContext("2d", { alpha: false });
      if (!context) {
        throw new Error("HTML5 Canvas 2D rendering context is unavailable.");
      }

      this.canvas = canvas;
      this.ctx = context;
      this.viewport = viewport;
      this._layers = [];
      this.camera = { x: 0, y: 0, zoom: 1 };
    }

    registerLayer(name, order, drawFn) {
      if (typeof name !== "string" || name.length === 0) {
        throw new TypeError("Layer name must be a non-empty string.");
      }
      if (typeof drawFn !== "function") {
        throw new TypeError("Layer '" + name + "' requires a draw function.");
      }

      const existingIndex = this._layers.findIndex((layer) => layer.name === name);
      const entry = {
        name,
        order: Number.isFinite(order) ? order : 0,
        visible: true,
        draw: drawFn
      };

      if (existingIndex >= 0) {
        this._layers[existingIndex] = entry;
      } else {
        this._layers.push(entry);
      }

      this._layers.sort((a, b) => a.order - b.order);
    }

    setLayerVisibility(name, visible) {
      const layer = this._layers.find((item) => item.name === name);
      if (layer) {
        layer.visible = Boolean(visible);
      }
    }

    clearLayers() {
      this._layers = [];
    }

    setCamera(x, y, zoom) {
      if (Number.isFinite(x)) {
        this.camera.x = x;
      }
      if (Number.isFinite(y)) {
        this.camera.y = y;
      }
      if (Number.isFinite(zoom) && zoom > 0.1) {
        this.camera.zoom = zoom;
      }
    }

    renderFrame(frameContext) {
      const ctx = this.ctx;
      const metrics = this.viewport.getMetrics();
      const scaleX = metrics.pixelWidth / metrics.logicalWidth;
      const scaleY = metrics.pixelHeight / metrics.logicalHeight;

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = PALETTE.basaltDeep;
      ctx.fillRect(0, 0, metrics.pixelWidth, metrics.pixelHeight);

      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      ctx.imageSmoothingEnabled = true;

      for (let i = 0; i < this._layers.length; i += 1) {
        const layer = this._layers[i];
        if (!layer.visible) {
          continue;
        }
        ctx.save();
        layer.draw(ctx, frameContext, metrics);
        ctx.restore();
      }

      ctx.restore();
    }

    drawRivetedBeam(ctx, x, y, width, height, options) {
      const opts = options || {};
      const fillTop = opts.fillTop || PALETTE.ironMid;
      const fillBottom = opts.fillBottom || PALETTE.ironDark;
      const edge = opts.edge || PALETTE.ironEdge;
      const rivetColor = opts.rivetColor || PALETTE.brassDark;

      const grad = ctx.createLinearGradient(x, y, x, y + height);
      grad.addColorStop(0, fillTop);
      grad.addColorStop(1, fillBottom);

      ctx.fillStyle = grad;
      ctx.fillRect(x, y, width, height);

      ctx.strokeStyle = edge;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.75, y + 0.75, width - 1.5, height - 1.5);

      const horizontal = width >= height;
      const spacing = opts.rivetSpacing || 44;
      ctx.fillStyle = rivetColor;

      if (horizontal && width > 24 && height > 12) {
        for (let rx = x + 16; rx < x + width - 10; rx += spacing) {
          ctx.beginPath();
          ctx.arc(rx, y + height * 0.5, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (!horizontal && height > 24 && width > 12) {
        for (let ry = y + 16; ry < y + height - 10; ry += spacing) {
          ctx.beginPath();
          ctx.arc(x + width * 0.5, ry, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    drawPanel(ctx, x, y, width, height, radius, fill, stroke) {
      const r = Math.min(radius || 0, width * 0.5, height * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + width - r, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + r);
      ctx.lineTo(x + width, y + height - r);
      ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
      ctx.lineTo(x + r, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();

      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    drawVignette(ctx, width, height, strength) {
      const alpha = Number.isFinite(strength) ? strength : 0.62;
      const radial = ctx.createRadialGradient(
        width * 0.5,
        height * 0.46,
        Math.min(width, height) * 0.28,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72
      );
      radial.addColorStop(0, "rgba(0, 0, 0, 0)");
      radial.addColorStop(1, "rgba(7, 4, 3, " + alpha + ")");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);
    }
  }

  MC.Renderer = Renderer;
})(window);

