'use client'

import { useState, useEffect } from 'react'
import { soundFx } from './GtaSoundEffects'
import { Tv } from 'lucide-react'

export default function GtaRetroFilter() {
  const [crtEnabled, setCrtEnabled] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem('gta_retro_crt') === 'true') {
        setCrtEnabled(true)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const toggleCrt = () => {
    soundFx.playClick()
    const next = !crtEnabled
    setCrtEnabled(next)
    try {
      localStorage.setItem('gta_retro_crt', String(next))
    } catch {
      // ignore storage errors
    }
  }

  return (
    <>
      <div className="fixed bottom-[120px] right-3 lg:bottom-6 lg:right-40 z-40 select-none">
        <button
          type="button"
          onClick={toggleCrt}
          aria-label="Toggle 80s CRT scanlines mode"
          aria-pressed={crtEnabled}
          className={`flex items-center gap-1.5 px-3 py-1.5 lg:py-2 rounded-full border text-[10px] lg:text-xs font-mono shadow-lg transition-colors duration-150 ${
            crtEnabled
              ? 'bg-neon-flamingo/20 border-neon-flamingo text-neon-flamingo'
              : 'bg-midnight-teal/95 border-deep-teal text-off-white/75 hover:text-off-white hover:border-palm-teal/50'
          }`}
        >
          <Tv className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="font-bold">CRT {crtEnabled ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Lightweight CRT scanline overlay (no full-screen mix-blend-overlay GPU stall) */}
      {crtEnabled && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-[120] vice-scanlines opacity-55"
        />
      )}
    </>
  )
}
