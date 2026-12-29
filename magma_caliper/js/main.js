/**
 * MAGMA CALIPER — Application Bootstrap Entry Point
 * Initializes the game on DOMContentLoaded with dependency verification and error recovery UI.
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});

  function showFatalOverlay(err) {
    const overlay = document.getElementById("error-overlay");
    const messageEl = document.getElementById("error-message");
    const reloadBtn = document.getElementById("error-reload-btn");

    const text =
      err && typeof err.message === "string" && err.message.length > 0
        ? err.message
        : String(err || "Unknown initialization error.");

    if (messageEl) {
      messageEl.textContent = text;
    }
    if (overlay) {
      overlay.hidden = false;
    }
    if (reloadBtn && !reloadBtn.dataset.bound) {
      reloadBtn.dataset.bound = "true";
      reloadBtn.addEventListener("click", function () {
        window.location.reload();
      });
    }
  }

  function bootstrap() {
    try {
      const canvas = document.getElementById("game-canvas");
      const container = document.getElementById("canvas-shell");

      if (!canvas || !container) {
        throw new Error("Required canvas or container element was not found in index.html.");
      }

      if (!MC.Utils || !MC.Game) {
        throw new Error("Core MAGMA CALIPER modules failed to load.");
      }

      MC.Utils.assertDependencies(
        ["Config", "Utils", "EventBus", "GameStates", "StateManager", "Viewport", "Renderer", "Engine", "SoundEngine", "InputManager", "Player", "Level1", "Level2", "VernierCaliperUI", "MenuManager", "Game"],
        "Bootstrap"
      );

      if (MC.instance && typeof MC.instance.destroy === "function") {
        MC.instance.destroy();
      }

      const game = new MC.Game(canvas, container, showFatalOverlay);
      MC.instance = game;
      game.init();
    } catch (err) {
      console.error("[MAGMA CALIPER] Bootstrap failed:", err);
      showFatalOverlay(err);
    }
  }

  window.addEventListener("error", function (event) {
    if (!MC.instance) {
      showFatalOverlay(event.error || event.message);
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
  } else {
    bootstrap();
  }
})(window);

