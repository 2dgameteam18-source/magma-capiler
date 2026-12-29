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

      // Phase 6 Hazards (with fair warnings)
      this.steamVents = [
        { x: 310, y: WORLD.HEIGHT - 120, width: 32, jetHeight: 115, cycle: 3.4, timer: 0.4 },
        { x: 2710, y: WORLD.HEIGHT - 140, width: 32, jetHeight: 120, cycle: 3.6, timer: 1.8 }
      ];

      this.fallingRocks = [
        { x: 860, startY: 50, y: 50, radius: 16, cycle: 4.0, timer: 0.5, vy: 0, state: "idle" },
        { x: 2050, startY: 50, y: 50, radius: 16, cycle: 4.2, timer: 2.1, vy: 0, state: "idle" }
      ];

      this.rotatingMachinery = [
        { x: 1020, y: WORLD.HEIGHT - 270, radius: 24, angle: 0, speed: 2.6 },
        { x: 2860, y: WORLD.HEIGHT - 170, radius: 26, angle: 0, speed: -2.8 }
      ];

      this.crushingPresses = [
        { x: 1940, baseY: WORLD.HEIGHT - 440, y: WORLD.HEIGHT - 440, width: 52, height: 64, travel: 82, cycle: 3.8, timer: 0 }
      ];

      this.heatedSurfaces = [
        { x: 150, y: WORLD.HEIGHT - 124, width: 76, height: 8 },
        { x: 2790, y: WORLD.HEIGHT - 144, width: 84, height: 8 }
      ];

      // Phase 7: Glowing Energy Tokens
      this.tokens = [
        { x: 260, y: WORLD.HEIGHT - 165, collected: false },
        { x: 590, y: WORLD.HEIGHT - 235, collected: false },
        { x: 870, y: WORLD.HEIGHT - 295, collected: false },
        { x: 1240, y: WORLD.HEIGHT - 225, collected: false },
        { x: 1460, y: WORLD.HEIGHT - 255, collected: false },
        { x: 1720, y: WORLD.HEIGHT - 285, collected: false },
        { x: 2340, y: WORLD.HEIGHT - 255, collected: false },
        { x: 2880, y: WORLD.HEIGHT - 185, collected: false }
      ];

      // Phase 8: Interactive Switches, Levers, Pressure Valves, Generators & Doors
      this.interactables = [
        { id: "LV-01", kind: "lever", x: 350, y: WORLD.HEIGHT - 120 - 38, width: 28, height: 38, active: false, label: "ACTIVATE LIFT" },
        { id: "PV-01", kind: "valve", x: 1020, y: WORLD.HEIGHT - 250 - 36, width: 32, height: 36, active: false, label: "VENT STEAM" },
        { id: "GEN-01", kind: "generator", x: 2100, y: WORLD.HEIGHT - 295 - 52, width: 46, height: 52, active: false, label: "POWER DOOR" },
        { id: "SW-01", kind: "switch", x: 2560, y: WORLD.HEIGHT - 140 - 38, width: 26, height: 38, active: false, label: "OPEN DOOR" }
      ];

      this.doors = [
        { id: "DOOR-01", x: 2650, y: WORLD.HEIGHT - 140 - 110, width: 24, height: 110, open: false, openProgress: 0 }
      ];

      // Phase 11: Locked Exit Portal
      this.exitPortal = {
        x: 3090,
        y: WORLD.HEIGHT - 140 - 84,
        width: 52,
        height: 84,
        unlocked: false
      };
    }

    resetPlatforms() {
      for (let i = 0; i < this.tokens.length; i += 1) {
        this.tokens[i].collected = false;
      }
      if (this.interactables) {
        for (let i = 0; i < this.interactables.length; i += 1) {
          this.interactables[i].active = false;
        }
      }
      if (this.doors) {
        for (let i = 0; i < this.doors.length; i += 1) {
          this.doors[i].open = false;
          this.doors[i].openProgress = 0;
        }
      }
      for (let i = 0; i < this.calibrationStations.length; i += 1) {
        this.calibrationStations[i].calibrated = false;
      }
      this.exitPortal.unlocked = false;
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
      if (this.doors) {
        for (let i = 0; i < this.doors.length; i += 1) {
          const d = this.doors[i];
          if (d.open && d.openProgress < 1) {
            d.openProgress = Math.min(1, d.openProgress + dt * 1.8);
          } else if (!d.open && d.openProgress > 0) {
            d.openProgress = Math.max(0, d.openProgress - dt * 1.8);
          }
        }
      }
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

    getTokenStats() {
      let collected = 0;
      for (let i = 0; i < this.tokens.length; i += 1) {
        if (this.tokens[i].collected) {
          collected += 1;
        }
      }
      return { collected, total: this.tokens.length };
    }

    collectTokensNear(player, particles, audio) {
      const pcx = player.x + player.width * 0.5;
      const pcy = player.y + player.height * 0.5;
      for (let i = 0; i < this.tokens.length; i += 1) {
        const tok = this.tokens[i];
        if (tok.collected) {
          continue;
        }
        if (Math.hypot(pcx - tok.x, pcy - tok.y) <= 34) {
          tok.collected = true;
          if (audio) {
            audio.playTokenCollect();
          }
          if (particles) {
            for (let p = 0; p < 14; p += 1) {
              const ang = (p / 14) * Math.PI * 2;
              const spd = 60 + Math.random() * 110;
              particles.push({
                x: tok.x,
                y: tok.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 0.45,
                maxLife: 0.45,
                color: p % 2 === 0 ? PALETTE.magmaCore : PALETTE.magmaBright,
                radius: 2.5 + Math.random() * 2
              });
            }
          }
        }
      }
    }

    getObjectives(caliper) {
      const tok = this.getTokenStats();
      const tokensDone = tok.collected >= 5;
      const machineryDone = Boolean(this.doors[0] && this.doors[0].open);
      const inspectionDone = Boolean(caliper && caliper.inspectedCount >= caliper.components.length);
      const allComplete = tokensDone && machineryDone && inspectionDone;
      this.exitPortal.unlocked = allComplete;
      return {
        items: [
          { label: "COLLECT TOKENS (" + tok.collected + "/5)", done: tokensDone },
          { label: "UNLOCK DOOR-01", done: machineryDone },
          { label: "SORT 5 PARTS (" + (caliper ? caliper.inspectedCount : 0) + "/5)", done: inspectionDone }
        ],
        allComplete
      };
    }

    tryEnterExitPortal(player) {
      if (!this.exitPortal.unlocked) {
        return false;
      }
      const px = player.x + player.width * 0.5;
      const py = player.y + player.height * 0.5;
      const ex = this.exitPortal.x + this.exitPortal.width * 0.5;
      const ey = this.exitPortal.y + this.exitPortal.height * 0.5;
      return Math.hypot(px - ex, py - ey) <= 72;
    }

    tryInteractNear(player, particles, audio) {
      const calibrated = this.tryCalibrateNear(player);
      if (calibrated) {
        if (audio) {
          audio.playCheckpointActivate();
        }
        return "CHECKPOINT " + calibrated.id + " ACTIVATED";
      }

      const px = player.x + player.width * 0.5;
      const py = player.y + player.height * 0.5;
      for (let i = 0; i < this.interactables.length; i += 1) {
        const obj = this.interactables[i];
        const ox = obj.x + obj.width * 0.5;
        const oy = obj.y + obj.height * 0.5;
        if (Math.hypot(px - ox, py - oy) <= 74 && !obj.active) {
          obj.active = true;
          if (audio) {
            audio.playCheckpointActivate();
          }
          if (particles) {
            for (let p = 0; p < 12; p += 1) {
              const ang = (p / 12) * Math.PI * 2;
              particles.push({
                x: ox,
                y: oy,
                vx: Math.cos(ang) * 85,
                vy: Math.sin(ang) * 85,
                life: 0.45,
                maxLife: 0.45,
                color: PALETTE.brassBright,
                radius: 2.5
              });
            }
          }

          if (obj.id === "GEN-01" || obj.id === "SW-01") {
            const gen = this.interactables.find((x) => x.id === "GEN-01");
            const sw = this.interactables.find((x) => x.id === "SW-01");
            if (gen && sw && gen.active && sw.active && this.doors[0]) {
              this.doors[0].open = true;
              return "DOOR-01 UNLOCKED";
            }
          }
          return obj.id + ": " + obj.label;
        }
      }
      return null;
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
          player.setCheckpoint(st.x, st.y - 10);
          return st;
        }
      }
      return null;
    }

    updateHazards(dt, elapsedTime, player) {
      const px = player.x;
      const py = player.y;
      const pw = player.width;
      const ph = player.height;
      const pcx = px + pw * 0.5;
      const pcy = py + ph * 0.5;

      // 1. Steam Vents (0-1.8s idle, 1.8-2.5s warning, 2.5-3.4s active jet)
      for (let i = 0; i < this.steamVents.length; i += 1) {
        const v = this.steamVents[i];
        v.timer = (v.timer + dt) % v.cycle;
        const active = v.timer >= v.cycle - 0.9;
        if (active) {
          const jx = v.x;
          const jy = v.y - v.jetHeight;
          if (px + pw > jx && px < jx + v.width && py + ph > jy && py < v.y) {
            player.applyDamage(20, pcx < jx + v.width * 0.5 ? -1 : 1);
          }
        }
      }

      // 2. Falling Rocks (idle -> warning -> falling)
      for (let i = 0; i < this.fallingRocks.length; i += 1) {
        const r = this.fallingRocks[i];
        r.timer += dt;
        if (r.state === "idle" && r.timer >= r.cycle - 1.4) {
          r.state = "warning";
        } else if (r.state === "warning" && r.timer >= r.cycle - 0.6) {
          r.state = "falling";
          r.vy = 120;
        } else if (r.state === "falling") {
          r.vy += 980 * dt;
          r.y += r.vy * dt;
          if (Math.hypot(pcx - r.x, pcy - r.y) < r.radius + 16) {
            player.applyDamage(25, pcx < r.x ? -1 : 1);
          }
          if (r.y > this.hazardY) {
            r.state = "idle";
            r.y = r.startY;
            r.vy = 0;
            r.timer = 0;
          }
        }
      }

      // 3. Rotating Machinery
      for (let i = 0; i < this.rotatingMachinery.length; i += 1) {
        const m = this.rotatingMachinery[i];
        m.angle = (m.angle + m.speed * dt) % (Math.PI * 2);
        if (Math.hypot(pcx - m.x, pcy - m.y) < m.radius + 14) {
          player.applyDamage(25, pcx < m.x ? -1 : 1);
        }
      }

      // 4. Crushing Presses
      for (let i = 0; i < this.crushingPresses.length; i += 1) {
        const cp = this.crushingPresses[i];
        cp.timer = (cp.timer + dt) % cp.cycle;
        const t = cp.timer / cp.cycle;
        if (t < 0.55) {
          cp.y = cp.baseY;
        } else if (t < 0.72) {
          const p = (t - 0.55) / 0.17;
          cp.y = cp.baseY + cp.travel * p;
        } else {
          const p = 1 - (t - 0.72) / 0.28;
          cp.y = cp.baseY + cp.travel * p;
        }
        if (px + pw > cp.x && px < cp.x + cp.width && py + ph > cp.y && py < cp.y + cp.height) {
          player.applyDamage(30, pcx < cp.x + cp.width * 0.5 ? -1 : 1);
        }
      }

      // 5. Heated Surfaces
      for (let i = 0; i < this.heatedSurfaces.length; i += 1) {
        const hs = this.heatedSurfaces[i];
        if (px + pw > hs.x && px < hs.x + hs.width && py + ph >= hs.y && py <= hs.y + hs.height + 4) {
          player.applyDamage(15, pcx < hs.x + hs.width * 0.5 ? -1 : 1);
        }
      }
    }

    drawHazards(ctx, cameraX, elapsedTime) {
      ctx.save();
      ctx.translate(-cameraX, 0);

      // Heated Surfaces
      for (let i = 0; i < this.heatedSurfaces.length; i += 1) {
        const hs = this.heatedSurfaces[i];
        const glow = 0.65 + Math.sin(elapsedTime * 6 + i) * 0.3;
        ctx.fillStyle = "rgba(255, 92, 18, " + glow.toFixed(2) + ")";
        ctx.fillRect(hs.x, hs.y, hs.width, hs.height);
      }

      // Steam Vents
      for (let i = 0; i < this.steamVents.length; i += 1) {
        const v = this.steamVents[i];
        const warning = v.timer >= v.cycle - 1.6 && v.timer < v.cycle - 0.9;
        const active = v.timer >= v.cycle - 0.9;
        ctx.fillStyle = warning ? PALETTE.magmaBright : "#4a3830";
        ctx.fillRect(v.x, v.y - 6, v.width, 6);
        if (active) {
          const grad = ctx.createLinearGradient(0, v.y, 0, v.y - v.jetHeight);
          grad.addColorStop(0, "rgba(255, 220, 180, 0.85)");
          grad.addColorStop(1, "rgba(255, 140, 60, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(v.x + 3, v.y - v.jetHeight, v.width - 6, v.jetHeight);
        }
      }

      // Falling Rocks
      for (let i = 0; i < this.fallingRocks.length; i += 1) {
        const r = this.fallingRocks[i];
        if (r.state === "warning") {
          ctx.strokeStyle = "rgba(255, 106, 26, 0.7)";
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(r.x, r.startY);
          ctx.lineTo(r.x, this.hazardY);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (r.state !== "idle") {
          ctx.fillStyle = "#3a2b25";
          ctx.strokeStyle = PALETTE.brassMid;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Rotating Machinery
      for (let i = 0; i < this.rotatingMachinery.length; i += 1) {
        const m = this.rotatingMachinery[i];
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.angle);
        ctx.fillStyle = "#3b2c27";
        ctx.strokeStyle = PALETTE.magmaBright;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let t = 0; t < 6; t += 1) {
          const a = (t / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * m.radius, Math.sin(a) * m.radius);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Crushing Presses
      for (let i = 0; i < this.crushingPresses.length; i += 1) {
        const cp = this.crushingPresses[i];
        const warn = cp.timer / cp.cycle >= 0.4 && cp.timer / cp.cycle < 0.55;
        ctx.fillStyle = "#2b211e";
        ctx.strokeStyle = warn ? PALETTE.slagRed : PALETTE.brassBright;
        ctx.lineWidth = 2;
        ctx.fillRect(cp.x, cp.y, cp.width, cp.height);
        ctx.strokeRect(cp.x, cp.y, cp.width, cp.height);
      }

      ctx.restore();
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

      // Phase 8: Interactables & Industrial Doors
      if (this.interactables) {
        for (let i = 0; i < this.interactables.length; i += 1) {
          const obj = this.interactables[i];
          ctx.fillStyle = "#2b221e";
          ctx.strokeStyle = obj.active ? PALETTE.statusOk : PALETTE.brassBright;
          ctx.lineWidth = 1.6;
          ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
          ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);

          ctx.fillStyle = obj.active ? PALETTE.statusOk : PALETTE.magmaBright;
          ctx.beginPath();
          ctx.arc(obj.x + obj.width * 0.5, obj.y + 12, 5, 0, Math.PI * 2);
          ctx.fill();

          const dist = Math.hypot(px - (obj.x + obj.width * 0.5), py - (obj.y + obj.height * 0.5));
          if (dist <= 74 && !obj.active) {
            ctx.textAlign = "center";
            ctx.font = '700 11px "Consolas", monospace';
            ctx.fillStyle = PALETTE.magmaCore;
            ctx.fillText("[E] " + obj.label, obj.x + obj.width * 0.5, obj.y - 12);
          }
        }
      }

      if (this.doors) {
        for (let i = 0; i < this.doors.length; i += 1) {
          const d = this.doors[i];
          const liftY = d.openProgress * (d.height - 14);
          renderer.drawRivetedBeam(ctx, d.x, d.y - liftY, d.width, d.height, {
            fillTop: "#362a25",
            fillBottom: "#1b1412",
            edge: d.open ? PALETTE.statusOk : PALETTE.slagRed,
            rivetSpacing: 28
          });
        }
      }

      // Exit Portal
      const ep = this.exitPortal;
      ctx.fillStyle = ep.unlocked ? "rgba(125, 226, 145, 0.22)" : "rgba(214, 54, 22, 0.16)";
      ctx.strokeStyle = ep.unlocked ? PALETTE.statusOk : PALETTE.slagRed;
      ctx.lineWidth = 2.5;
      ctx.fillRect(ep.x, ep.y, ep.width, ep.height);
      ctx.strokeRect(ep.x, ep.y, ep.width, ep.height);
      const pDist = Math.hypot(px - (ep.x + ep.width * 0.5), py - (ep.y + ep.height * 0.5));
      if (pDist <= 72) {
        ctx.textAlign = "center";
        ctx.font = '700 11px "Consolas", monospace';
        ctx.fillStyle = ep.unlocked ? PALETTE.statusOk : PALETTE.slagRed;
        ctx.fillText(ep.unlocked ? "[E] FINISH LEVEL 1" : "PORTAL LOCKED", ep.x + ep.width * 0.5, ep.y - 12);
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

      // Glowing Energy Tokens
      for (let i = 0; i < this.tokens.length; i += 1) {
        const tok = this.tokens[i];
        if (tok.collected) {
          continue;
        }
        const bob = Math.sin(elapsedTime * 4 + i) * 5;
        const ty = tok.y + bob;
        const glow = ctx.createRadialGradient(tok.x, ty, 2, tok.x, ty, 20);
        glow.addColorStop(0, "rgba(255, 240, 179, 0.95)");
        glow.addColorStop(0.5, "rgba(255, 138, 36, 0.45)");
        glow.addColorStop(1, "rgba(255, 90, 20, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(tok.x, ty, 20, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = PALETTE.magmaCore;
        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(tok.x, ty - 10);
        ctx.lineTo(tok.x + 8, ty);
        ctx.lineTo(tok.x, ty + 10);
        ctx.lineTo(tok.x - 8, ty);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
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
