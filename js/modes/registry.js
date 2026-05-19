const modes = new Map();

export function register(modeModule) {
  modes.set(modeModule.name, modeModule);
}

export function get(name) {
  return modes.get(name);
}

export function all() {
  return Array.from(modes.values());
}
