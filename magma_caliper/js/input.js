/**
 * MAGMA CALIPER — Keyboard Input Manager (Phase 3)
 * Tracks held keys and single-frame edge presses for responsive platformer controls.
 * Exports: MagmaCaliper.InputManager
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});

  class InputManager {
    constructor() {
      this._down = new Set();
      this._justPressed = new Set();
      this._attached = false;

      this._boundKeyDown = (e) => this._onKeyDown(e);
      this._boundKeyUp = (e) => this._onKeyUp(e);
      this._boundBlur = () => this.clear();
    }

    attach() {
      if (this._attached) {
        return;
      }
      this._attached = true;
      window.addEventListener("keydown", this._boundKeyDown);
      window.addEventListener("keyup", this._boundKeyUp);
      window.addEventListener("blur", this._boundBlur);
    }

    detach() {
      if (!this._attached) {
        return;
      }
      this._attached = false;
      window.removeEventListener("keydown", this._boundKeyDown);
      window.removeEventListener("keyup", this._boundKeyUp);
      window.removeEventListener("blur", this._boundBlur);
      this.clear();
    }

    clear() {
      this._down.clear();
      this._justPressed.clear();
    }

    isDown(code) {
      return this._down.has(code);
    }

    isAnyDown(codes) {
      for (let i = 0; i < codes.length; i += 1) {
        if (this._down.has(codes[i])) {
          return true;
        }
      }
      return false;
    }

    wasJustPressed(code) {
      return this._justPressed.has(code);
    }

    wasAnyJustPressed(codes) {
      for (let i = 0; i < codes.length; i += 1) {
        if (this._justPressed.has(codes[i])) {
          return true;
        }
      }
      return false;
    }

    endFrame() {
      this._justPressed.clear();
    }

    _onKeyDown(event) {
      const code = event.code;
      if (
        code === "Space" ||
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight"
      ) {
        event.preventDefault();
      }

      if (!this._down.has(code)) {
        this._justPressed.add(code);
      }
      this._down.add(code);
    }

    _onKeyUp(event) {
      this._down.delete(event.code);
    }
  }

  MC.InputManager = InputManager;
})(window);
