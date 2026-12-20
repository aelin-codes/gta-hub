'use client'

import { useEffect, useRef, useState } from 'react'
import { Gauge, Zap, ChevronDown, ChevronUp } from 'lucide-react'
import { soundFx } from './GtaSoundEffects'

export default function ScrollProgressSpeedometer() {
  const [speedMph, setSpeedMph] = useState(35)
  const [scrollPercent, setScrollPercent] = useState(0)
  const [turbo, setTurbo] = useState(false)
  const [isMinimized, setIsMinimized] = useState(true)

  const progressBarRef = useRef<HTMLDivElement>(null)
  const carRef = useRef<HTMLDivElement>(null)
  const turboTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isMinimizedRef = useRef(true)
  isMinimizedRef.current = isMinimized

  useEffect(() => {
    let maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    let lastY = window.scrollY
    let lastTime = performance.now()
    let lastTextUpdate = 0
    let rafId: number | null = null

    const updateMaxScroll = () => {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    }

    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(updateMaxScroll)
      : null
    resizeObserver?.observe(document.documentElement)

    const paint = () => {
      rafId = null
      const scrollTop = window.scrollY
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0

      // Compositor-only GPU updates — zero React re-renders per scroll frame
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`
      }
      if (carRef.current) {
        if (ratio <= 0.01) {
          carRef.current.style.opacity = '0'
        } else {
          carRef.current.style.opacity = '1'
          const clamped = Math.min(97, Math.max(1.5, ratio * 100))
          carRef.current.style.transform = `translate3d(calc(${clamped}vw - 12px), -50%, 0)`
        }
      }

      const now = performance.now()
      const deltaTime = Math.max(1, now - lastTime)
      const deltaY = Math.abs(scrollTop - lastY)
      lastY = scrollTop
      lastTime = now

      // Throttle numeric text updates to ~8Hz when visible
      if (now - lastTextUpdate > 120) {
        lastTextUpdate = now
        const nextPercent = Math.round(ratio * 100)
        const nextSpeed = Math.min(195, Math.floor(35 + (deltaY / deltaTime) * 130))
        setScrollPercent((prev) => (prev === nextPercent ? prev : nextPercent))
        if (!isMinimizedRef.current || Math.abs(nextSpeed - 35) > 0) {
          setSpeedMph((prev) => (prev === nextSpeed ? prev : nextSpeed))
        }
      }
    }

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(paint)
      }
    }

    paint()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', updateMaxScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', updateMaxScroll)
      resizeObserver?.disconnect()
      if (rafId !== null) cancelAnimationFrame(rafId)
      if (turboTimerRef.current) clearTimeout(turboTimerRef.current)
    }
  }, [])

  const triggerTurbo = () => {
    soundFx.playCash()
    setTurbo(true)
    setSpeedMph(240)
    if (turboTimerRef.current) clearTimeout(turboTimerRef.current)
    turboTimerRef.current = setTimeout(() => {
      setTurbo(false)
      setSpeedMph(55)
    }, 1200)
  }

  const miles = (scrollPercent * 0.08).toFixed(1)

  return (
    <>
      {/* Top Neon Scroll Progress Track — pure transform, zero layout thrash */}
      <div className="fixed top-0 left-0 right-0 z-[55] pointer-events-none select-none" aria-hidden="true">
        <div className="h-1 w-full bg-midnight-teal/90 relative overflow-hidden">
          <div
            ref={progressBarRef}
            className={`h-full w-full origin-left bg-gradient-to-r from-palm-teal via-sunset-orange to-neon-flamingo will-change-transform ${
              turbo ? 'shadow-[0_0_16px_#ff3d81]' : ''
            }`}
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
        <div
          ref={carRef}
          className="absolute top-1/2 left-0 pointer-events-none will-change-transform transition-opacity duration-150 text-xs sm:text-sm"
          style={{ transform: 'translate3d(0px, -50%, 0)', opacity: 0 }}
        >
          🏎️
        </div>
      </div>

      {/* Lower-Left Telemetry Pill (docked cleanly above Cheats pill, minimized by default) */}
      <div className="fixed bottom-[120px] left-3 lg:bottom-[72px] lg:left-6 z-30 pointer-events-none select-none">
        {isMinimized ? (
          <button
            type="button"
            onClick={() => {
              soundFx.playClick()
              setIsMinimized(false)
            }}
            aria-label="Open Vice City Telemetry Speedometer"
            aria-expanded={false}
            className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#090F16]/95 border border-deep-teal hover:border-palm-teal text-off-white/85 hover:text-white shadow-lg transition-colors duration-150 text-[10px] font-mono tabular-nums"
          >
            <Gauge className="w-3 h-3 text-palm-teal" aria-hidden="true" />
            <span className="font-bold text-neon-flamingo">{speedMph}&nbsp;MPH</span>
            <ChevronUp className="w-3 h-3 text-off-white/40" aria-hidden="true" />
          </button>
        ) : (
          <div
            className={`pointer-events-auto rounded-2xl bg-[#090F16]/95 border shadow-2xl transition-[border-color,transform] duration-200 p-2.5 space-y-1.5 min-w-[155px] ${
              turbo
                ? 'border-neon-flamingo scale-[1.03]'
                : 'border-deep-teal hover:border-palm-teal/60'
            }`}
          >
            <div className="flex items-center justify-between text-[9px] font-mono border-b border-deep-teal/60 pb-1">
              <span className="text-off-white/60 tracking-wider flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full ${speedMph > 90 ? 'bg-neon-flamingo' : 'bg-palm-teal'}`} aria-hidden="true" />
                TELEMETRY
              </span>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick()
                  setIsMinimized(true)
                }}
                aria-label="Minimize speedometer gauge"
                className="text-off-white/50 hover:text-white p-0.5 rounded transition-colors"
              >
                <ChevronDown className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1 tabular-nums">
                <span className="text-xl font-display uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-neon-flamingo via-sunset-orange to-palm-teal leading-none">
                  {speedMph}
                </span>
                <span className="text-[10px] font-mono font-bold text-off-white/60">MPH</span>
              </div>

              <button
                type="button"
                onClick={triggerTurbo}
                aria-label="Trigger Cheetah Turbo Boost"
                className="px-2 py-0.5 rounded-md bg-gradient-to-r from-neon-flamingo to-sunset-orange hover:opacity-90 text-white text-[9px] font-mono font-bold tracking-wider transition-[transform,opacity] flex items-center gap-0.5 active:scale-95"
              >
                <Zap className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                <span>TURBO</span>
              </button>
            </div>

            <div className="w-full bg-midnight-teal rounded-full h-1 overflow-hidden">
              <div
                className="h-full w-full origin-left bg-gradient-to-r from-palm-teal via-sunset-orange to-neon-flamingo transition-transform duration-150"
                style={{ transform: `scaleX(${Math.min(1, speedMph / 195).toFixed(3)})` }}
              />
            </div>

            <div className="flex items-center justify-between text-[9px] font-mono text-off-white/50 pt-0.5 tabular-nums">
              <span>TRIP: <strong className="text-palm-teal">{miles}&nbsp;mi</strong></span>
              <span>PAGE: <strong className="text-off-white/80">{scrollPercent}%</strong></span>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
