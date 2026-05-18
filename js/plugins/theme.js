export const name = 'plugin:theme';

export async function init(state, events) {
  console.log(`[${name}] init`);
}

export async function destroy() {
  console.log(`[${name}] destroy`);
}
