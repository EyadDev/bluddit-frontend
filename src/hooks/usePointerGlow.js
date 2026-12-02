import { useRef } from 'react'

export default function usePointerGlow(shadowStrength = 14) {
  const surfaceRef = useRef(null)
  const glowRef = useRef(null)

  function handlePointerMove(event) {
    const surface = surfaceRef.current
    const glow = glowRef.current
    if (!surface || !glow) return

    const surfaceBounds = surface.getBoundingClientRect()
    const glowBounds = glow.getBoundingClientRect()
    const surfaceX = event.clientX - surfaceBounds.left
    const surfaceY = event.clientY - surfaceBounds.top
    const glowX = event.clientX - glowBounds.left
    const glowY = event.clientY - glowBounds.top
    const offsetX = Math.max(-1, Math.min(1, (surfaceX / surfaceBounds.width - 0.5) * 2))
    const offsetY = Math.max(-1, Math.min(1, (surfaceY / surfaceBounds.height - 0.5) * 2))

    surface.style.setProperty('--pointer-x', `${glowX}px`)
    surface.style.setProperty('--pointer-y', `${glowY}px`)
    surface.style.setProperty('--shadow-x', `${offsetX * -shadowStrength}px`)
    surface.style.setProperty('--shadow-y', `${offsetY * -shadowStrength}px`)
  }

  function handlePointerLeave() {
    const surface = surfaceRef.current
    if (!surface) return

    surface.style.setProperty('--pointer-x', '50%')
    surface.style.setProperty('--pointer-y', '50%')
    surface.style.setProperty('--shadow-x', '0px')
    surface.style.setProperty('--shadow-y', '0px')
  }

  return { surfaceRef, glowRef, handlePointerMove, handlePointerLeave }
}