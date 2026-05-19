const plugins = [];

export function register(pluginModule) {
  if (!pluginModule || !pluginModule.name || typeof pluginModule.init !== 'function') {
    console.warn('plugin.register: plugin must have name and init', pluginModule);
    return;
  }
  if (plugins.some(p => p.name === pluginModule.name)) {
    console.warn(`plugin.register: duplicate plugin "${pluginModule.name}" skipped`);
    return;
  }
  plugins.push(pluginModule);
}

export async function init(state, events) {
  for (const plugin of plugins) {
    try {
      await plugin.init(state, events);
    } catch (err) {
      console.error(`plugin "${plugin.name}" init error:`, err);
    }
  }
}

export async function destroy() {
  for (const plugin of [...plugins].reverse()) {
    if (typeof plugin.destroy === 'function') {
      try {
        await plugin.destroy();
      } catch (err) {
        console.error(`plugin "${plugin.name}" destroy error:`, err);
      }
    }
  }
}

export function get(name) {
  return plugins.find(p => p.name === name);
}
