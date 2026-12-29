const routes = [];
let initialized = false;

export function on(pattern, handler) {
  routes.push({ parts: parseParts(pattern), handler });
}

export function navigate(hash) {
  if (window.location.hash !== hash) {
    window.location.hash = hash;
    return;
  }
  // hashchange will fire and call resolve; call directly for same-hash navigations
  resolve(window.location.hash);
}

export function init() {
  if (!initialized) {
    window.addEventListener('hashchange', () => resolve(window.location.hash));
    initialized = true;
  }
  resolve(window.location.hash);
}

function parseParts(path) {
  return path.split('/').filter(Boolean);
}

function resolve(hash) {
  window.dispatchEvent(new Event('routechange'));
  const path = hash.replace(/^#\/?/, '');
  const pathParts = parseParts(path);

  for (const route of routes) {
    const params = matchRoute(route.parts, pathParts);
    if (params !== null) {
      const result = route.handler(params);
      if (result instanceof Promise) {
        result.catch((err) => console.error('[router] unhandled route error:', err));
      }
      return;
    }
  }
  navigate('#/');
}

function matchRoute(routeParts, pathParts) {
  if (routeParts.length !== pathParts.length) return null;
  const params = {};
  for (let i = 0; i < routeParts.length; i++) {
    const rp = routeParts[i];
    if (rp.startsWith(':')) {
      params[rp.slice(1)] = pathParts[i];
    } else if (rp !== pathParts[i]) {
      return null;
    }
  }
  return params;
}
