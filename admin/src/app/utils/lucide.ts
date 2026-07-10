import type { IconNode } from 'lucide'

export function lucideIcon(icon: IconNode, size?: number): string {
  const s = size ?? 18;
  const attrs = [
    'xmlns="http://www.w3.org/2000/svg"',
    `width="${s}"`,
    `height="${s}"`,
    'viewBox="0 0 24 24"',
    'fill="none"',
    'stroke="currentColor"',
    'stroke-width="2"',
    'stroke-linecap="round"',
    'stroke-linejoin="round"',
  ].join(' ')

  const children = icon.map(([tag, attrs]) => {
    const attrStr = Object.entries(attrs)
      .map(([k, v]) => `${k}="${v}"`)
      .join(' ')
    return `<${tag} ${attrStr}/>`
  }).join('')

  return `<svg ${attrs}>${children}</svg>`
}
