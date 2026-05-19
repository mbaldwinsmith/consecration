const handlers = new Map();

export function on(event, handler) {
  if (!handlers.has(event)) handlers.set(event, new Set());
  handlers.get(event).add(handler);
}

export function off(event, handler) {
  handlers.get(event)?.delete(handler);
}

export function emit(event, payload) {
  if (!event) throw new Error('emit requires an event name');
  handlers.get(event)?.forEach(h => h(payload));
}
