export class EventBus {
  #events = new Map();

  on(event, handler) {
    if (!this.#events.has(event)) this.#events.set(event, new Set());
    this.#events.get(event).add(handler);
    return () => this.#events.get(event)?.delete(handler);
  }
  emit(event, payload) {
    this.#events.get(event)?.forEach((h) => h(payload));
  }
}
