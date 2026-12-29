/**
 * MAGMA CALIPER — Level 1: THE BASALT FOUNDRY (Phase 4)
 * Procedural 3200px scrolling volcanic industrial level with 3 parallax layers,
 * basalt caves, glowing lava, metal platforms, furnaces, pipes, abandoned machinery,
 * and interactive calibration stations.
 * Depends on: Config, Utils
 * Exports: MagmaCaliper.Level1
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});
  MC.Utils.assertDependencies(["Config", "Utils"], "Level1");

  const { PALETTE, WORLD } = MC.Config;

  class Level1 {
    constructor() {
      this.id = 1;
      this.name = "THE BASALT FOUNDRY";
      this.width = 3200;
      this.height = WORLD.HEIGHT;
      this.hazardY = WORLD.HEIGHT - 46;
      this.spawn = { x: 100, y: WORLD.HEIGHT - 120 - 58 };

      this.platforms = [
        { x: 0, y: WORLD.HEIGHT - 120, width: 420, height: 28, type: "static" },
        {
          x: 490, y: WORLD.HEIGHT - 190, width: 210, height: 24, type: "moving",
          baseX: 490, baseY: WORLD.HEIGHT - 190, moveAxis: "x", range: 70, speed: 1.5, phase: 0, dx: 0, dy: 0
        },
        { x: 800, y: WORLD.HEIGHT - 250, width: 280, height: 24, type: "static" },
        {
          x: 1160, y: WORLD.HEIGHT - 180, width: 170, height: 22, type: "temporary",
          duration: 1.15, respawnDelay: 2.4, triggered: false, timer: 0, collapsed: false, respawnTimer: 0
        },
        {
          x: 1380, y: WORLD.HEIGHT - 210, width: 170, height: 22, type: "temporary",
          duration: 1.15, respawnDelay: 2.4, triggered: false, timer: 0, collapsed: false, respawnTimer: 0
        },
        {
          x: 1620, y: WORLD.HEIGHT - 240, width: 210, height: 24, type: "moving",
          baseX: 1620, baseY: WORLD.HEIGHT - 240, moveAxis: "y", range: 48, speed: 1.8, phase: 1.2, dx: 0, dy: 0
        },
        { x: 1920, y: WORLD.HEIGHT - 295, width: 240, height: 24, type: "static" },
        {
          x: 2240, y: WORLD.HEIGHT - 210, width: 220, height: 24, type: "moving",
          baseX: 2240, baseY: WORLD.HEIGHT - 210, moveAxis: "x", range: 90, speed: 1.6, phase: 0.6, dx: 0, dy: 0
        },
        { x: 2640, y: WORLD.HEIGHT - 140, width: 560, height: 28, type: "static" }
      ];

      this.furnaces = [
        { x: 220, y: WORLD.HEIGHT - 260, width: 96, height: 140 },
        { x: 1260, y: WORLD.HEIGHT - 310, width: 108, height: 140 },
        { x: 2780, y: WORLD.HEIGHT - 280, width: 110, height: 140 }
      ];

      this.pipes = [
        { x: 140, y: 0, width: 26, height: 290 },
        { x: 610, y: 0, width: 22, height: 220 },
        { x: 1010, y: 0, width: 28, height: 250 },
        { x: 1710, y: 0, width: 24, height: 230 },
        { x: 2390, y: 0, width: 28, height: 270 },
        { x: 2960, y: 0, width: 26, height: 240 }
      ];

      this.machinery = [
        { x: 540, y: WORLD.HEIGHT - 246, type: "gear", radius: 28 },
        { x: 1410, y: WORLD.HEIGHT - 232, type: "piston", height: 62 },
        { x: 2010, y: WORLD.HEIGHT - 355, type: "gear", radius: 32 },
        { x: 2480, y: WORLD.HEIGHT - 262, type: "piston", height: 62 }
      ];

      this.calibrationStations = [
        { id: "CS-01", x: 910, y: WORLD.HEIGHT - 250 - 54, width: 42, height: 54, calibrated: false },
        { id: "CS-02", x: 1990, y: WORLD.HEIGHT - 295 - 54, width: 42, height: 54, calibrated: false },
        { id: "CS-03", x: 2980, y: WORLD.HEIGHT - 140 - 54, width: 42, height: 54, calibrated: false }
      ];
    }

    resetPlatforms() {
      for (let i = 0; i < this.platforms.length; i += 1) {
        const p = this.platforms[i];
        if (p.type === "moving") {
          p.x = p.baseX;
          p.y = p.baseY;
          p.dx = 0;
          p.dy = 0;
        } else if (p.type === "temporary") {
          p.triggered = false;
          p.timer = 0;
          p.collapsed = false;
          p.respawnTimer = 0;
        }
      }
    }

    updateFixed(dt, elapsedTime) {
      for (let i = 0; i < this.platforms.length; i += 1) {
        const p = this.platforms[i];
        if (p.type === "moving") {
          const prevX = p.x;
          const prevY = p.y;
          const offset = Math.sin(elapsedTime * p.speed + p.phase) * p.range;
          p.x = p.moveAxis === "x" ? p.baseX + offset : p.baseX;
          p.y = p.moveAxis === "y" ? p.baseY + offset : p.baseY;
          p.dx = p.x - prevX;
          p.dy = p.y - prevY;
        } else if (p.type === "temporary") {
          if (p.collapsed) {
            p.respawnTimer += dt;
            if (p.respawnTimer >= p.respawnDelay) {
              p.collapsed = false;
              p.triggered = false;
              p.timer = 0;
              p.respawnTimer = 0;
            }
          } else if (p.triggered) {
            p.timer += dt;
            if (p.timer >= p.duration) {
              p.collapsed = true;
              p.respawnTimer = 0;
            }
          }
        }
      }
    }

    tryCalibrateNear(player) {
      const px = player.x + player.width * 0.5;
      const py = player.y + player.height * 0.5;
      for (let i = 0; i < this.calibrationStations.length; i += 1) {
        const st = this.calibrationStations[i];
        const sx = st.x + st.width * 0.5;
        const sy = st.y + st.height * 0.5;
        if (Math.hypot(px - sx, py - sy) <= 78 && !st.calibrated) {
          st.calibrated = true;
          return st;
        }
      }
      return null;
    }

    drawParallax(ctx, cameraX, elapsedTime) {
      const w = WORLD.WIDTH;
      const h = WORLD.HEIGHT;

      // Layer 1 (0.18x): Distant basalt cavern ridges
      const off1 = -(cameraX * 0.18) % 640;
      ctx.fillStyle = "#17100e";
      for (let x = off1 - 640; x < w + 640; x += 320) {
        ctx.beginPath();
        ctx.moveTo(x, h);
        ctx.lineTo(x + 70, 260);
        ctx.lineTo(x + 170, 195);
        ctx.lineTo(x + 270, 285);
        ctx.lineTo(x + 320, h);
        ctx.closePath();
        ctx.fill();
      }

      // Layer 2 (0.38x): Mid-ground industrial foundry silhouettes & overhead conduits
      const off2 = -(cameraX * 0.38) % 480;
      ctx.fillStyle = "#1d1412";
      for (let x = off2 - 480; x < w + 480; x += 240) {
        ctx.fillRect(x + 36, 90, 28, h - 90);
        ctx.fillRect(x + 140, 140, 44, h - 140);
        ctx.fillRect(x, 122, 240, 16);
      }

      // Layer 3 (0.62x): Near-ground cavern stalactites & warm furnace glow
      const off3 = -(cameraX * 0.62) % 420;
      ctx.fillStyle = "#120c0a";
      for (let x = off3 - 420; x < w + 420; x += 140) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 32, 86 + Math.sin(x * 0.03) * 18);
        ctx.lineTo(x + 76, 0);
        ctx.closePath();
        ctx.fill();
      }

      // Subtle atmospheric heat shimmer
      const pulse = 0.08 + Math.sin(elapsedTime * 1.5) * 0.02;
      ctx.fillStyle = "rgba(255, 106, 26, " + pulse.toFixed(3) + ")";
      ctx.fillRect(0, h - 220, w, 220);
    }

    drawWorld(ctx, cameraX, elapsedTime, renderer, player) {
      ctx.save();
      ctx.translate(-cameraX, 0);

      // Pipes
      for (let i = 0; i < this.pipes.length; i += 1) {
        const p = this.pipes[i];
        ctx.fillStyle = "#29201c";
        ctx.fillRect(p.x, p.y, p.width, p.height);
        ctx.fillStyle = "rgba(255, 112, 34, 0.22)";
        ctx.fillRect(p.x + p.width * 0.35, p.y, p.width * 0.3, p.height);
        ctx.fillStyle = PALETTE.brassDark;
        ctx.fillRect(p.x - 4, p.height - 28, p.width + 8, 12);
      }

      // Blast Furnaces
      for (let i = 0; i < this.furnaces.length; i += 1) {
        const f = this.furnaces[i];
        renderer.drawRivetedBeam(ctx, f.x, f.y, f.width, f.height, {
          fillTop: "#2c221f",
          fillBottom: "#17110f",
          edge: "#594339",
          rivetSpacing: 36
        });
        const glow = 0.65 + Math.sin(elapsedTime * 4 + i) * 0.25;
        ctx.fillStyle = "rgba(255, 110, 24, " + glow.toFixed(2) + ")";
        ctx.fillRect(f.x + 22, f.y + 42, f.width - 44, 52);
        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 2;
        ctx.strokeRect(f.x + 22, f.y + 42, f.width - 44, 52);
      }

      // Abandoned Machinery
      for (let i = 0; i < this.machinery.length; i += 1) {
        const m = this.machinery[i];
        if (m.type === "gear") {
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.rotate(elapsedTime * 0.25 * (i % 2 === 0 ? 1 : -1));
          ctx.strokeStyle = "#5b4437";
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.fillStyle = "#2b211e";
          ctx.fillRect(m.x, m.y, 26, m.height);
          ctx.fillStyle = PALETTE.brassDark;
          ctx.fillRect(m.x - 4, m.y + 12, 34, 10);
        }
      }

      // Calibration Stations
      const px = player ? player.x + player.width * 0.5 : -9999;
      const py = player ? player.y + player.height * 0.5 : -9999;
      for (let i = 0; i < this.calibrationStations.length; i += 1) {
        const st = this.calibrationStations[i];
        ctx.fillStyle = "#2a201c";
        ctx.strokeStyle = st.calibrated ? PALETTE.statusOk : PALETTE.brassBright;
        ctx.lineWidth = 1.6;
        ctx.fillRect(st.x, st.y, st.width, st.height);
        ctx.strokeRect(st.x, st.y, st.width, st.height);

        ctx.fillStyle = st.calibrated ? PALETTE.statusOk : PALETTE.magmaBright;
        ctx.beginPath();
        ctx.arc(st.x + st.width * 0.5, st.y + 16, 6, 0, Math.PI * 2);
        ctx.fill();

        const dist = Math.hypot(px - (st.x + st.width * 0.5), py - (st.y + st.height * 0.5));
        if (dist <= 78 && !st.calibrated) {
          ctx.textAlign = "center";
          ctx.font = '700 11px "Consolas", monospace';
          ctx.fillStyle = PALETTE.magmaCore;
          ctx.fillText("[E] CALIBRATE", st.x + st.width * 0.5, st.y - 12);
        }
      }

      // Walkable Metal Platforms (static, moving, temporary)
      for (let i = 0; i < this.platforms.length; i += 1) {
        const plat = this.platforms[i];
        if (plat.type === "temporary" && plat.collapsed) {
          ctx.save();
          ctx.strokeStyle = "rgba(255, 106, 26, 0.24)";
          ctx.setLineDash([6, 6]);
          ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);
          ctx.restore();
          continue;
        }

        const shakeX =
          plat.type === "temporary" && plat.triggered
            ? Math.sin(elapsedTime * 55) * 2.5
            : 0;
        const edgeColor =
          plat.type === "temporary"
            ? plat.triggered
              ? PALETTE.magmaBright
              : "#8c4a27"
            : plat.type === "moving"
              ? PALETTE.brassBright
              : PALETTE.ironEdge;

        renderer.drawRivetedBeam(ctx, plat.x + shakeX, plat.y, plat.width, plat.height, {
          rivetSpacing: 46,
          edge: edgeColor
        });
      }

      ctx.restore();
    }

    drawMagma(ctx, cameraX, elapsedTime) {
      const w = WORLD.WIDTH;
      const h = WORLD.HEIGHT;
      const baseY = this.hazardY;

      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 32) {
        const wx = x + cameraX;
        const wave =
          Math.sin(wx * 0.015 + elapsedTime * 2.1) * 4 +
          Math.cos(wx * 0.032 - elapsedTime * 1.4) * 2.2;
        ctx.lineTo(x, baseY + wave);
      }
      ctx.lineTo(w, h);
      ctx.closePath();

      const lavaGrad = ctx.createLinearGradient(0, baseY - 6, 0, h);
      lavaGrad.addColorStop(0, PALETTE.magmaCore);
      lavaGrad.addColorStop(0.24, PALETTE.magmaBright);
      lavaGrad.addColorStop(0.62, PALETTE.magmaMid);
      lavaGrad.addColorStop(1, PALETTE.magmaDeep);
      ctx.fillStyle = lavaGrad;
      ctx.fill();
    }
  }

  MC.Level1 = Level1;
})(window);
