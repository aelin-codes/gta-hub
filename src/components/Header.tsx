'use client'

import { useEffect, useRef, useState } from 'react'

export default function Header({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true)
  const lastScrollY = useRef(0)
  const visibleRef = useRef(true)

  useEffect(() => {
    let rafId: number | null = null

    const setHeaderVisible = (next: boolean) => {
      if (next !== visibleRef.current) {
        visibleRef.current = next
        setVisible(next)
      }
    }

    const updateHeader = () => {
      rafId = null
      const currentScrollY = Math.max(0, window.scrollY)
      const delta = currentScrollY - lastScrollY.current

      if (currentScrollY <= 80) {
        setHeaderVisible(true)
        lastScrollY.current = currentScrollY
        return
      }

      if (delta > 12) {
        setHeaderVisible(false)
        lastScrollY.current = currentScrollY
      } else if (delta < -4) {
        setHeaderVisible(true)
        lastScrollY.current = currentScrollY
      }
    }

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateHeader)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 w-full overflow-x-clip bg-midnight-teal/95 backdrop-blur-sm border-b border-deep-teal transition-transform duration-200 ease-out focus-within:translate-y-0 ${
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {children}
    </header>
  )
}
