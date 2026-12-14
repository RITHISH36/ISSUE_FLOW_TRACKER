import { useEffect, useRef } from 'react'
import gsap from 'gsap'

function usePageMotion() {
  const pageRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const motion = gsap.context(() => {
      gsap.fromTo(
        '[data-motion]',
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.38, stagger: 0.06, ease: 'power2.out' },
      )
    }, pageRef)

    return () => motion.revert()
  }, [])

  return pageRef
}

export default usePageMotion
