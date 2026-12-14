import { useEffect } from 'react'
import Lenis from 'lenis'

function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const lenis = new Lenis()
    let frameId

    const animateScroll = (time) => {
      lenis.raf(time)
      frameId = window.requestAnimationFrame(animateScroll)
    }

    frameId = window.requestAnimationFrame(animateScroll)

    return () => {
      window.cancelAnimationFrame(frameId)
      lenis.destroy()
    }
  }, [])

  return null
}

export default SmoothScroll
