/**
 * MAGMA CALIPER — Game Coordinator (Phase 1 Foundation + Phase 2 Main Menu)
 * Wires Config, Events, StateManager, Viewport, Renderer, Engine, and MenuManager.
 * Depends on: Config, Utils, EventBus, GameStates, StateManager, Viewport, Renderer, Engine, MenuManager
 * Exports: MagmaCaliper.Game
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});
  MC.Utils.assertDependencies(
    [
      "Config",
      "Utils",
      "EventBus",
      "GameStates",
      "StateManager",
      "Viewport",
      "Renderer",
      "Engine",
      "SoundEngine",
      "InputManager",
      "Player",
      "Level1",
      "Level2",
      "VernierCaliperUI",
      "MenuManager"
    ],
    "Game"
  );

  const { Config, Utils, EventBus, GameStates, StateManager, Viewport, Renderer, Engine, SoundEngine, InputManager, Player, Level1, Level2, VernierCaliperUI, MenuManager } = MC;
  const { WORLD, PALETTE, LEVELS, AMBIENCE, TITLE, VERSION, PHASE } = Config;

  class Game {
    constructor(canvas, container, onFatalError) {
      if (!(canvas instanceof HTMLCanvasElement)) {
        throw new TypeError("Game requires a valid canvas element.");
      }
      if (!(container instanceof HTMLElement)) {
        throw new TypeError("Game requires a valid container element.");
      }

      this.canvas = canvas;
      this.container = container;
      this._onFatalError = typeof onFatalError === "function" ? onFatalError : null;

      this.events = new EventBus();
      this.state = new StateManager(this.events, GameStates.BOOT);
      this.viewport = new Viewport(canvas, container, this.events);
      this.renderer = new Renderer(canvas, this.viewport);
      this.audio = new SoundEngine(this.menu.settings.masterVolume);
      this.input = new InputManager();
      this._level1 = new Level1();
      this._level2 = new Level2();
      this.level = this._level1;
      this.caliper = new VernierCaliperUI(this.viewport);
      this.player = new Player(this.level.spawn.x, this.level.spawn.y);
      this.cameraX = 0;
      this.score = 0;
      this._particles = [];

      this.menu = new MenuManager({
        onPlay: () => this.startGame(),
        onReturnToMenu: () => this.returnToMenu(),
        onSettingsChange: (settings) => this._applySettings(settings)
      });

      this.showTelemetry = this.menu.settings.showTelemetry;
      this.highDensityEmbers = this.menu.settings.highDensityEmbers;
      this._rng = Utils.createSeededRng(20261229);
      this._embers = [];
      this._pillars = [];
      this._dialAngle = 0;
      this._innerRingAngle = 0;
      this._caliperPulse = 0;
      this._statusNotice = "";
      this._statusNoticeTimer = 0;

      this._initSceneData();
      this._registerRenderLayers();
      this.renderer.setLayerVisibility("telemetry", this.showTelemetry);

      this.engine = new Engine({
        isSimulationPaused: () => this.state.is(GameStates.PAUSED),
        onFixedUpdate: (fixedDt, elapsed) => this._fixedUpdate(fixedDt, elapsed),
        onUpdate: (dt, elapsed) => this._update(dt, elapsed),
        onRender: (frameContext) => this._render(frameContext),
        onVisibilityPause: () => this._handleVisibilityPause(),
        onError: (err) => this._handleFatalError(err)
      });

      this._boundKeyDown = (event) => this._handleKeyDown(event);
      this._boundPointerDown = (e) => this.caliper.handlePointerDown(e.clientX, e.clientY);
      this._boundPointerMove = (e) => this.caliper.handlePointerMove(e.clientX, e.clientY);
      this._boundPointerUp = () => this.caliper.handlePointerUp();

      this._btnFullscreen = document.getElementById("btn-fullscreen");
      if (this._btnFullscreen) {
        this._btnFullscreen.addEventListener("click", () => {
          this.toggleFullscreen();
        });
      }

      this._completeOverlay = document.getElementById("level-complete-overlay");
      this._completeKicker = document.getElementById("complete-kicker");
      this._completeTitle = document.getElementById("complete-title");
      this._completeSummary = document.getElementById("complete-summary");
      this._completeAchievements = document.getElementById("complete-achievements");
      this._btnNextLevel = document.getElementById("btn-next-level");
      this._btnPlayAgain = document.getElementById("btn-play-again");
      this._btnCompleteMenu = document.getElementById("btn-complete-menu");
      if (this._btnNextLevel) {
        this._btnNextLevel.addEventListener("click", () => {
          if (this._completeOverlay) {
            this._completeOverlay.hidden = true;
          }
          this.startLevel(2);
        });
      }
      if (this._btnPlayAgain) {
        this._btnPlayAgain.addEventListener("click", () => {
          if (this._completeOverlay) {
            this._completeOverlay.hidden = true;
          }
          this.startLevel(1);
        });
      }
      if (this._btnCompleteMenu) {
        this._btnCompleteMenu.addEventListener("click", () => {
          if (this._completeOverlay) {
            this._completeOverlay.hidden = true;
          }
          this.returnToMenu();
        });
      }
      this._unsubscribeResize = this.events.on("viewport:resize", (metrics) => {
        this._setNotice("VIEWPORT " + metrics.displayWidth + "x" + metrics.displayHeight + " @" + metrics.dpr.toFixed(2) + "x");
      });
    }

    init() {
      this.viewport.attach();
      this.input.attach();
      window.addEventListener("keydown", this._boundKeyDown);
      this.canvas.addEventListener("pointerdown", this._boundPointerDown);
      window.addEventListener("pointermove", this._boundPointerMove);
      window.addEventListener("pointerup", this._boundPointerUp);

      this.state.transitionTo(GameStates.MENU);
      this.menu.showMenu("main");
      this.engine.start();
    }

    startGame() {
      this.startLevel(1);
    }

    startLevel(levelId) {
      this.level = levelId === 2 ? this._level2 : this._level1;
      if (this.state.is(GameStates.MENU) || this.state.is(GameStates.READY) || this.state.is(GameStates.LEVEL_COMPLETE)) {
        this.level.resetPlatforms();
        this.caliper.reset(this.level.id === 2);
        this._particles = [];
        this.score = 0;
        this.player.reset(this.level.spawn.x, this.level.spawn.y);
        this.cameraX = 0;
        this.state.transitionTo(GameStates.RUNNING, { reason: "play" });
        this.menu.hideMenu();
        this.audio.startAmbience();
        this._setNotice("L-0" + this.level.id + ": " + this.level.name);
      }
    }

    toggleFullscreen() {
      const rootEl = document.getElementById("app-root") || document.documentElement;
      if (!document.fullscreenElement) {
        if (rootEl.requestFullscreen) {
          rootEl.requestFullscreen().catch(() => {});
        }
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }

    returnToMenu() {
      if (this.state.is(GameStates.RUNNING) || this.state.is(GameStates.PAUSED) || this.state.is(GameStates.LEVEL_COMPLETE)) {
        this.audio.stopAmbience();
        this.state.transitionTo(GameStates.MENU, { reason: "menu" });
        this.menu.showMenu("main");
      }
    }

    destroy() {
      this.engine.stop();
      this.viewport.detach();
      this.input.detach();
      this.menu.destroy();
      window.removeEventListener("keydown", this._boundKeyDown);
      this.canvas.removeEventListener("pointerdown", this._boundPointerDown);
      window.removeEventListener("pointermove", this._boundPointerMove);
      window.removeEventListener("pointerup", this._boundPointerUp);
      if (this._unsubscribeResize) {
        this._unsubscribeResize();
        this._unsubscribeResize = null;
      }
      this.events.clear();
    }

    togglePause() {
      if (this.state.is(GameStates.RUNNING)) {
        this.state.transitionTo(GameStates.PAUSED, { reason: "user" });
        this._setNotice("SIMULATION PAUSED");
      } else if (this.state.is(GameStates.PAUSED)) {
        this.state.transitionTo(GameStates.RUNNING, { reason: "user" });
        this._setNotice("SIMULATION RESUMED");
      }
    }

    toggleTelemetry() {
      this.showTelemetry = !this.showTelemetry;
      this.renderer.setLayerVisibility("telemetry", this.showTelemetry);
    }

    resetScene() {
      this._rng = Utils.createSeededRng(20261229);
      this._initSceneData();
      this._dialAngle = 0;
      this._innerRingAngle = 0;
      this._caliperPulse = 0;
      this.engine.resetClock();
      if (this.state.is(GameStates.PAUSED)) {
        this.state.transitionTo(GameStates.RUNNING, { reason: "reset" });
      }
      this._setNotice("FOUNDATION CLOCK RESET");
    }

    _applySettings(settings) {
      this.showTelemetry = Boolean(settings.showTelemetry);
      this.renderer.setLayerVisibility("telemetry", this.showTelemetry);
      if (this.audio) {
        this.audio.setVolume(settings.masterVolume);
      }

      const nextEmberDensity = Boolean(settings.highDensityEmbers);
      if (nextEmberDensity !== this.highDensityEmbers) {
        this.highDensityEmbers = nextEmberDensity;
        this._initSceneData();
      }
    }

    _setNotice(text) {
      this._statusNotice = text;
      this._statusNoticeTimer = 2.0;
    }

    _handleVisibilityPause() {
      if (this.state.is(GameStates.RUNNING)) {
        this.state.transitionTo(GameStates.PAUSED, { reason: "tab-hidden" });
        this._setNotice("PAUSED (TAB INACTIVE)");
      }
    }

    _handleKeyDown(event) {
      if (this.caliper && this.caliper.isOpen) {
        if (this.caliper.handleKeyDown(event)) {
          return;
        }
      }
      const key = event.key;

      if (key === "Escape") {
        if (this.menu.handleEscape()) {
          event.preventDefault();
        }
        return;
      }

      // Only handle gameplay/engine hotkeys when not on the main menu
      if (this.state.is(GameStates.MENU)) {
        return;
      }

      if (key === "p" || key === "P") {
        event.preventDefault();
        this.togglePause();
      } else if (key === "d" || key === "D") {
        this.toggleTelemetry();
      } else if (key === "r" || key === "R") {
        this.resetScene();
      }
    }

    _handleFatalError(err) {
      console.error("[MAGMA CALIPER] Fatal error:", err);
      try {
        if (this.state.canTransitionTo(GameStates.ERROR)) {
          this.state.transitionTo(GameStates.ERROR, { error: err });
        }
      } catch (stateErr) {
        console.error("[MAGMA CALIPER] State transition error:", stateErr);
      }

      if (this._onFatalError) {
        this._onFatalError(err);
      }
    }

    _initSceneData() {
      const count = this.highDensityEmbers
        ? AMBIENCE.EMBER_COUNT
        : Math.floor(AMBIENCE.EMBER_COUNT * 0.4);
      this._embers = [];
      for (let i = 0; i < count; i += 1) {
        this._embers.push(this._createEmber(true));
      }

      this._pillars = [
        { x: 34, width: 78, depth: 0.45, hasPipe: true },
        { x: 178, width: 46, depth: 0.25, hasPipe: false },
        { x: 1056, width: 46, depth: 0.25, hasPipe: false },
        { x: 1168, width: 78, depth: 0.45, hasPipe: true }
      ];
    }

    _createEmber(randomY) {
      return {
        x: this._rng() * WORLD.WIDTH,
        y: randomY ? this._rng() * WORLD.HEIGHT : WORLD.HEIGHT - 36 + this._rng() * 30,
        radius: 1.2 + this._rng() * 2.8,
        speedY: 26 + this._rng() * 58,
        driftAmp: 10 + this._rng() * 24,
        driftFreq: 0.8 + this._rng() * 1.9,
        phase: this._rng() * Math.PI * 2,
        alpha: 0.35 + this._rng() * 0.65,
        hueMix: this._rng()
      };
    }

    _fixedUpdate(fixedDt, elapsed) {
      this._dialAngle = (this._dialAngle + fixedDt * 0.16) % (Math.PI * 2);
      this._innerRingAngle = (this._innerRingAngle - fixedDt * 0.28) % (Math.PI * 2);
      this._caliperPulse = Math.sin(elapsed * 1.45);

      if (this.state.is(GameStates.RUNNING) && !this.caliper.isOpen) {
        this.level.updateFixed(fixedDt, elapsed);
        this.level.updateHazards(fixedDt, elapsed, this.player);
        if (this.input.wasAnyJustPressed(["KeyE"])) {
          if (this.level.tryEnterExitPortal(this.player)) {
            this.audio.playCheckpointActivate();
            this.state.transitionTo(GameStates.LEVEL_COMPLETE);
            const isFinal = this.level.id === 2;
            const acc = this.caliper.inspectedCount > 0 ? Math.round((this.caliper.correctCount / this.caliper.inspectedCount) * 100) : 100;
            if (this._completeKicker) {
              this._completeKicker.textContent = isFinal ? "MISSION ACCOMPLISHED" : "SECTOR CLEARED";
            }
            if (this._completeTitle) {
              this._completeTitle.textContent = isFinal ? "VICTORY" : "LEVEL 1 COMPLETE";
            }
            if (this._completeSummary) {
              this._completeSummary.textContent =
                this.level.name + " CLEARED • SCORE: " + this.score + " • ACCURACY: " + acc + "%";
            }
            if (this._completeAchievements) {
              if (isFinal) {
                const badges = ["REACTOR SAVIOR"];
                if (acc === 100) {
                  badges.push("PRECISION ENGINEER");
                }
                if (this.level.getTokenStats().collected >= this.level.getTokenStats().total) {
                  badges.push("MASTER COLLECTOR");
                }
                this._completeAchievements.textContent = "ACHIEVEMENTS: " + badges.join(" • ");
                this._completeAchievements.hidden = false;
              } else {
                this._completeAchievements.hidden = true;
              }
            }
            if (this._btnNextLevel) {
              this._btnNextLevel.hidden = isFinal;
            }
            if (this._btnPlayAgain) {
              this._btnPlayAgain.hidden = !isFinal;
            }
            if (this._completeOverlay) {
              this._completeOverlay.hidden = false;
            }
            return;
          }
          const nearStation = this.level.tryCalibrateNear(this.player);
          if (nearStation) {
            this.audio.playCheckpointActivate();
            this.caliper.open(nearStation);
            this._setNotice("CALIBRATION BENCH " + nearStation.id);
          } else {
            const msg = this.level.tryInteractNear(this.player, this._particles, this.audio, this.caliper);
            if (msg) {
              this.audio.playMachineryClank();
              this._setNotice(msg);
            }
          }
        }
        const gained = this.level.collectTokensNear(this.player, this._particles, this.audio);
        if (typeof gained === "number" && gained > 0) {
          this.score += gained;
        }
        this.player.updateFixed(fixedDt, this.input, this.level.platforms, this.level.hazardY, this.level.width, this.level.doors);
        const targetCamX = Utils.clamp(
          this.player.x - WORLD.WIDTH * 0.38,
          0,
          this.level.width - WORLD.WIDTH
        );
        this.cameraX = Utils.lerp(this.cameraX, targetCamX, Math.min(1, fixedDt * 7.5));
        this.input.endFrame();
      }
    }

    _update(dt, elapsed) {
      for (let i = 0; i < this._embers.length; i += 1) {
        const ember = this._embers[i];
        ember.y -= ember.speedY * dt;
        ember.x += Math.sin(elapsed * ember.driftFreq + ember.phase) * ember.driftAmp * dt;

        if (ember.y < -12) {
          this._embers[i] = this._createEmber(false);
        } else if (ember.x < -10) {
          ember.x = WORLD.WIDTH + 10;
        } else if (ember.x > WORLD.WIDTH + 10) {
          ember.x = -10;
        }
      }

      for (let i = this._particles.length - 1; i >= 0; i -= 1) {
        const pt = this._particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) {
          this._particles.splice(i, 1);
        }
      }

      if (this._statusNoticeTimer > 0) {
        this._statusNoticeTimer = Math.max(0, this._statusNoticeTimer - dt);
      }
    }

    _render(frameContext) {
      this.renderer.renderFrame(frameContext);
    }

    _registerRenderLayers() {
      this.renderer.registerLayer("background", 10, (ctx, frame) => {
        this._drawBackground(ctx, frame);
      });

      this.renderer.registerLayer("grid", 20, (ctx) => {
        this._drawCalibrationGrid(ctx);
      });

      this.renderer.registerLayer("architecture", 30, (ctx, frame) => {
        this.level.drawParallax(ctx, this.cameraX, frame.elapsedTime);
        this.level.drawWorld(ctx, this.cameraX, frame.elapsedTime, this.renderer, this.player);
        this.level.drawHazards(ctx, this.cameraX, frame.elapsedTime);
      });

      this.renderer.registerLayer("caliper", 40, (ctx, frame) => {
        if (this.state.is(GameStates.MENU)) {
          this._drawCaliperInstrument(ctx, frame);
        } else {
          this.renderer.drawVignette(ctx, WORLD.WIDTH, WORLD.HEIGHT, 0.52);
        }
      });

      this.renderer.registerLayer("magma", 50, (ctx, frame) => {
        this.level.drawMagma(ctx, this.cameraX, frame.elapsedTime);
      });

      this.renderer.registerLayer("player", 55, (ctx, frame) => {
        if (!this.state.is(GameStates.MENU)) {
          ctx.save();
          ctx.translate(-this.cameraX, 0);
          this.player.draw(ctx, frame.elapsedTime);
          for (let i = 0; i < this._particles.length; i += 1) {
            const pt = this._particles[i];
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      });

      this.renderer.registerLayer("embers", 60, (ctx, frame) => {
        this._drawEmbers(ctx, frame);
      });

      this.renderer.registerLayer("ui", 70, (ctx, frame) => {
        if (!this.state.is(GameStates.MENU)) {
          this._drawInGameOverlay(ctx, frame);
          this.caliper.draw(ctx);
        }
      });

      this.renderer.registerLayer("telemetry", 80, (ctx, frame, metrics) => {
        if (!this.state.is(GameStates.MENU)) {
          this._drawTelemetry(ctx, frame, metrics);
        }
      });
    }

    _drawBackground(ctx, frame) {
      const w = WORLD.WIDTH;
      const h = WORLD.HEIGHT;

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, PALETTE.obsidian);
      bg.addColorStop(0.52, PALETTE.basaltDeep);
      bg.addColorStop(0.84, "#24110b");
      bg.addColorStop(1, "#3b1509");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const glowPulse = 0.24 + Math.sin(frame.elapsedTime * 1.8) * 0.04;
      const uplight = ctx.createRadialGradient(w * 0.5, h * 0.96, 40, w * 0.5, h * 0.88, 620);
      uplight.addColorStop(0, "rgba(255, 118, 28, " + glowPulse.toFixed(3) + ")");
      uplight.addColorStop(0.45, "rgba(182, 48, 12, 0.14)");
      uplight.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = uplight;
      ctx.fillRect(0, 0, w, h);
    }

    _drawCalibrationGrid(ctx) {
      const step = AMBIENCE.GRID_SPACING;
      ctx.strokeStyle = "rgba(223, 168, 85, 0.05)";
      ctx.lineWidth = 1;

      ctx.beginPath();
      for (let x = step; x < WORLD.WIDTH; x += step) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, WORLD.HEIGHT);
      }
      for (let y = step; y < WORLD.HEIGHT; y += step) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(WORLD.WIDTH, y + 0.5);
      }
      ctx.stroke();

      ctx.strokeStyle = "rgba(223, 168, 85, 0.11)";
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(WORLD.WIDTH * 0.5, 0);
      ctx.lineTo(WORLD.WIDTH * 0.5, WORLD.HEIGHT);
      ctx.moveTo(0, WORLD.HEIGHT * 0.45);
      ctx.lineTo(WORLD.WIDTH, WORLD.HEIGHT * 0.45);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    _drawArchitecture(ctx, frame) {
      const w = WORLD.WIDTH;
      const h = WORLD.HEIGHT;
      const breathe = Math.sin(frame.elapsedTime * 0.6) * 2;

      this.renderer.drawRivetedBeam(ctx, 0, 0, w, 34, {
        fillTop: "#27201e",
        fillBottom: "#14100f",
        edge: "#473730",
        rivetSpacing: 64
      });

      for (let i = 0; i < this._pillars.length; i += 1) {
        const p = this._pillars[i];
        const shade = p.depth > 0.35 ? "#1b1514" : "#15100f";
        this.renderer.drawRivetedBeam(ctx, p.x, 34, p.width, h - 84, {
          fillTop: shade,
          fillBottom: "#0e0a09",
          edge: p.depth > 0.35 ? "#4a3931" : "#2f2420",
          rivetSpacing: 72
        });

        if (p.hasPipe) {
          const pipeX = p.x < w * 0.5 ? p.x + p.width + 14 : p.x - 32;
          ctx.fillStyle = "#2b201c";
          ctx.fillRect(pipeX, 34, 18, h - 84);
          ctx.fillStyle = "rgba(255, 112, 34, 0.22)";
          ctx.fillRect(pipeX + 6, 34, 6, h - 84);

          const valveY = 230 + (i === 0 ? breathe : -breathe);
          ctx.fillStyle = PALETTE.brassDark;
          ctx.fillRect(pipeX - 4, valveY, 26, 12);
          ctx.strokeStyle = PALETTE.brassBright;
          ctx.lineWidth = 1;
          ctx.strokeRect(pipeX - 4, valveY, 26, 12);
        }
      }

      ctx.strokeStyle = "#332722";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(112, 34);
      ctx.lineTo(290, 148);
      ctx.moveTo(w - 112, 34);
      ctx.lineTo(w - 290, 148);
      ctx.stroke();

      for (let i = 0; i < this._platforms.length; i += 1) {
        const plat = this._platforms[i];
        this.renderer.drawRivetedBeam(ctx, plat.x, plat.y, plat.width, plat.height, { rivetSpacing: 46 });
      }
    }

    _drawCaliperInstrument(ctx) {
      const cx = WORLD.WIDTH * 0.5;
      const cy = WORLD.HEIGHT * 0.45;
      const radius = AMBIENCE.CALIPER_RADIUS;

      ctx.save();
      ctx.translate(cx, cy);

      const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, radius * 1.45);
      aura.addColorStop(0, "rgba(255, 134, 34, 0.20)");
      aura.addColorStop(0.55, "rgba(182, 52, 14, 0.08)");
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.rotate(this._dialAngle);
      ctx.strokeStyle = "rgba(223, 168, 85, 0.48)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 36; i += 1) {
        const angle = (i / 36) * Math.PI * 2;
        const major = i % 3 === 0;
        const r0 = radius - (major ? 14 : 7);
        const r1 = radius + (major ? 4 : 0);
        ctx.strokeStyle = major ? "rgba(223, 168, 85, 0.78)" : "rgba(166, 112, 50, 0.42)";
        ctx.lineWidth = major ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * r0, Math.sin(angle) * r0);
        ctx.lineTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.rotate(this._innerRingAngle);
      ctx.strokeStyle = "rgba(255, 122, 34, 0.56)";
      ctx.lineWidth = 3;
      for (let s = 0; s < 3; s += 1) {
        const start = (s * Math.PI * 2) / 3 + 0.18;
        ctx.beginPath();
        ctx.arc(0, 0, radius - 34, start, start + 1.45);
        ctx.stroke();
      }
      ctx.restore();

      const jawOffset = 286 + this._caliperPulse * 14;
      ctx.fillStyle = "#2c2320";
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.moveTo(-jawOffset - 46, -42);
      ctx.lineTo(-jawOffset, -42);
      ctx.lineTo(-jawOffset, 18);
      ctx.lineTo(-jawOffset - 16, 36);
      ctx.lineTo(-jawOffset - 46, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(jawOffset + 46, -42);
      ctx.lineTo(jawOffset, -42);
      ctx.lineTo(jawOffset, 18);
      ctx.lineTo(jawOffset + 16, 36);
      ctx.lineTo(jawOffset + 46, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = PALETTE.magmaBright;
      ctx.fillRect(-jawOffset - 4, -28, 4, 34);
      ctx.fillRect(jawOffset, -28, 4, 34);

      ctx.restore();
      this.renderer.drawVignette(ctx, WORLD.WIDTH, WORLD.HEIGHT, 0.56);
    }

    _drawMagmaTrough(ctx, frame) {
      const w = WORLD.WIDTH;
      const h = WORLD.HEIGHT;
      const baseY = h - 46;
      const t = frame.elapsedTime;

      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 32) {
        const wave =
          Math.sin(x * 0.015 + t * 2.1) * 4 +
          Math.cos(x * 0.032 - t * 1.4) * 2.2;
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

      ctx.fillStyle = "rgba(38, 14, 9, 0.72)";
      for (let i = 0; i < 6; i += 1) {
        const cx = ((i * 238 + t * (14 + (i % 3) * 5)) % (w + 180)) - 90;
        const cw = 68 + (i % 3) * 28;
        ctx.beginPath();
        ctx.ellipse(cx, baseY + 12 + (i % 2) * 5, cw * 0.5, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawEmbers(ctx, frame) {
      const t = frame.elapsedTime;
      for (let i = 0; i < this._embers.length; i += 1) {
        const e = this._embers[i];
        const flicker = 0.75 + Math.sin(t * 6 + e.phase) * 0.25;
        const alpha = e.alpha * flicker;

        ctx.fillStyle =
          e.hueMix > 0.5
            ? "rgba(255, 200, 92, " + alpha.toFixed(3) + ")"
            : "rgba(255, 102, 26, " + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    _drawInGameOverlay(ctx, frame) {
      const cx = WORLD.WIDTH * 0.5;
      const cy = WORLD.HEIGHT * 0.45;

      // Health Bar HUD
      const hpX = WORLD.WIDTH * 0.5 - 120;
      const hpY = 18;
      const hpW = 240;
      const hpH = 14;
      const hpPct = Utils.clamp(this.player.health / this.player.maxHealth, 0, 1);
      ctx.fillStyle = "rgba(15, 10, 8, 0.85)";
      ctx.fillRect(hpX, hpY, hpW, hpH);
      ctx.fillStyle = hpPct > 0.35 ? PALETTE.magmaBright : PALETTE.slagRed;
      ctx.fillRect(hpX + 2, hpY + 2, (hpW - 4) * hpPct, hpH - 4);
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 1;
      ctx.strokeRect(hpX, hpY, hpW, hpH);

      // Token & Score HUD
      const tokStats = this.level.getTokenStats();
      ctx.textAlign = "left";
      ctx.font = '700 13px "Consolas", monospace';
      ctx.fillStyle = PALETTE.magmaCore;
      ctx.fillText("TOKENS: " + tokStats.collected + " / " + tokStats.total + "   •   SCORE: " + this.score, hpX + hpW + 18, hpY + 8);

      // Objectives HUD (top-right below MENU button)
      const obj = this.level.getObjectives(this.caliper);
      const ox = WORLD.WIDTH - 246;
      const oy = 56;
      const oh = 36 + obj.items.length * 16;
      this.renderer.drawPanel(ctx, ox, oy, 224, oh, 5, PALETTE.telemetryBg, PALETTE.telemetryBorder);
      ctx.textAlign = "left";
      ctx.font = '700 11px "Consolas", monospace';
      ctx.fillStyle = PALETTE.brassBright;
      ctx.fillText("OBJECTIVES", ox + 12, oy + 16);
      for (let i = 0; i < obj.items.length; i += 1) {
        const it = obj.items[i];
        ctx.fillStyle = it.done ? PALETTE.statusOk : PALETTE.textSecondary;
        ctx.fillText((it.done ? "[✓] " : "[ ] ") + it.label, ox + 12, oy + 34 + i * 16);
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = '700 13px "Consolas", "Cascadia Mono", monospace';
      ctx.fillStyle = PALETTE.brassBright;
      ctx.fillText("PHASE 02  •  FOUNDRY SESSION ACTIVE", cx, cy - 68);

      ctx.fillStyle = "rgba(14, 9, 8, 0.42)";
      ctx.fillRect(cx - 266, cy - 48, 532, 102);

      ctx.save();
      ctx.shadowColor = "rgba(255, 92, 18, 0.55)";
      ctx.shadowBlur = 24;
      ctx.font = '800 58px "Segoe UI", "Trebuchet MS", sans-serif';
      ctx.fillStyle = PALETTE.textPrimary;
      ctx.fillText(TITLE, cx, cy - 12);
      ctx.restore();

      ctx.font = '600 15px "Consolas", "Cascadia Mono", monospace';
      ctx.fillStyle = PALETTE.textSecondary;
      ctx.fillText("VOLCANIC INDUSTRIAL PLATFORMER  •  v" + VERSION, cx, cy + 36);

      const plaqueW = 304;
      const plaqueH = 54;
      const gap = 28;
      const startX = cx - plaqueW - gap * 0.5;
      const plaqueY = WORLD.HEIGHT - 178;

      for (let i = 0; i < LEVELS.length; i += 1) {
        const level = LEVELS[i];
        const px = startX + i * (plaqueW + gap);
        this.renderer.drawPanel(
          ctx,
          px,
          plaqueY,
          plaqueW,
          plaqueH,
          6,
          "rgba(20, 14, 12, 0.82)",
          "rgba(223, 168, 85, 0.38)"
        );

        ctx.textAlign = "left";
        ctx.font = '700 11px "Consolas", monospace';
        ctx.fillStyle = PALETTE.magmaBright;
        ctx.fillText(level.code + "  •  PLANNED", px + 14, plaqueY + 19);

        ctx.font = '700 13px "Segoe UI", "Trebuchet MS", sans-serif';
        ctx.fillStyle = PALETTE.textPrimary;
        ctx.fillText(level.name, px + 14, plaqueY + 37);
      }

      ctx.textAlign = "center";
      ctx.font = '600 12px "Consolas", monospace';
      ctx.fillStyle = PALETTE.textMuted;
      ctx.fillText("[A/D / ARROWS] MOVE   •   [SPACE] JUMP   •   [E] INTERACT   •   [P] PAUSE   •   [ESC] MENU", cx, WORLD.HEIGHT - 96);

      if (frame.paused) {
        this.renderer.drawPanel(
          ctx,
          cx - 110,
          cy + 70,
          220,
          36,
          4,
          "rgba(42, 24, 10, 0.9)",
          PALETTE.statusPaused
        );
        ctx.font = '700 14px "Consolas", monospace';
        ctx.fillStyle = PALETTE.statusPaused;
        ctx.fillText("PAUSED", cx, cy + 88);
      }

      if (this._statusNoticeTimer > 0 && this._statusNotice) {
        const alpha = Utils.clamp(this._statusNoticeTimer, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 12px "Consolas", monospace';
        ctx.fillStyle = PALETTE.brassBright;
        ctx.fillText(this._statusNotice, cx, 64);
        ctx.restore();
      }
    }

    _drawTelemetry(ctx, frame, metrics) {
      const panelX = 24;
      const panelY = 48;
      const panelW = 284;
      const panelH = 148;
      const tel = frame.telemetry;

      this.renderer.drawPanel(
        ctx,
        panelX,
        panelY,
        panelW,
        panelH,
        5,
        PALETTE.telemetryBg,
        PALETTE.telemetryBorder
      );

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = '700 11px "Consolas", monospace';
      ctx.fillStyle = PALETTE.brassBright;
      ctx.fillText("ENGINE TELEMETRY  [PHASE " + String(PHASE).padStart(2, "0") + "]", panelX + 12, panelY + 10);

      const stateColor = this.state.is(GameStates.PAUSED)
        ? PALETTE.statusPaused
        : this.state.is(GameStates.ERROR)
          ? PALETTE.statusError
          : PALETTE.statusOk;

      const rows = [
        ["STATE", this.state.current, stateColor],
        ["FPS", Utils.formatNumber(tel.fps, 1), PALETTE.textPrimary],
        ["FRAME DT", Utils.formatMs(tel.deltaTime) + " (raw " + Utils.formatMs(tel.rawDeltaTime) + ")", PALETTE.textPrimary],
        ["FIXED STEP", Utils.formatMs(tel.fixedStep) + " x" + tel.fixedStepsLastFrame, PALETTE.textSecondary],
        ["ELAPSED", Utils.formatNumber(tel.elapsedTime, 2) + " s", PALETTE.textSecondary],
        ["WORLD / CSS", metrics.logicalWidth + "x" + metrics.logicalHeight + " -> " + metrics.displayWidth + "x" + metrics.displayHeight, PALETTE.textSecondary],
        ["BUFFER / DPR", metrics.pixelWidth + "x" + metrics.pixelHeight + " @" + Utils.formatNumber(metrics.dpr, 2) + "x", PALETTE.textSecondary]
      ];

      ctx.font = '600 11px "Consolas", monospace';
      for (let i = 0; i < rows.length; i += 1) {
        const y = panelY + 30 + i * 16;
        ctx.fillStyle = PALETTE.textMuted;
        ctx.fillText(rows[i][0], panelX + 12, y);
        ctx.fillStyle = rows[i][2];
        ctx.fillText(rows[i][1], panelX + 106, y);
      }
    }
  }

  MC.Game = Game;
})(window);

