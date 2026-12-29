/**
 * MAGMA CALIPER — Canvas-Based Vernier Caliper Interface (Phase 9)
 * Interactive precision vernier caliper with 0.05 mm increments, mouse drag,
 * arrow-key adjustment, measurement locking, and millimeter readout.
 * Depends on: Config, Utils
 * Exports: MagmaCaliper.VernierCaliperUI
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});
  MC.Utils.assertDependencies(["Config", "Utils"], "VernierCaliperUI");

  const { PALETTE, WORLD } = MC.Config;
  const { clamp } = MC.Utils;

  class VernierCaliperUI {
    constructor(viewport) {
      this.viewport = viewport;
      this.isOpen = false;
      this.station = null;
      this.measurementMm = 24.5;
      this.locked = false;
      this._dragging = false;

      // Layout constants in logical 1280x720 space
      this._scaleX0 = 320;
      this._scaleY = 340;
      this._pxPerMm = 6.2; // 100 mm = 620 px
      this._maxMm = 100;

      this._lockBtn = { x: 320, y: 495, w: 140, h: 38 };
      this._acceptBtn = { x: 480, y: 495, w: 150, h: 38 };
      this._rejectBtn = { x: 650, y: 495, w: 150, h: 38 };
      this._closeBtn = { x: 820, y: 495, w: 140, h: 38 };

      // Phase 10: Five measurable industrial components
      this.components = [
        { id: "PIN-01", name: "PIN", target: 24.5, tolerance: 0.15, actual: 24.55, result: null },
        { id: "GEAR-02", name: "GEAR", target: 42.0, tolerance: 0.2, actual: 42.45, result: null },
        { id: "BUSH-03", name: "BUSHING", target: 18.25, tolerance: 0.1, actual: 18.2, result: null },
        { id: "COLLAR-04", name: "COLLAR", target: 35.8, tolerance: 0.15, actual: 36.15, result: null },
        { id: "FLANGE-05", name: "FLANGE", target: 60.0, tolerance: 0.25, actual: 60.1, result: null }
      ];
      this.currentIndex = 0;
      this.inspectedCount = 0;
      this.correctCount = 0;
      this.mistakeCount = 0;
      this.lastFeedback = "";
    }

    open(station) {
      this.isOpen = true;
      this.station = station || null;
      this._dragging = false;
    }

    reset(advancedMode) {
      this.isOpen = false;
      this.station = null;
      this.advancedMode = Boolean(advancedMode);
      this.measurementMm = 24.5;
      this.locked = false;
      this._dragging = false;
      this.currentIndex = 0;
      this.inspectedCount = 0;
      this.correctCount = 0;
      this.mistakeCount = 0;
      this.lastFeedback = "";
      this.components = this.advancedMode
        ? [
            { id: "PIN-2A", name: "TURBINE PIN", target: 28.45, tolerance: 0.05, actual: 28.45, result: null },
            { id: "GEAR-2B", name: "CRUCIBLE GEAR", target: 52.3, tolerance: 0.05, actual: 52.4, result: null },
            { id: "BUSH-2C", name: "THERMAL BUSHING", target: 19.65, tolerance: 0.05, actual: 19.65, result: null },
            { id: "COLLAR-2D", name: "VALVE COLLAR", target: 41.15, tolerance: 0.05, actual: 41.25, result: null },
            { id: "FLANGE-2E", name: "CORE FLANGE", target: 68.8, tolerance: 0.05, actual: 68.8, result: null }
          ]
        : [
            { id: "PIN-01", name: "PIN", target: 24.5, tolerance: 0.15, actual: 24.55, result: null },
            { id: "GEAR-02", name: "GEAR", target: 42.0, tolerance: 0.2, actual: 42.45, result: null },
            { id: "BUSH-03", name: "BUSHING", target: 18.25, tolerance: 0.1, actual: 18.2, result: null },
            { id: "COLLAR-04", name: "COLLAR", target: 35.8, tolerance: 0.15, actual: 36.15, result: null },
            { id: "FLANGE-05", name: "FLANGE", target: 60.0, tolerance: 0.25, actual: 60.1, result: null }
          ];
    }

    close() {
      this.isOpen = false;
      this._dragging = false;
    }

    toggleLock() {
      this.locked = !this.locked;
    }

    adjust(deltaMm) {
      if (this.locked) {
        return;
      }
      const next = clamp(this.measurementMm + deltaMm, 0, this._maxMm);
      this.measurementMm = Math.round(next * 20) / 20; // 0.05 mm step
    }

    handleKeyDown(event) {
      if (!this.isOpen) {
        return false;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        this.adjust(-0.05);
        return true;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        this.adjust(0.05);
        return true;
      }
      if (event.key === "l" || event.key === "L") {
        event.preventDefault();
        this.toggleLock();
        return true;
      }
      if (event.key === "Escape" || event.key === "e" || event.key === "E") {
        event.preventDefault();
        this.close();
        return true;
      }
      return false;
    }

    handlePointerDown(clientX, clientY) {
      if (!this.isOpen) {
        return;
      }
      const pt = this.viewport.screenToWorld(clientX, clientY);
      if (this._hitRect(pt, this._lockBtn)) {
        this.toggleLock();
        return;
      }
      if (this._hitRect(pt, this._acceptBtn)) {
        this.sortCurrentComponent("accept");
        return;
      }
      if (this._hitRect(pt, this._rejectBtn)) {
        this.sortCurrentComponent("reject");
        return;
      }
      if (this._hitRect(pt, this._closeBtn)) {
        this.close();
        return;
      }
      if (!this.locked && pt.y >= 260 && pt.y <= 450) {
        this._dragging = true;
        this._setFromWorldX(pt.x);
      }
    }

    handlePointerMove(clientX, clientY) {
      if (!this.isOpen || !this._dragging || this.locked) {
        return;
      }
      const pt = this.viewport.screenToWorld(clientX, clientY);
      this._setFromWorldX(pt.x);
    }

    handlePointerUp() {
      this._dragging = false;
    }

    sortCurrentComponent(choice) {
      if (this.currentIndex >= this.components.length) {
        return;
      }
      const comp = this.components[this.currentIndex];
      if (this.advancedMode && (!this.locked || Math.abs(this.measurementMm - comp.actual) > 0.051)) {
        this.lastFeedback = "LOCK CALIPER ON PART (±0.05 mm) BEFORE SORTING";
        return;
      }
      const withinSpec = Math.abs(comp.actual - comp.target) <= comp.tolerance;
      const isCorrect =
        (choice === "accept" && withinSpec) || (choice === "reject" && !withinSpec);
      comp.result = isCorrect ? "CORRECT" : "MISCLASSIFIED";
      this.inspectedCount += 1;
      if (isCorrect) {
        this.correctCount += 1;
      } else {
        this.mistakeCount += 1;
      }
      this.lastFeedback =
        comp.name + ": " + comp.result + " (Actual " + comp.actual.toFixed(2) + " mm)";
      this.currentIndex += 1;
      this.locked = false;
    }

    _setFromWorldX(worldX) {
      const mm = clamp((worldX - this._scaleX0) / this._pxPerMm, 0, this._maxMm);
      this.measurementMm = Math.round(mm * 20) / 20;
    }

    _hitRect(pt, r) {
      return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
    }

    draw(ctx) {
      if (!this.isOpen) {
        return;
      }

      // Dim backdrop
      ctx.fillStyle = "rgba(8, 5, 4, 0.82)";
      ctx.fillRect(0, 0, WORLD.WIDTH, WORLD.HEIGHT);

      // Outer industrial frame
      ctx.fillStyle = "#1b1412";
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 2;
      ctx.fillRect(190, 120, 900, 440);
      ctx.strokeRect(190, 120, 900, 440);

      ctx.textAlign = "center";
      ctx.font = '700 18px "Consolas", monospace';
      ctx.fillStyle = PALETTE.brassBright;
      ctx.fillText(
        "VERNIER CALIPER CALIBRATION BENCH" + (this.station ? "  •  " + this.station.id : ""),
        WORLD.WIDTH * 0.5,
        155
      );

      // Main scale beam
      const beamX = this._scaleX0 - 20;
      const beamY = this._scaleY - 24;
      const beamW = this._maxMm * this._pxPerMm + 90;
      ctx.fillStyle = "#352b27";
      ctx.strokeStyle = "#7a6152";
      ctx.lineWidth = 1.5;
      ctx.fillRect(beamX, beamY, beamW, 44);
      ctx.strokeRect(beamX, beamY, beamW, 44);

      // Fixed jaw
      ctx.fillStyle = "#483a34";
      ctx.beginPath();
      ctx.moveTo(this._scaleX0 - 24, beamY);
      ctx.lineTo(this._scaleX0, beamY);
      ctx.lineTo(this._scaleX0, beamY + 115);
      ctx.lineTo(this._scaleX0 - 24, beamY + 95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Main scale millimeter ticks (0..100 mm)
      ctx.strokeStyle = PALETTE.textPrimary;
      ctx.fillStyle = PALETTE.textSecondary;
      ctx.font = '600 10px "Consolas", monospace';
      for (let mm = 0; mm <= this._maxMm; mm += 1) {
        const tx = this._scaleX0 + mm * this._pxPerMm;
        const isCm = mm % 10 === 0;
        const isHalf = mm % 5 === 0;
        const tickH = isCm ? 16 : isHalf ? 11 : 6;
        ctx.lineWidth = isCm ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(tx, beamY + 44);
        ctx.lineTo(tx, beamY + 44 - tickH);
        ctx.stroke();
        if (isCm) {
          ctx.fillText(String(mm), tx, beamY + 16);
        }
      }

      // Movable jaw + Vernier scale
      const jawX = this._scaleX0 + this.measurementMm * this._pxPerMm;
      ctx.fillStyle = this.locked ? "#3d2a1d" : "#554239";
      ctx.strokeStyle = this.locked ? PALETTE.magmaBright : PALETTE.brassBright;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(jawX, beamY + 44);
      ctx.lineTo(jawX + 24, beamY + 44);
      ctx.lineTo(jawX + 24, beamY + 95);
      ctx.lineTo(jawX, beamY + 115);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Vernier slider housing (20 divisions = 19 mm -> 0.05 mm least count)
      const vernierW = 19 * this._pxPerMm + 16;
      ctx.fillStyle = "#2b211d";
      ctx.fillRect(jawX - 4, beamY + 44, vernierW, 30);
      ctx.strokeRect(jawX - 4, beamY + 44, vernierW, 30);

      ctx.strokeStyle = PALETTE.magmaCore;
      ctx.lineWidth = 1;
      for (let v = 0; v <= 20; v += 1) {
        const vx = jawX + v * (19 / 20) * this._pxPerMm;
        const vh = v % 2 === 0 ? 12 : 7;
        ctx.beginPath();
        ctx.moveTo(vx, beamY + 44);
        ctx.lineTo(vx, beamY + 44 + vh);
        ctx.stroke();
      }

      // Accurate millimeter readout
      const mainMm = Math.floor(this.measurementMm + 1e-6);
      const vernierMm = Math.round((this.measurementMm - mainMm) * 100) / 100;
      ctx.font = '800 30px "Consolas", monospace';
      ctx.fillStyle = this.locked ? PALETTE.statusOk : PALETTE.magmaCore;
      ctx.fillText(this.measurementMm.toFixed(2) + " mm", WORLD.WIDTH * 0.5, 222);

      ctx.font = '600 13px "Consolas", monospace';
      ctx.fillStyle = PALETTE.textSecondary;
      ctx.fillText(
        "MAIN: " + mainMm.toFixed(0) + " mm  +  VERNIER: " + vernierMm.toFixed(2) + " mm" + (this.locked ? "  [LOCKED]" : ""),
        WORLD.WIDTH * 0.5,
        252
      );

      // Component under inspection + Progress & Accuracy
      const comp =
        this.currentIndex < this.components.length
          ? this.components[this.currentIndex]
          : null;
      const accuracy =
        this.inspectedCount > 0
          ? Math.round((this.correctCount / this.inspectedCount) * 100)
          : 100;

      ctx.textAlign = "center";
      ctx.font = '700 13px "Consolas", monospace';
      ctx.fillStyle = PALETTE.textSecondary;
      ctx.fillText(
        "INSPECTED: " + this.inspectedCount + " / " + this.components.length + "   •   MISTAKES: " + this.mistakeCount + "   •   ACCURACY: " + accuracy + "%",
        WORLD.WIDTH * 0.5,
        182
      );

      if (comp) {
        const minLim = (comp.target - comp.tolerance).toFixed(2);
        const maxLim = (comp.target + comp.tolerance).toFixed(2);
        ctx.fillStyle = PALETTE.magmaCore;
        ctx.fillText(
          "PART: " + comp.name + " (" + comp.id + ")   |   TARGET: " + comp.target.toFixed(2) + " ± " + comp.tolerance.toFixed(2) + " mm  [" + minLim + "–" + maxLim + "]",
          WORLD.WIDTH * 0.5,
          202
        );
        // Draw component between jaws at its actual millimeter width
        const partW = comp.actual * this._pxPerMm;
        ctx.fillStyle = "rgba(223, 168, 85, 0.28)";
        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 1.5;
        ctx.fillRect(this._scaleX0, beamY + 56, partW, 28);
        ctx.strokeRect(this._scaleX0, beamY + 56, partW, 28);
      } else {
        ctx.fillStyle = PALETTE.statusOk;
        ctx.fillText("ALL 5 COMPONENTS INSPECTED!", WORLD.WIDTH * 0.5, 202);
      }

      if (this.lastFeedback) {
        ctx.font = '600 12px "Consolas", monospace';
        ctx.fillStyle = PALETTE.brassBright;
        ctx.fillText(this.lastFeedback, WORLD.WIDTH * 0.5, 446);
      }

      // Lock, Accept, Reject & Close buttons
      this._drawBtn(ctx, this._lockBtn, this.locked ? "UNLOCK [L]" : "LOCK [L]", this.locked);
      this._drawBtn(ctx, this._acceptBtn, "ACCEPT BIN", false);
      this._drawBtn(ctx, this._rejectBtn, "REJECT BIN", false);
      this._drawBtn(ctx, this._closeBtn, "CLOSE [ESC]", false);

      ctx.font = '600 12px "Consolas", monospace';
      ctx.fillStyle = PALETTE.textMuted;
      ctx.fillText("DRAG JAW OR USE [LEFT / RIGHT] ARROWS (0.05 mm)", WORLD.WIDTH * 0.5, 472);
    }

    _drawBtn(ctx, r, label, active) {
      ctx.fillStyle = active ? "#481e0f" : "#2b211d";
      ctx.strokeStyle = active ? PALETTE.magmaBright : PALETTE.brassBright;
      ctx.lineWidth = 1.5;
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeRect(r.x, r.y, r.w, r.h);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '700 13px "Consolas", monospace';
      ctx.fillStyle = PALETTE.textPrimary;
      ctx.fillText(label, r.x + r.w * 0.5, r.y + r.h * 0.5);
    }
  }

  MC.VernierCaliperUI = VernierCaliperUI;
})(window);
