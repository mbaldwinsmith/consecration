export const name = 'plugin:liturgical';

export async function init(state, events) {
  console.log(`[${name}] init`);
}

export async function destroy() {
  console.log(`[${name}] destroy`);
}
