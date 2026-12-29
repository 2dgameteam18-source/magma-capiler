/**
 * MAGMA CALIPER — Animated Industrial Explorer (Phase 3)
 * Procedural Canvas-drawn character with idle, walking, jumping, falling,
 * landing, interacting, and damaged states plus helmet lighting.
 * Depends on: Config, Utils
 * Exports: MagmaCaliper.PlayerStates, MagmaCaliper.Player
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});
  MC.Utils.assertDependencies(["Config", "Utils"], "Player");

  const { PALETTE, WORLD } = MC.Config;
  const { clamp } = MC.Utils;

  const PlayerStates = Object.freeze({
    IDLE: "idle",
    WALKING: "walking",
    JUMPING: "jumping",
    FALLING: "falling",
    LANDING: "landing",
    INTERACTING: "interacting",
    DAMAGED: "damaged"
  });

  class Player {
    constructor(x, y) {
      this.spawnX = x;
      this.spawnY = y;
      this.checkpointX = x;
      this.checkpointY = y;
      this.x = x;
      this.y = y;
      this.width = 34;
      this.height = 58;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1; // 1 = right, -1 = left

      this.maxHealth = 100;
      this.health = 100;
      this.invulnTimer = 0;

      this.onGround = false;
      this._standingPlatform = null;
      this.state = PlayerStates.IDLE;
      this.animTime = 0;

      // Action timers
      this._landingTimer = 0;
      this._interactTimer = 0;
      this._damagedTimer = 0;

      // Movement tuning
      this.moveAccel = 2200;
      this.maxSpeed = 290;
      this.groundFriction = 1900;
      this.airFriction = 600;
      this.gravity = 1480;
      this.jumpVelocity = -590;
      this.maxFallSpeed = 860;
    }

    reset(x, y) {
      const rx = typeof x === "number" ? x : this.spawnX;
      const ry = typeof y === "number" ? y : this.spawnY;
      this.checkpointX = rx;
      this.checkpointY = ry;
      this.x = rx;
      this.y = ry;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.health = this.maxHealth;
      this.invulnTimer = 0;
      this.onGround = false;
      this._standingPlatform = null;
      this.state = PlayerStates.IDLE;
      this.animTime = 0;
      this._landingTimer = 0;
      this._interactTimer = 0;
      this._damagedTimer = 0;
    }

    setCheckpoint(x, y) {
      this.checkpointX = x;
      this.checkpointY = y;
    }

    applyDamage(amount, knockbackDir) {
      if (this.invulnTimer > 0) {
        return false;
      }
      this.health = Math.max(0, this.health - (amount || 20));
      this.invulnTimer = 1.25;
      if (this.health <= 0) {
        this.respawnAtCheckpoint();
        return true;
      }
      this.triggerDamage(knockbackDir);
      return true;
    }

    respawnAtCheckpoint() {
      this.x = this.checkpointX;
      this.y = this.checkpointY;
      this.vx = 0;
      this.vy = 0;
      this.health = this.maxHealth;
      this.invulnTimer = 1.5;
      this.onGround = false;
      this._standingPlatform = null;
      this._damagedTimer = 0;
      this.state = PlayerStates.IDLE;
    }

    triggerInteract() {
      if (this._damagedTimer > 0) {
        return;
      }
      this._interactTimer = 0.38;
      this.state = PlayerStates.INTERACTING;
    }

    triggerDamage(knockbackDir) {
      if (this._damagedTimer > 0) {
        return;
      }
      const dir = knockbackDir || -this.facing;
      this._damagedTimer = 0.55;
      this._interactTimer = 0;
      this.vx = dir * 240;
      this.vy = -310;
      this.onGround = false;
      this.state = PlayerStates.DAMAGED;
    }

    updateFixed(dt, input, platforms, hazardY, worldWidth, doors) {
      const maxWorldW = typeof worldWidth === "number" ? worldWidth : WORLD.WIDTH;
      this.animTime += dt;

      if (this._landingTimer > 0) {
        this._landingTimer = Math.max(0, this._landingTimer - dt);
      }
      if (this._interactTimer > 0) {
        this._interactTimer = Math.max(0, this._interactTimer - dt);
      }
      if (this._damagedTimer > 0) {
        this._damagedTimer = Math.max(0, this._damagedTimer - dt);
      }
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      }

      const moveLeft = input.isAnyDown(["KeyA", "ArrowLeft"]);
      const moveRight = input.isAnyDown(["KeyD", "ArrowRight"]);
      const jumpPressed = input.wasAnyJustPressed(["Space"]);
      const interactPressed = input.wasAnyJustPressed(["KeyE"]);

      if (interactPressed && this.onGround && this._damagedTimer <= 0) {
        this.triggerInteract();
      }

      // Horizontal movement (locked briefly during damaged recoil)
      if (this._damagedTimer <= 0.25) {
        const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
        if (dir !== 0 && this._interactTimer <= 0) {
          this.facing = dir;
          this.vx += dir * this.moveAccel * dt;
          this.vx = clamp(this.vx, -this.maxSpeed, this.maxSpeed);
        } else {
          const decel = (this.onGround ? this.groundFriction : this.airFriction) * dt;
          if (Math.abs(this.vx) <= decel) {
            this.vx = 0;
          } else {
            this.vx -= Math.sign(this.vx) * decel;
          }
        }
      }

      // Jump
      if (jumpPressed && this.onGround && this._damagedTimer <= 0) {
        this.vy = this.jumpVelocity;
        this.onGround = false;
        this._landingTimer = 0;
        this._interactTimer = 0;
      }

      // Carry player with moving / lift / rotating / conveyor platforms
      if (this.onGround && this._standingPlatform) {
        const sp = this._standingPlatform;
        if (sp.type === "moving" || sp.type === "lift" || sp.type === "rotating") {
          this.x += sp.dx || 0;
          this.y += sp.dy || 0;
        } else if (sp.type === "conveyor") {
          this.x += (sp.conveyorSpeed || 0) * dt;
        }
      }

      // Gravity
      this.vy = Math.min(this.maxFallSpeed, this.vy + this.gravity * dt);

      // Integrate X & prevent horizontal clipping
      this.x += this.vx * dt;
      this.x = clamp(this.x, 12, maxWorldW - this.width - 12);
      if (doors) {
        for (let i = 0; i < doors.length; i += 1) {
          const d = doors[i];
          if (d.openProgress >= 0.85) {
            continue;
          }
          if (this.x + this.width > d.x && this.x < d.x + d.width && this.y + this.height > d.y) {
            if (this.vx > 0) {
              this.x = d.x - this.width;
              this.vx = 0;
            } else if (this.vx < 0) {
              this.x = d.x + d.width;
              this.vx = 0;
            }
          }
        }
      }
      for (let i = 0; i < platforms.length; i += 1) {
        const p = platforms[i];
        if (p.type === "temporary" && p.collapsed) {
          continue;
        }
        const overlapsY = this.y + this.height > p.y + 4 && this.y < p.y + p.height - 4;
        if (!overlapsY) {
          continue;
        }
        if (this.x + this.width > p.x && this.x < p.x + p.width) {
          if (this.vx > 0) {
            this.x = p.x - this.width;
            this.vx = 0;
          } else if (this.vx < 0) {
            this.x = p.x + p.width;
            this.vx = 0;
          }
        }
      }

      // Integrate Y & resolve vertical platform collisions
      const prevBottom = this.y + this.height;
      const prevTop = this.y;
      this.y += this.vy * dt;
      const wasOnGround = this.onGround;
      this.onGround = false;
      this._standingPlatform = null;

      for (let i = 0; i < platforms.length; i += 1) {
        const p = platforms[i];
        if (p.type === "temporary" && p.collapsed) {
          continue;
        }
        const overlapsX = this.x + this.width > p.x && this.x < p.x + p.width;
        if (!overlapsX) {
          continue;
        }
        if (this.vy >= 0 && prevBottom <= p.y + 10 && this.y + this.height >= p.y) {
          this.y = p.y - this.height;
          this.vy = 0;
          this.onGround = true;
          this._standingPlatform = p;
          if (p.type === "temporary") {
            p.triggered = true;
          }
          if (!wasOnGround) {
            this._landingTimer = 0.16;
          }
          break;
        } else if (this.vy < 0 && prevTop >= p.y + p.height - 10 && this.y <= p.y + p.height) {
          this.y = p.y + p.height;
          this.vy = 0;
          break;
        }
      }

      // Magma hazard check (deals 35 damage and respawns at checkpoint)
      if (typeof hazardY === "number" && this.y + this.height >= hazardY) {
        this.health = Math.max(0, this.health - 35);
        this.respawnAtCheckpoint();
      }

      // Resolve animation state
      this._updateState();
    }

    _updateState() {
      if (this._damagedTimer > 0) {
        this.state = PlayerStates.DAMAGED;
      } else if (this._interactTimer > 0) {
        this.state = PlayerStates.INTERACTING;
      } else if (!this.onGround) {
        this.state = this.vy < 0 ? PlayerStates.JUMPING : PlayerStates.FALLING;
      } else if (this._landingTimer > 0) {
        this.state = PlayerStates.LANDING;
      } else if (Math.abs(this.vx) > 14) {
        this.state = PlayerStates.WALKING;
      } else {
        this.state = PlayerStates.IDLE;
      }
    }

    draw(ctx, elapsedTime) {
      const cx = this.x + this.width * 0.5;
      const bottomY = this.y + this.height;

      // Compute procedural pose offsets per state
      let squashX = 1;
      let squashY = 1;
      let bodyBob = 0;
      let legSwing = 0;
      let armSwing = 0;
      let lean = 0;

      switch (this.state) {
        case PlayerStates.IDLE:
          bodyBob = Math.sin(elapsedTime * 3.2) * 1.6;
          break;
        case PlayerStates.WALKING: {
          const stride = elapsedTime * 12;
          legSwing = Math.sin(stride) * 9;
          armSwing = -Math.sin(stride) * 7;
          bodyBob = Math.abs(Math.cos(stride)) * -2.5;
          lean = 0.08;
          break;
        }
        case PlayerStates.JUMPING:
          squashX = 0.92;
          squashY = 1.08;
          legSwing = 5;
          armSwing = -8;
          break;
        case PlayerStates.FALLING:
          squashX = 0.95;
          squashY = 1.05;
          legSwing = -4;
          armSwing = 6;
          break;
        case PlayerStates.LANDING:
          squashX = 1.14;
          squashY = 0.86;
          bodyBob = 4;
          break;
        case PlayerStates.INTERACTING:
          armSwing = 14;
          lean = 0.14;
          break;
        case PlayerStates.DAMAGED:
          lean = -0.22;
          squashX = 1.08;
          squashY = 0.92;
          break;
      }

      // Damaged / invulnerability flicker
      if (
        (this.state === PlayerStates.DAMAGED || this.invulnTimer > 0) &&
        Math.floor(elapsedTime * 22) % 2 === 0
      ) {
        ctx.save();
        ctx.globalAlpha = 0.55;
      } else {
        ctx.save();
      }

      ctx.translate(cx, bottomY);
      ctx.scale(this.facing * squashX, squashY);
      ctx.rotate(lean);

      // 1. Volumetric Helmet Headlamp Cone (drawn behind/around character)
      this._drawHelmetLight(ctx, bodyBob);

      // 2. Back Arm
      ctx.fillStyle = "#3a2c27";
      ctx.fillRect(-5 - armSwing * 0.5, -36 + bodyBob, 8, 17);

      // 3. Legs & Heavy Industrial Boots
      ctx.fillStyle = "#261d1a";
      ctx.fillRect(-9 + legSwing * 0.6, -18, 8, 14);
      ctx.fillRect(1 - legSwing * 0.6, -18, 8, 14);
      ctx.fillStyle = PALETTE.brassDark;
      ctx.fillRect(-10 + legSwing * 0.6, -6, 10, 6);
      ctx.fillRect(0 - legSwing * 0.6, -6, 10, 6);

      // 4. Thermal Backpack Tank
      ctx.fillStyle = "#312622";
      ctx.strokeStyle = PALETTE.brassMid;
      ctx.lineWidth = 1.2;
      ctx.fillRect(-15, -39 + bodyBob, 8, 20);
      ctx.strokeRect(-15, -39 + bodyBob, 8, 20);
      ctx.fillStyle =
        this.state === PlayerStates.DAMAGED ? PALETTE.slagRed : PALETTE.magmaBright;
      ctx.fillRect(-13, -34 + bodyBob, 4, 10);

      // 5. Armored Torso
      ctx.fillStyle = "#483730";
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1.4;
      ctx.fillRect(-8, -40 + bodyBob, 17, 23);
      ctx.strokeRect(-8, -40 + bodyBob, 17, 23);

      // 6. Front Arm (reaches forward when interacting)
      ctx.fillStyle = "#5b453c";
      ctx.fillRect(1 + armSwing * 0.6, -36 + bodyBob, 9, 17);
      if (this.state === PlayerStates.INTERACTING) {
        ctx.fillStyle = PALETTE.magmaCore;
        ctx.beginPath();
        ctx.arc(14 + armSwing * 0.4, -27 + bodyBob, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Brass-Rimmed Industrial Helmet & Glowing Visor
      ctx.fillStyle = "#382b26";
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(1, -48 + bodyBob, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glowing visor slit
      ctx.fillStyle =
        this.state === PlayerStates.DAMAGED ? PALETTE.slagRed : PALETTE.magmaCore;
      ctx.fillRect(3, -51 + bodyBob, 8, 5);

      // Headlamp housing
      ctx.fillStyle = PALETTE.brassMid;
      ctx.fillRect(8, -56 + bodyBob, 5, 5);

      ctx.restore();
    }

    _drawHelmetLight(ctx, bodyBob) {
      const lampX = 12;
      const lampY = -53 + bodyBob;
      const coneLen = 195;
      const coneSpread = 58;

      const grad = ctx.createLinearGradient(lampX, lampY, lampX + coneLen, lampY + 14);
      grad.addColorStop(0, "rgba(255, 214, 130, 0.34)");
      grad.addColorStop(0.5, "rgba(255, 148, 48, 0.12)");
      grad.addColorStop(1, "rgba(255, 106, 26, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(lampX, lampY);
      ctx.lineTo(lampX + coneLen, lampY - coneSpread * 0.65);
      ctx.lineTo(lampX + coneLen, lampY + coneSpread);
      ctx.closePath();
      ctx.fill();
    }
  }

  MC.PlayerStates = PlayerStates;
  MC.Player = Player;
})(window);
