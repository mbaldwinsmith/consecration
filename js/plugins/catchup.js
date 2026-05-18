export const name = 'plugin:catchup';

export async function init(state, events) {
  console.log(`[${name}] init`);
}

export async function destroy() {
  console.log(`[${name}] destroy`);
}
