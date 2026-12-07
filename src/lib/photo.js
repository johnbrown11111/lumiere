/* Duotone placeholder imagery, generated from tone params stored in the
   database. Swap for real photography by returning a real URL here. */
export const photo = ({ from, to, seed = 7 }, w = 900, h = 1200) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stop-color="${from}"/>
          <stop offset="1" stop-color="${to}"/>
        </linearGradient>
        <radialGradient id="v" cx="0.5" cy="0.4" r="0.95">
          <stop offset="0.35" stop-color="#000" stop-opacity="0"/>
          <stop offset="1" stop-color="#000" stop-opacity="0.55"/>
        </radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.35" stop-color="#fff" stop-opacity="0"/>
          <stop offset="0.5" stop-color="#fff" stop-opacity="0.07"/>
          <stop offset="0.65" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <filter id="n">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="${seed}"/>
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0"/>
        </filter>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#g)"/>
      <rect width="${w}" height="${h}" fill="url(#beam)"/>
      <rect width="${w}" height="${h}" fill="url(#v)"/>
      <rect width="${w}" height="${h}" filter="url(#n)"/>
    </svg>`
  )
