'use client'

import { useState, useEffect } from 'react'
import { Cookie, X } from 'lucide-react'

export function CookieConsentBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem('gta_cookie_consent')) {
        setShow(true)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const handleAccept = () => {
    try {
      localStorage.setItem('gta_cookie_consent', 'accepted')
    } catch {}
    setShow(false)
  }

  const handleDecline = () => {
    try {
      localStorage.setItem('gta_cookie_consent', 'declined')
    } catch {}
    setShow(false)
  }

  if (!show) return null

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed top-20 right-4 sm:right-6 z-40 max-w-sm sm:max-w-md bg-[#091519]/96 border border-palm-teal/40 rounded-2xl p-5 shadow-[0_12px_32px_rgba(0,0,0,0.65)] animate-fade-in-up"
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center space-x-2">
          <span className="p-1.5 rounded-lg bg-palm-teal/20 text-palm-teal">
            <Cookie className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-off-white font-mono">
            Cookies &amp; Privacy Notice
          </span>
        </div>
        <button
          type="button"
          onClick={handleDecline}
          className="p-1 text-off-white/50 hover:text-off-white rounded-lg transition-colors"
          aria-label="Dismiss cookie notice"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <p className="text-xs text-[#F1F5F4]/75 leading-relaxed mt-1">
        GTA&nbsp;6 Hub uses minimal cookies to personalize intel and cache local favorites — zero third-party ads or ad trackers. Learn more in the{' '}
        <a href="/en/privacy" className="underline hover:text-palm-teal text-palm-teal">
          Privacy Policy
        </a>
        .
      </p>

      <div className="flex items-center justify-end space-x-2 mt-4 pt-2 border-t border-deep-teal/40">
        <button
          type="button"
          onClick={handleDecline}
          className="px-3.5 py-1.5 border border-deep-teal/80 hover:border-neon-flamingo/50 text-[11px] font-mono uppercase font-bold rounded-xl text-[#F1F5F4]/70 hover:text-[#F1F5F4] transition-colors"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={handleAccept}
          className="px-4 py-1.5 bg-gradient-to-r from-neon-flamingo to-sunset-orange text-white text-[11px] font-mono uppercase font-bold rounded-xl hover:opacity-95 transition-opacity shadow-lg"
        >
          Accept All
        </button>
      </div>
    </div>
  )
}
