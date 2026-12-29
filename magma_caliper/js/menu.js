/**
 * MAGMA CALIPER — Main Menu & Settings UI Controller (Phase 2)
 * Manages Main Menu, Instructions, Settings, Credits panels, and localStorage persistence.
 * Depends on: Utils
 * Exports: MagmaCaliper.MenuManager
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});
  MC.Utils.assertDependencies(["Utils"], "MenuManager");

  const STORAGE_KEY = "magma_caliper_settings_v1";

  const DEFAULT_SETTINGS = Object.freeze({
    showTelemetry: true,
    highDensityEmbers: true,
    masterVolume: 80
  });

  class MenuManager {
    constructor(options) {
      const opts = options || {};
      this._onPlay = typeof opts.onPlay === "function" ? opts.onPlay : () => {};
      this._onReturnToMenu =
        typeof opts.onReturnToMenu === "function" ? opts.onReturnToMenu : () => {};
      this._onSettingsChange =
        typeof opts.onSettingsChange === "function" ? opts.onSettingsChange : () => {};

      this.settings = this._loadSettings();
      this._activePanel = "main";
      this._isVisible = true;

      this._overlay = document.getElementById("menu-overlay");
      this._hudControls = document.getElementById("hud-controls");
      this._panels = {
        main: document.getElementById("panel-main"),
        instructions: document.getElementById("panel-instructions"),
        settings: document.getElementById("panel-settings"),
        credits: document.getElementById("panel-credits")
      };

      this._btnPlay = document.getElementById("btn-play");
      this._btnInstructions = document.getElementById("btn-instructions");
      this._btnSettings = document.getElementById("btn-settings");
      this._btnCredits = document.getElementById("btn-credits");
      this._btnReturnMenu = document.getElementById("btn-return-menu");

      this._toggleTelemetry = document.getElementById("setting-telemetry");
      this._toggleEmbers = document.getElementById("setting-embers");
      this._rangeVolume = document.getElementById("setting-volume");
      this._rangeVolumeVal = document.getElementById("setting-volume-val");
      this._btnSettingsReset = document.getElementById("btn-settings-reset");

      this._boundClickHandlers = [];
      this._bindEvents();
      this._syncSettingsUI();
    }

    showMenu(panelName) {
      this._isVisible = true;
      if (this._overlay) {
        this._overlay.hidden = false;
      }
      if (this._hudControls) {
        this._hudControls.hidden = true;
      }
      this.switchPanel(panelName || "main");
    }

    hideMenu() {
      this._isVisible = false;
      if (this._overlay) {
        this._overlay.hidden = true;
      }
      if (this._hudControls) {
        this._hudControls.hidden = false;
      }
    }

    switchPanel(panelName) {
      const target = this._panels[panelName] ? panelName : "main";
      this._activePanel = target;

      const keys = Object.keys(this._panels);
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        const el = this._panels[key];
        if (el) {
          el.hidden = key !== target;
        }
      }
    }

    handleEscape() {
      if (this._isVisible) {
        if (this._activePanel !== "main") {
          this.switchPanel("main");
          return true;
        }
        return false;
      }
      this._onReturnToMenu();
      return true;
    }

    destroy() {
      for (let i = 0; i < this._boundClickHandlers.length; i += 1) {
        const entry = this._boundClickHandlers[i];
        entry.el.removeEventListener(entry.type, entry.fn);
      }
      this._boundClickHandlers = [];
    }

    _listen(el, type, fn) {
      if (!el) {
        return;
      }
      el.addEventListener(type, fn);
      this._boundClickHandlers.push({ el, type, fn });
    }

    _bindEvents() {
      this._listen(this._btnPlay, "click", () => {
        this._onPlay();
      });

      this._listen(this._btnInstructions, "click", () => {
        this.switchPanel("instructions");
      });

      this._listen(this._btnSettings, "click", () => {
        this.switchPanel("settings");
      });

      this._listen(this._btnCredits, "click", () => {
        this.switchPanel("credits");
      });

      this._listen(this._btnReturnMenu, "click", () => {
        this._onReturnToMenu();
      });

      const backButtons = document.querySelectorAll("[data-back]");
      for (let i = 0; i < backButtons.length; i += 1) {
        const btn = backButtons[i];
        this._listen(btn, "click", () => {
          this.switchPanel(btn.getAttribute("data-back") || "main");
        });
      }

      this._listen(this._toggleTelemetry, "click", () => {
        this.settings.showTelemetry = !this.settings.showTelemetry;
        this._saveAndNotify();
      });

      this._listen(this._toggleEmbers, "click", () => {
        this.settings.highDensityEmbers = !this.settings.highDensityEmbers;
        this._saveAndNotify();
      });

      this._listen(this._rangeVolume, "input", () => {
        const val = Number(this._rangeVolume.value);
        this.settings.masterVolume = MC.Utils.clamp(val, 0, 100);
        this._saveAndNotify();
      });

      this._listen(this._btnSettingsReset, "click", () => {
        this.settings = Object.assign({}, DEFAULT_SETTINGS);
        this._saveAndNotify();
      });
    }

    _saveAndNotify() {
      this._syncSettingsUI();
      this._saveSettings(this.settings);
      this._onSettingsChange(Object.assign({}, this.settings));
    }

    _syncSettingsUI() {
      if (this._toggleTelemetry) {
        this._toggleTelemetry.setAttribute(
          "aria-checked",
          String(this.settings.showTelemetry)
        );
        this._toggleTelemetry.textContent = this.settings.showTelemetry ? "ON" : "OFF";
      }

      if (this._toggleEmbers) {
        this._toggleEmbers.setAttribute(
          "aria-checked",
          String(this.settings.highDensityEmbers)
        );
        this._toggleEmbers.textContent = this.settings.highDensityEmbers ? "ON" : "OFF";
      }

      if (this._rangeVolume) {
        this._rangeVolume.value = String(this.settings.masterVolume);
      }

      if (this._rangeVolumeVal) {
        this._rangeVolumeVal.textContent = this.settings.masterVolume + "%";
      }
    }

    _loadSettings() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          return Object.assign({}, DEFAULT_SETTINGS);
        }
        const parsed = JSON.parse(raw);
        return {
          showTelemetry:
            typeof parsed.showTelemetry === "boolean"
              ? parsed.showTelemetry
              : DEFAULT_SETTINGS.showTelemetry,
          highDensityEmbers:
            typeof parsed.highDensityEmbers === "boolean"
              ? parsed.highDensityEmbers
              : DEFAULT_SETTINGS.highDensityEmbers,
          masterVolume: MC.Utils.isFiniteNumber(parsed.masterVolume)
            ? MC.Utils.clamp(parsed.masterVolume, 0, 100)
            : DEFAULT_SETTINGS.masterVolume
        };
      } catch (_err) {
        return Object.assign({}, DEFAULT_SETTINGS);
      }
    }

    _saveSettings(settings) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch (_err) {
        // Ignore storage restrictions (e.g. private browsing)
      }
    }
  }

  MC.MenuManager = MenuManager;
})(window);
