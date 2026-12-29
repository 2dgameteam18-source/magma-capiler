/**
 * MAGMA CALIPER — Level 2: THE INFERNAL CALIBRATION COMPLEX
 * Darker volcanic industrial complex with giant furnaces, lava channels,
 * metal walkways, gears, hydraulic machinery, and glowing lights.
 * Depends on: Config, Utils
 * Exports: MagmaCaliper.Level2
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});
  MC.Utils.assertDependencies(["Config", "Utils"], "Level2");

  const { PALETTE, WORLD } = MC.Config;

  class Level2 {
    constructor() {
      this.id = 2;
      this.name = "THE INFERNAL CALIBRATION COMPLEX";
      this.width = 3400;
      this.height = WORLD.HEIGHT;
      this.hazardY = WORLD.HEIGHT - 46;
      this.spawn = { x: 90, y: WORLD.HEIGHT - 130 - 58 };

      this.platforms = [
        { x: 0, y: WORLD.HEIGHT - 130, width: 380, height: 28, type: "static" },
        {
          x: 450, y: WORLD.HEIGHT - 205, width: 200, height: 22, type: "moving",
          baseX: 450, baseY: WORLD.HEIGHT - 205, moveAxis: "x", range: 80, speed: 1.7, phase: 0, dx: 0, dy: 0
        },
        { x: 760, y: WORLD.HEIGHT - 265, width: 300, height: 24, type: "static" },
        {
          x: 1140, y: WORLD.HEIGHT - 210, width: 160, height: 22, type: "temporary",
          duration: 1.05, respawnDelay: 2.2, triggered: false, timer: 0, collapsed: false, respawnTimer: 0
        },
        {
          x: 1380, y: WORLD.HEIGHT - 260, width: 200, height: 22, type: "lift",
          baseX: 1380, baseY: WORLD.HEIGHT - 260, moveAxis: "y", range: 55, speed: 1.9, phase: 0.8, dx: 0, dy: 0
        },
        { x: 1680, y: WORLD.HEIGHT - 305, width: 320, height: 24, type: "conveyor", conveyorSpeed: 85 },
        {
          x: 2090, y: WORLD.HEIGHT - 235, width: 170, height: 22, type: "temporary",
          duration: 1.05, respawnDelay: 2.2, triggered: false, timer: 0, collapsed: false, respawnTimer: 0
        },
        {
          x: 2340, y: WORLD.HEIGHT - 190, width: 150, height: 22, type: "rotating",
          pivotX: 2415, pivotY: WORLD.HEIGHT - 230, orbitRadius: 52, speed: 1.4, phase: 0, dx: 0, dy: 0
        },
        { x: 2660, y: WORLD.HEIGHT - 145, width: 740, height: 28, type: "static" }
      ];

      this.furnaces = [
        { x: 190, y: WORLD.HEIGHT - 330, width: 128, height: 200 },
        { x: 1740, y: WORLD.HEIGHT - 505, width: 140, height: 200 },
        { x: 2920, y: WORLD.HEIGHT - 345, width: 140, height: 200 }
      ];

      this.machinery = [
        { x: 520, y: 150, type: "gear", radius: 44 },
        { x: 960, y: WORLD.HEIGHT - 325, type: "gear", radius: 34 },
        { x: 1920, y: 160, type: "gear", radius: 48 },
        { x: 2810, y: WORLD.HEIGHT - 210, type: "piston", height: 65 }
      ];

      this.calibrationStations = [
        { id: "CS-2A", x: 890, y: WORLD.HEIGHT - 265 - 54, width: 42, height: 54, calibrated: false },
        { id: "CS-2B", x: 1840, y: WORLD.HEIGHT - 305 - 54, width: 42, height: 54, calibrated: false },
        { id: "CS-2C", x: 3160, y: WORLD.HEIGHT - 145 - 54, width: 42, height: 54, calibrated: false }
      ];

      this.interactables = [
        { id: "REG-2A", kind: "regulator", x: 920, y: WORLD.HEIGHT - 265 - 42, width: 34, height: 42, active: false, step: 1, label: "PRESSURE REGULATOR" },
        { id: "GEAR-2A", kind: "gear", x: 1460, y: WORLD.HEIGHT - 260 - 42, width: 38, height: 42, active: false, step: 2, label: "ENGAGE SHAFT" },
        { id: "GEN-2A", kind: "generator", x: 1710, y: WORLD.HEIGHT - 305 - 52, width: 46, height: 52, active: false, step: 3, label: "POWER CORE" },
        { id: "SW-2A", kind: "lock", x: 2710, y: WORLD.HEIGHT - 145 - 38, width: 26, height: 38, active: false, step: 4, label: "HYDRAULIC LOCK" }
      ];

      this.doors = [
        { id: "DOOR-02", x: 2820, y: WORLD.HEIGHT - 145 - 115, width: 26, height: 115, open: false, openProgress: 0 }
      ];

      this.exitPortal = {
        x: 3290,
        y: WORLD.HEIGHT - 145 - 84,
        width: 52,
        height: 84,
        unlocked: false
      };

      this.tokens = [
        { x: 250, y: WORLD.HEIGHT - 175, kind: "token", points: 100, collected: false },
        { x: 540, y: WORLD.HEIGHT - 250, kind: "fragment", points: 250, collected: false },
        { x: 850, y: WORLD.HEIGHT - 310, kind: "token", points: 100, collected: false },
        { x: 1220, y: WORLD.HEIGHT - 255, kind: "fragment", points: 250, collected: false },
        { x: 1480, y: WORLD.HEIGHT - 310, kind: "core", points: 500, collected: false },
        { x: 1790, y: WORLD.HEIGHT - 350, kind: "token", points: 100, collected: false },
        { x: 2440, y: WORLD.HEIGHT - 235, kind: "fragment", points: 250, collected: false },
        { x: 3040, y: WORLD.HEIGHT - 190, kind: "core", points: 500, collected: false }
      ];

      this.steamVents = [
        { x: 310, y: WORLD.HEIGHT - 130, width: 32, jetHeight: 115, cycle: 3.2, timer: 0.2 },
        { x: 2880, y: WORLD.HEIGHT - 145, width: 32, jetHeight: 120, cycle: 3.4, timer: 1.5 }
      ];

      this.fallingRocks = [
        { x: 830, startY: 50, y: 50, radius: 16, cycle: 3.8, timer: 0.4, vy: 0, state: "idle" },
        { x: 1960, startY: 50, y: 50, radius: 16, cycle: 4.0, timer: 1.9, vy: 0, state: "idle" }
      ];

      this.rotatingMachinery = [
        { x: 1020, y: WORLD.HEIGHT - 285, radius: 24, angle: 0, speed: 2.8 },
        { x: 2990, y: WORLD.HEIGHT - 175, radius: 26, angle: 0, speed: -3.0 }
      ];

      this.crushingPresses = [
        { x: 1870, baseY: WORLD.HEIGHT - 455, y: WORLD.HEIGHT - 455, width: 54, height: 66, travel: 84, cycle: 3.5, timer: 0 }
      ];

      this.heatedSurfaces = [
        { x: 130, y: WORLD.HEIGHT - 134, width: 72, height: 8 },
        { x: 2940, y: WORLD.HEIGHT - 149, width: 82, height: 8 }
      ];

      // Phase 15: Flame Jets & Electrified Machinery
      this.flameJets = [
        { x: 790, y: WORLD.HEIGHT - 265, width: 28, jetHeight: 110, cycle: 3.6, timer: 0.6 },
        { x: 2740, y: WORLD.HEIGHT - 145, width: 28, jetHeight: 115, cycle: 3.8, timer: 1.9 }
      ];

      this.electrifiedMachinery = [
        { x: 1730, y: WORLD.HEIGHT - 305 - 46, width: 42, height: 46, cycle: 3.4, timer: 0.3 },
        { x: 3060, y: WORLD.HEIGHT - 145 - 46, width: 42, height: 46, cycle: 3.4, timer: 1.7 }
      ];
    }

    resetPlatforms() {
      for (let i = 0; i < this.tokens.length; i += 1) {
        this.tokens[i].collected = false;
      }
      for (let i = 0; i < this.interactables.length; i += 1) {
        this.interactables[i].active = false;
      }
      for (let i = 0; i < this.doors.length; i += 1) {
        this.doors[i].open = false;
        this.doors[i].openProgress = 0;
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
      for (let i = 0; i < this.doors.length; i += 1) {
        const d = this.doors[i];
        if (d.open && d.openProgress < 1) {
          d.openProgress = Math.min(1, d.openProgress + dt * 1.8);
        }
      }
      for (let i = 0; i < this.platforms.length; i += 1) {
        const p = this.platforms[i];
        if (p.type === "moving" || p.type === "lift") {
          const prevX = p.x;
          const prevY = p.y;
          const offset = Math.sin(elapsedTime * p.speed + p.phase) * p.range;
          p.x = p.moveAxis === "x" ? p.baseX + offset : p.baseX;
          p.y = p.moveAxis === "y" ? p.baseY + offset : p.baseY;
          p.dx = p.x - prevX;
          p.dy = p.y - prevY;
        } else if (p.type === "rotating") {
          const prevX = p.x;
          const prevY = p.y;
          const ang = elapsedTime * p.speed + p.phase;
          p.x = p.pivotX + Math.cos(ang) * p.orbitRadius - p.width * 0.5;
          p.y = p.pivotY + Math.sin(ang) * p.orbitRadius - p.height * 0.5;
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

    getObjectives(caliper) {
      const regDone = Boolean(this.interactables.find((x) => x.id === "REG-2A" && x.active));
      const gearDone = Boolean(this.interactables.find((x) => x.id === "GEAR-2A" && x.active));
      const genDone = Boolean(this.interactables.find((x) => x.id === "GEN-2A" && x.active));
      const inspectionDone = Boolean(caliper && caliper.inspectedCount >= caliper.components.length);
      const doorDone = Boolean(this.doors[0] && this.doors[0].open);
      const allComplete = regDone && gearDone && genDone && inspectionDone && doorDone;
      this.exitPortal.unlocked = allComplete;
      return {
        items: [
          { label: "REGULATE PRESSURE", done: regDone },
          { label: "ALIGN GEARS (GEAR-2A)", done: gearDone },
          { label: "RESTORE POWER (GEN-2A)", done: genDone },
          { label: "SORT 5 PARTS (" + (caliper ? caliper.inspectedCount : 0) + "/5)", done: inspectionDone },
          { label: "UNLOCK DOOR-02", done: doorDone }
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

    collectTokensNear(player, particles, audio) {
      const pcx = player.x + player.width * 0.5;
      const pcy = player.y + player.height * 0.5;
      let gained = 0;
      for (let i = 0; i < this.tokens.length; i += 1) {
        const tok = this.tokens[i];
        if (tok.collected) {
          continue;
        }
        if (Math.hypot(pcx - tok.x, pcy - tok.y) <= 34) {
          tok.collected = true;
          gained += tok.points || 100;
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
                color: tok.kind === "core" ? "#7df9ff" : tok.kind === "fragment" ? PALETTE.magmaBright : PALETTE.magmaCore,
                radius: 2.5 + Math.random() * 2
              });
            }
          }
        }
      }
      return gained;
    }

    tryInteractNear(player, particles, audio, caliper) {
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
          if (obj.step === 2) {
            const reg = this.interactables.find((x) => x.id === "REG-2A");
            if (reg && !reg.active) {
              return "LOCKED: ACTIVATE REG-2A FIRST";
            }
          } else if (obj.step === 3) {
            const gear = this.interactables.find((x) => x.id === "GEAR-2A");
            if (gear && !gear.active) {
              return "SHAFT IDLE: ENGAGE GEAR-2A FIRST";
            }
          } else if (obj.step === 4) {
            const gen = this.interactables.find((x) => x.id === "GEN-2A");
            if (gen && !gen.active) {
              return "NO POWER: ACTIVATE GEN-2A FIRST";
            }
            if (caliper && caliper.inspectedCount < caliper.components.length) {
              return "SORT ALL 5 CALIPER PARTS FIRST";
            }
          }

          obj.active = true;
          if (audio) {
            audio.playCheckpointActivate();
          }
          if (obj.id === "SW-2A" && this.doors[0]) {
            this.doors[0].open = true;
            return "HYDRAULIC LOCK RELEASED — DOOR-02 OPEN";
          }
          return obj.id + ": " + obj.label + " ONLINE";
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

    updateHazards(dt, _elapsedTime, player) {
      const px = player.x;
      const py = player.y;
      const pw = player.width;
      const ph = player.height;
      const pcx = px + pw * 0.5;
      const pcy = py + ph * 0.5;

      for (let i = 0; i < this.steamVents.length; i += 1) {
        const v = this.steamVents[i];
        v.timer = (v.timer + dt) % v.cycle;
        if (v.timer >= v.cycle - 0.9) {
          const jy = v.y - v.jetHeight;
          if (px + pw > v.x && px < v.x + v.width && py + ph > jy && py < v.y) {
            player.applyDamage(20, pcx < v.x + v.width * 0.5 ? -1 : 1);
          }
        }
      }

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

      for (let i = 0; i < this.rotatingMachinery.length; i += 1) {
        const m = this.rotatingMachinery[i];
        m.angle = (m.angle + m.speed * dt) % (Math.PI * 2);
        if (Math.hypot(pcx - m.x, pcy - m.y) < m.radius + 14) {
          player.applyDamage(25, pcx < m.x ? -1 : 1);
        }
      }

      for (let i = 0; i < this.crushingPresses.length; i += 1) {
        const cp = this.crushingPresses[i];
        cp.timer = (cp.timer + dt) % cp.cycle;
        const t = cp.timer / cp.cycle;
        if (t < 0.55) {
          cp.y = cp.baseY;
        } else if (t < 0.72) {
          cp.y = cp.baseY + cp.travel * ((t - 0.55) / 0.17);
        } else {
          cp.y = cp.baseY + cp.travel * (1 - (t - 0.72) / 0.28);
        }
        if (px + pw > cp.x && px < cp.x + cp.width && py + ph > cp.y && py < cp.y + cp.height) {
          player.applyDamage(30, pcx < cp.x + cp.width * 0.5 ? -1 : 1);
        }
      }

      for (let i = 0; i < this.heatedSurfaces.length; i += 1) {
        const hs = this.heatedSurfaces[i];
        if (px + pw > hs.x && px < hs.x + hs.width && py + ph >= hs.y && py <= hs.y + hs.height + 4) {
          player.applyDamage(15, pcx < hs.x + hs.width * 0.5 ? -1 : 1);
        }
      }

      // Flame Jets
      for (let i = 0; i < this.flameJets.length; i += 1) {
        const fj = this.flameJets[i];
        fj.timer = (fj.timer + dt) % fj.cycle;
        if (fj.timer >= fj.cycle - 0.95) {
          const jy = fj.y - fj.jetHeight;
          if (px + pw > fj.x && px < fj.x + fj.width && py + ph > jy && py < fj.y) {
            player.applyDamage(25, pcx < fj.x + fj.width * 0.5 ? -1 : 1);
          }
        }
      }

      // Electrified Machinery
      for (let i = 0; i < this.electrifiedMachinery.length; i += 1) {
        const em = this.electrifiedMachinery[i];
        em.timer = (em.timer + dt) % em.cycle;
        if (em.timer >= em.cycle - 1.1) {
          if (px + pw > em.x && px < em.x + em.width && py + ph > em.y && py < em.y + em.height) {
            player.applyDamage(20, pcx < em.x + em.width * 0.5 ? -1 : 1);
          }
        }
      }
    }

    drawParallax(ctx, cameraX, elapsedTime) {
      const w = WORLD.WIDTH;
      const h = WORLD.HEIGHT;

      // Darker volcanic complex backdrop
      ctx.fillStyle = "rgba(6, 4, 4, 0.55)";
      ctx.fillRect(0, 0, w, h);

      // Layer 1 (0.2x): Giant infernal silhouette arches
      const off1 = -(cameraX * 0.2) % 520;
      ctx.fillStyle = "#110b0a";
      for (let x = off1 - 520; x < w + 520; x += 260) {
        ctx.fillRect(x + 20, 60, 42, h - 60);
        ctx.fillRect(x, 60, 260, 24);
      }

      // Layer 2 (0.45x): Glowing lava channels in background
      const off2 = -(cameraX * 0.45) % 600;
      const pulse = 0.28 + Math.sin(elapsedTime * 2.2) * 0.08;
      ctx.fillStyle = "rgba(255, 82, 18, " + pulse.toFixed(2) + ")";
      for (let x = off2 - 600; x < w + 600; x += 300) {
        ctx.fillRect(x + 120, 120, 14, h - 180);
      }
    }

    drawWorld(ctx, cameraX, elapsedTime, renderer, player) {
      ctx.save();
      ctx.translate(-cameraX, 0);

      // Giant Furnaces
      for (let i = 0; i < this.furnaces.length; i += 1) {
        const f = this.furnaces[i];
        renderer.drawRivetedBeam(ctx, f.x, f.y, f.width, f.height, {
          fillTop: "#241b19",
          fillBottom: "#120d0c",
          edge: "#4f3a32",
          rivetSpacing: 40
        });
        const glow = 0.68 + Math.sin(elapsedTime * 4.5 + i) * 0.25;
        ctx.fillStyle = "rgba(255, 96, 20, " + glow.toFixed(2) + ")";
        ctx.fillRect(f.x + 24, f.y + 46, f.width - 48, 84);
        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 2;
        ctx.strokeRect(f.x + 24, f.y + 46, f.width - 48, 84);
      }

      // Gears & Hydraulic Machinery
      for (let i = 0; i < this.machinery.length; i += 1) {
        const m = this.machinery[i];
        if (m.type === "gear") {
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.rotate(elapsedTime * 0.35 * (i % 2 === 0 ? 1 : -1));
          ctx.strokeStyle = "#5a4235";
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.fillStyle = "#291f1c";
          ctx.fillRect(m.x, m.y, 28, m.height);
        }
      }

      const px = player ? player.x + player.width * 0.5 : -9999;
      const py = player ? player.y + player.height * 0.5 : -9999;

      // Interactables & Doors
      for (let i = 0; i < this.interactables.length; i += 1) {
        const obj = this.interactables[i];
        ctx.fillStyle = "#261d1a";
        ctx.strokeStyle = obj.active ? PALETTE.statusOk : PALETTE.brassBright;
        ctx.lineWidth = 1.6;
        ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
        ctx.strokeRect(obj.x, obj.y, obj.width, obj.height);
        ctx.fillStyle = obj.active ? PALETTE.statusOk : PALETTE.magmaBright;
        ctx.beginPath();
        ctx.arc(obj.x + obj.width * 0.5, obj.y + 12, 5, 0, Math.PI * 2);
        ctx.fill();
        if (Math.hypot(px - (obj.x + obj.width * 0.5), py - (obj.y + obj.height * 0.5)) <= 74 && !obj.active) {
          ctx.textAlign = "center";
          ctx.font = '700 11px "Consolas", monospace';
          ctx.fillStyle = PALETTE.magmaCore;
          ctx.fillText("[E] " + obj.label, obj.x + obj.width * 0.5, obj.y - 12);
        }
      }

      for (let i = 0; i < this.doors.length; i += 1) {
        const d = this.doors[i];
        const liftY = d.openProgress * (d.height - 14);
        renderer.drawRivetedBeam(ctx, d.x, d.y - liftY, d.width, d.height, {
          fillTop: "#302420",
          fillBottom: "#17110f",
          edge: d.open ? PALETTE.statusOk : PALETTE.slagRed,
          rivetSpacing: 28
        });
      }

      // Final Volcanic Reactor Core
      const ep = this.exitPortal;
      const rcx = ep.x + ep.width * 0.5;
      const rcy = ep.y + ep.height * 0.5;
      ctx.fillStyle = ep.unlocked ? "rgba(125, 226, 145, 0.2)" : "rgba(214, 54, 22, 0.16)";
      ctx.strokeStyle = ep.unlocked ? PALETTE.statusOk : PALETTE.slagRed;
      ctx.lineWidth = 2.5;
      ctx.fillRect(ep.x, ep.y, ep.width, ep.height);
      ctx.strokeRect(ep.x, ep.y, ep.width, ep.height);

      // Reactor core ring
      ctx.beginPath();
      ctx.arc(rcx, rcy, 16 + Math.sin(elapsedTime * 4) * 2, 0, Math.PI * 2);
      ctx.fillStyle = ep.unlocked ? PALETTE.statusOk : PALETTE.magmaBright;
      ctx.fill();

      if (Math.hypot(px - rcx, py - rcy) <= 72) {
        ctx.textAlign = "center";
        ctx.font = '700 11px "Consolas", monospace';
        ctx.fillStyle = ep.unlocked ? PALETTE.statusOk : PALETTE.slagRed;
        ctx.fillText(ep.unlocked ? "[E] ACTIVATE REACTOR" : "REACTOR LOCKED", rcx, ep.y - 12);
      }

      // Calibration Stations
      for (let i = 0; i < this.calibrationStations.length; i += 1) {
        const st = this.calibrationStations[i];
        ctx.fillStyle = "#241b18";
        ctx.strokeStyle = st.calibrated ? PALETTE.statusOk : PALETTE.brassBright;
        ctx.lineWidth = 1.6;
        ctx.fillRect(st.x, st.y, st.width, st.height);
        ctx.strokeRect(st.x, st.y, st.width, st.height);
        ctx.fillStyle = st.calibrated ? PALETTE.statusOk : PALETTE.magmaBright;
        ctx.beginPath();
        ctx.arc(st.x + st.width * 0.5, st.y + 16, 6, 0, Math.PI * 2);
        ctx.fill();
        if (Math.hypot(px - (st.x + st.width * 0.5), py - (st.y + st.height * 0.5)) <= 78 && !st.calibrated) {
          ctx.textAlign = "center";
          ctx.font = '700 11px "Consolas", monospace';
          ctx.fillStyle = PALETTE.magmaCore;
          ctx.fillText("[E] CALIBRATE", st.x + st.width * 0.5, st.y - 12);
        }
      }

      // Collectibles (Energy Tokens, Power Fragments, Calibration Cores)
      for (let i = 0; i < this.tokens.length; i += 1) {
        const tok = this.tokens[i];
        if (tok.collected) {
          continue;
        }
        const ty = tok.y + Math.sin(elapsedTime * 4 + i) * 5;
        ctx.fillStyle = tok.kind === "core" ? "#7df9ff" : tok.kind === "fragment" ? PALETTE.magmaBright : PALETTE.magmaCore;
        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (tok.kind === "core") {
          ctx.arc(tok.x, ty, 10, 0, Math.PI * 2);
        } else {
          ctx.moveTo(tok.x, ty - 10);
          ctx.lineTo(tok.x + 8, ty);
          ctx.lineTo(tok.x, ty + 10);
          ctx.lineTo(tok.x - 8, ty);
          ctx.closePath();
        }
        ctx.fill();
        ctx.stroke();
      }

      // Platforms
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
        const shakeX = plat.type === "temporary" && plat.triggered ? Math.sin(elapsedTime * 55) * 2.5 : 0;
        if (plat.type === "rotating") {
          ctx.strokeStyle = PALETTE.brassDark;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(plat.pivotX, plat.pivotY);
          ctx.lineTo(plat.x + plat.width * 0.5, plat.y + plat.height * 0.5);
          ctx.stroke();
        }
        renderer.drawRivetedBeam(ctx, plat.x + shakeX, plat.y, plat.width, plat.height, {
          rivetSpacing: 46,
          edge: plat.type === "moving" || plat.type === "lift" || plat.type === "rotating"
            ? PALETTE.brassBright
            : plat.type === "conveyor"
              ? PALETTE.magmaBright
              : PALETTE.ironEdge
        });
        if (plat.type === "conveyor") {
          const shift = (elapsedTime * (plat.conveyorSpeed || 60)) % 24;
          ctx.fillStyle = PALETTE.magmaBright;
          for (let cx = plat.x + 8 + shift; cx < plat.x + plat.width - 8; cx += 24) {
            ctx.fillRect(cx, plat.y + 4, 6, 4);
          }
        }
      }

      ctx.restore();
    }

    drawHazards(ctx, cameraX, elapsedTime) {
      ctx.save();
      ctx.translate(-cameraX, 0);
      for (let i = 0; i < this.heatedSurfaces.length; i += 1) {
        const hs = this.heatedSurfaces[i];
        ctx.fillStyle = "rgba(255, 92, 18, " + (0.65 + Math.sin(elapsedTime * 6 + i) * 0.3).toFixed(2) + ")";
        ctx.fillRect(hs.x, hs.y, hs.width, hs.height);
      }
      for (let i = 0; i < this.steamVents.length; i += 1) {
        const v = this.steamVents[i];
        const active = v.timer >= v.cycle - 0.9;
        ctx.fillStyle = "#4a3830";
        ctx.fillRect(v.x, v.y - 6, v.width, 6);
        if (active) {
          ctx.fillStyle = "rgba(255, 210, 160, 0.72)";
          ctx.fillRect(v.x + 3, v.y - v.jetHeight, v.width - 6, v.jetHeight);
        }
      }
      for (let i = 0; i < this.fallingRocks.length; i += 1) {
        const r = this.fallingRocks[i];
        if (r.state !== "idle") {
          ctx.fillStyle = "#3a2b25";
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (let i = 0; i < this.rotatingMachinery.length; i += 1) {
        const m = this.rotatingMachinery[i];
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.angle);
        ctx.strokeStyle = PALETTE.magmaBright;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < this.crushingPresses.length; i += 1) {
        const cp = this.crushingPresses[i];
        const warn = cp.timer / cp.cycle >= 0.4 && cp.timer / cp.cycle < 0.55;
        ctx.fillStyle = "#2b211e";
        ctx.strokeStyle = warn ? PALETTE.slagRed : PALETTE.brassBright;
        ctx.lineWidth = 2;
        ctx.fillRect(cp.x, cp.y, cp.width, cp.height);
        ctx.strokeRect(cp.x, cp.y, cp.width, cp.height);
      }

      // Flame Jets
      for (let i = 0; i < this.flameJets.length; i += 1) {
        const fj = this.flameJets[i];
        const warn = fj.timer >= fj.cycle - 1.7 && fj.timer < fj.cycle - 0.95;
        const active = fj.timer >= fj.cycle - 0.95;
        ctx.fillStyle = warn ? PALETTE.magmaBright : "#3d261e";
        ctx.fillRect(fj.x, fj.y - 6, fj.width, 6);
        if (active) {
          const grad = ctx.createLinearGradient(0, fj.y, 0, fj.y - fj.jetHeight);
          grad.addColorStop(0, "rgba(255, 240, 179, 0.95)");
          grad.addColorStop(0.5, "rgba(255, 92, 18, 0.75)");
          grad.addColorStop(1, "rgba(255, 60, 10, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(fj.x + 2, fj.y - fj.jetHeight, fj.width - 4, fj.jetHeight);
        }
      }

      // Electrified Machinery
      for (let i = 0; i < this.electrifiedMachinery.length; i += 1) {
        const em = this.electrifiedMachinery[i];
        const warn = em.timer >= em.cycle - 1.8 && em.timer < em.cycle - 1.1;
        const active = em.timer >= em.cycle - 1.1;
        ctx.fillStyle = "#242228";
        ctx.strokeStyle = active ? "#7df9ff" : warn ? PALETTE.magmaBright : PALETTE.brassDark;
        ctx.lineWidth = 2;
        ctx.fillRect(em.x, em.y, em.width, em.height);
        ctx.strokeRect(em.x, em.y, em.width, em.height);
        if (active) {
          ctx.strokeStyle = "#7df9ff";
          ctx.beginPath();
          ctx.moveTo(em.x + 6, em.y + 8);
          ctx.lineTo(em.x + em.width - 6, em.y + em.height * 0.5);
          ctx.lineTo(em.x + 8, em.y + em.height - 8);
          ctx.stroke();
        }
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
        const wave = Math.sin(wx * 0.015 + elapsedTime * 2.1) * 4 + Math.cos(wx * 0.032 - elapsedTime * 1.4) * 2.2;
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

  MC.Level2 = Level2;
})(window);
