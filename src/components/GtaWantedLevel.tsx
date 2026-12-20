'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { soundFx } from './GtaSoundEffects'
import GtaHackingPuzzle from './GtaHackingPuzzle'
import { Terminal, X, ShieldCheck } from 'lucide-react'

export default function GtaWantedLevel() {
  const [stars, setStars] = useState(0)
  const [isFlashing, setIsFlashing] = useState(false)
  const [respraying, setRespraying] = useState(false)
  const [showPuzzle, setShowPuzzle] = useState(false)
  const [show5StarAlert, setShow5StarAlert] = useState(false)

  const starsRef = useRef(0)
  const coolDownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const alertDismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const resprayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const stopCooldown = useCallback(() => {
    if (coolDownTimerRef.current) {
      clearInterval(coolDownTimerRef.current)
      coolDownTimerRef.current = null
    }
  }, [])

  const startNaturalCooldown = useCallback(() => {
    stopCooldown()
    coolDownTimerRef.current = setInterval(() => {
      setStars((prev) => {
        const next = Math.max(0, prev - 1)
        starsRef.current = next
        if (next === 0) {
          stopCooldown()
          setShow5StarAlert(false)
          setIsFlashing(false)
        }
        return next
      })
    }, 1200)
  }, [stopCooldown])

  const handleInstantClear = useCallback(() => {
    if (starsRef.current === 0) return
    soundFx.playSpray()
    setRespraying(true)
    setShow5StarAlert(false)
    setIsFlashing(false)
    stopCooldown()
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
    if (resprayTimerRef.current) clearTimeout(resprayTimerRef.current)
    resprayTimerRef.current = setTimeout(() => {
      starsRef.current = 0
      setStars(0)
      setRespraying(false)
    }, 350)
  }, [stopCooldown])

  useEffect(() => {
    let rafId: number | null = null
    let lastIdleReset = 0

    const updateStars = () => {
      rafId = null
      const scrollY = window.scrollY
      let newStars = 0
      if (scrollY > 1500) newStars = 1
      if (scrollY > 3500) newStars = 2
      if (scrollY > 6500) newStars = 3
      if (scrollY > 10000) newStars = 4
      if (scrollY > 15000) newStars = 5

      if (newStars !== starsRef.current) {
        const prev = starsRef.current
        starsRef.current = newStars
        setStars(newStars)
        if (newStars === 5 && prev < 5) {
          setShow5StarAlert(true)
          setIsFlashing(true)
          if (alertDismissTimerRef.current) clearTimeout(alertDismissTimerRef.current)
          alertDismissTimerRef.current = setTimeout(() => {
            setShow5StarAlert(false)
            setIsFlashing(false)
          }, 4000)
        }
      }

      if (newStars > 0) {
        const now = performance.now()
        if (now - lastIdleReset > 250) {
          lastIdleReset = now
          stopCooldown()
          if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
          idleTimerRef.current = setTimeout(startNaturalCooldown, 2500)
        }
      }
    }

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateStars)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('gta_clear_wanted', handleInstantClear)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('gta_clear_wanted', handleInstantClear)
      if (rafId !== null) cancelAnimationFrame(rafId)
      stopCooldown()
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
      if (alertDismissTimerRef.current) clearTimeout(alertDismissTimerRef.current)
      if (resprayTimerRef.current) clearTimeout(resprayTimerRef.current)
    }
  }, [handleInstantClear, startNaturalCooldown, stopCooldown])

  const handleReduceSingleStar = () => {
    setStars((prev) => {
      const next = Math.max(0, prev - 1)
      starsRef.current = next
      if (next === 0) setShow5StarAlert(false)
      return next
    })
  }

  const is5StarMaxHeat = stars === 5 && show5StarAlert

  return (
    <>
      {is5StarMaxHeat && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[95] px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl bg-[#07080E]/95 border-2 border-neon-flamingo shadow-[0_0_24px_rgba(255,42,133,0.45)] flex items-center gap-3 animate-fade-in-up"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" aria-hidden="true" />
          <div className="text-left">
            <p className="text-xs sm:text-sm font-display uppercase tracking-widest text-neon-flamingo leading-none">
              VCPD Heat Max
            </p>
            <p className="text-[9px] font-mono text-off-white/70 uppercase mt-0.5">
              Lie low or evade to clear heat
            </p>
          </div>
          <div className="flex items-center gap-1.5 ml-2">
            <button
              type="button"
              onClick={() => {
                soundFx.playClick()
                setShowPuzzle(true)
                setShow5StarAlert(false)
              }}
              className="px-2.5 py-1 rounded-lg bg-deep-teal hover:bg-palm-teal/20 text-palm-teal font-mono text-[10px] font-bold uppercase transition-colors flex items-center gap-1 border border-palm-teal/30"
            >
              <Terminal className="w-3 h-3" aria-hidden="true" />
              <span>Hack</span>
            </button>
            <button
              type="button"
              onClick={handleInstantClear}
              className="px-2.5 py-1 rounded-lg bg-neon-flamingo hover:bg-sunset-orange text-white font-mono text-[10px] font-bold uppercase transition-colors"
            >
              Evade
            </button>
            <button
              type="button"
              onClick={() => setShow5StarAlert(false)}
              className="p-1 text-off-white/60 hover:text-white transition-colors"
              aria-label="Dismiss wanted level alert"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Wanted Level Badge on Navbar */}
      <div className="relative inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-xl bg-midnight-teal/95 border border-white/10 hover:border-palm-teal/50 shadow-md shrink-0 select-none transition-colors">
        <button
          type="button"
          onClick={handleInstantClear}
          disabled={stars === 0}
          aria-label={stars > 0 ? `Wanted level ${stars} of 5 stars. Activate to clear heat.` : 'Clean record, zero wanted stars'}
          className={`flex items-center gap-0.5 ${stars > 0 ? 'cursor-pointer' : 'cursor-default'}`}
        >
          {[1, 2, 3, 4, 5].map((s) => {
            const active = s <= stars
            return (
              <span
                key={s}
                aria-hidden="true"
                className={`text-xs sm:text-sm transition-[color,transform] duration-200 select-none ${
                  active
                    ? stars === 5 || isFlashing
                      ? 'text-neon-flamingo scale-110'
                      : 'text-sunset-orange'
                    : 'text-off-white/20'
                }`}
              >
                ★
              </span>
            )
          })}
        </button>

        {stars > 0 ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleInstantClear}
              className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-deep-teal hover:bg-palm-teal/20 text-palm-teal hover:text-white border border-palm-teal/30 transition-colors whitespace-nowrap"
            >
              {respraying ? 'Evading…' : 'Evade'}
            </button>
            <button
              type="button"
              onClick={() => setShowPuzzle(true)}
              aria-label="Launch decryptor puzzle to clear heat"
              className="text-[9px] font-mono text-off-white/60 hover:text-palm-teal p-0.5 transition-colors"
            >
              <Terminal className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <span className="text-[9px] font-mono text-emerald-400 uppercase font-semibold flex items-center gap-0.5">
            <ShieldCheck className="w-2.5 h-2.5" aria-hidden="true" />
            <span className="hidden sm:inline">Clean</span>
          </span>
        )}
      </div>

      {showPuzzle && (
        <GtaHackingPuzzle
          currentStars={stars}
          onReduceStar={handleReduceSingleStar}
          onClose={() => setShowPuzzle(false)}
        />
      )}
    </>
  )
}
