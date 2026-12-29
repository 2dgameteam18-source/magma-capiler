/**
 * MAGMA CALIPER — Event Bus Module
 * Decoupled publish/subscribe system with safe listener isolation.
 * Exports: MagmaCaliper.EventBus
 */
(function (root) {
  "use strict";

  const MC = (root.MagmaCaliper = root.MagmaCaliper || {});

  class EventBus {
    constructor() {
      this._listeners = new Map();
    }

    on(eventName, handler) {
      if (typeof eventName !== "string" || eventName.length === 0) {
        throw new TypeError("EventBus.on requires a non-empty event name.");
      }
      if (typeof handler !== "function") {
        throw new TypeError("EventBus.on requires a function handler.");
      }

      if (!this._listeners.has(eventName)) {
        this._listeners.set(eventName, new Set());
      }
      const bucket = this._listeners.get(eventName);
      bucket.add(handler);

      return () => {
        this.off(eventName, handler);
      };
    }

    once(eventName, handler) {
      if (typeof handler !== "function") {
        throw new TypeError("EventBus.once requires a function handler.");
      }
      const unsubscribe = this.on(eventName, (payload) => {
        unsubscribe();
        handler(payload);
      });
      return unsubscribe;
    }

    off(eventName, handler) {
      const bucket = this._listeners.get(eventName);
      if (!bucket) {
        return;
      }
      bucket.delete(handler);
      if (bucket.size === 0) {
        this._listeners.delete(eventName);
      }
    }

    emit(eventName, payload) {
      const bucket = this._listeners.get(eventName);
      if (!bucket || bucket.size === 0) {
        return;
      }

      const snapshot = Array.from(bucket);
      for (let i = 0; i < snapshot.length; i += 1) {
        try {
          snapshot[i](payload);
        } catch (err) {
          console.error(
            "[MAGMA CALIPER] Event listener error on '" + eventName + "':",
            err
          );
        }
      }
    }

    clear() {
      this._listeners.clear();
    }
  }

  MC.EventBus = EventBus;
})(window);

