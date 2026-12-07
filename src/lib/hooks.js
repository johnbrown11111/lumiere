import { useLayoutEffect, useRef } from 'react'

/* Shifts the element so its `.glyph-i` letter sits exactly on the page
   centerline — the same line the scroll cue under “Discover” blinks on. */
export function useAlignI() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const glyph = el?.querySelector('.glyph-i')
    if (!glyph) return
    const align = () => {
      el.style.setProperty('--i-shift', '0px')
      const rect = glyph.getBoundingClientRect()
      const tracking = parseFloat(getComputedStyle(glyph).letterSpacing) || 0
      const glyphCenter = rect.left + (rect.width - tracking) / 2
      const shift = glyphCenter - document.documentElement.clientWidth / 2
      el.style.setProperty('--i-shift', `${shift}px`)
    }
    align()
    window.addEventListener('resize', align)
    return () => window.removeEventListener('resize', align)
  }, [])
  return ref
}
