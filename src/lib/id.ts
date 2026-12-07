let counter = 0

export function createId(prefix = 'id') {
  counter += 1
  return `${prefix}${counter.toString(36)}${Date.now().toString(36).slice(-4)}`
}
