/**
 * MAGMA CALIPER — State Machine Module
 * Manages validated game lifecycle states and notifies listeners on transitions.
 * Depends on: Utils
 * Exports: MagmaCaliper.GameStates, MagmaCaliper.StateManager
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});
  if (!MC.Utils) {
    throw new Error("StateManager requires Utils module.");
  }

  const GameStates = Object.freeze({
    BOOT: "BOOT",
    MENU: "MENU",
    READY: "READY",
    RUNNING: "RUNNING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    ERROR: "ERROR"
  });

  const ALLOWED_TRANSITIONS = Object.freeze({
    BOOT: Object.freeze([GameStates.MENU, GameStates.READY, GameStates.ERROR]),
    MENU: Object.freeze([GameStates.RUNNING, GameStates.READY, GameStates.ERROR]),
    READY: Object.freeze([GameStates.MENU, GameStates.RUNNING, GameStates.PAUSED, GameStates.ERROR]),
    RUNNING: Object.freeze([GameStates.PAUSED, GameStates.MENU, GameStates.LEVEL_COMPLETE, GameStates.READY, GameStates.ERROR]),
    PAUSED: Object.freeze([GameStates.RUNNING, GameStates.MENU, GameStates.READY, GameStates.ERROR]),
    LEVEL_COMPLETE: Object.freeze([GameStates.RUNNING, GameStates.MENU, GameStates.READY, GameStates.ERROR]),
    ERROR: Object.freeze([GameStates.BOOT, GameStates.MENU, GameStates.READY])
  });

  class StateManager {
    constructor(eventBus, initialState) {
      this._events = eventBus || null;
      this._current = initialState || GameStates.BOOT;
      this._previous = null;
      this._lastError = null;
      this._enteredAt = performance.now();

      if (!ALLOWED_TRANSITIONS[this._current]) {
        throw new Error("Invalid initial state: " + String(this._current));
      }
    }

    get current() {
      return this._current;
    }

    get previous() {
      return this._previous;
    }

    get lastError() {
      return this._lastError;
    }

    get elapsedInStateSeconds() {
      return Math.max(0, (performance.now() - this._enteredAt) / 1000);
    }

    is(state) {
      return this._current === state;
    }

    canTransitionTo(nextState) {
      if (!ALLOWED_TRANSITIONS[this._current]) {
        return false;
      }
      return ALLOWED_TRANSITIONS[this._current].includes(nextState);
    }

    transitionTo(nextState, meta) {
      if (nextState === this._current) {
        return false;
      }

      if (!ALLOWED_TRANSITIONS[nextState]) {
        throw new Error("Attempted transition to unknown state: " + String(nextState));
      }

      if (!this.canTransitionTo(nextState)) {
        throw new Error(
          "Invalid state transition: " + this._current + " -> " + nextState
        );
      }

      const prev = this._current;
      this._previous = prev;
      this._current = nextState;
      this._enteredAt = performance.now();

      if (nextState === GameStates.ERROR) {
        this._lastError = meta && meta.error ? meta.error : new Error("Unknown engine error.");
      } else if (prev === GameStates.ERROR) {
        this._lastError = null;
      }

      if (this._events) {
        this._events.emit("state:change", {
          from: prev,
          to: nextState,
          meta: meta || null
        });
      }

      return true;
    }
  }

  MC.GameStates = GameStates;
  MC.StateManager = StateManager;
})(window);

