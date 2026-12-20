'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Play, Map, Users, Sparkles } from 'lucide-react'

export default function SkylineHero({ locale = 'en' }: { locale?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const finePointer = window.matchMedia('(pointer: fine)').matches
    let heroHeight = containerRef.current?.offsetHeight || window.innerHeight
    let pointerX = 0
    let pointerY = 0
    let scrollRaf: number | null = null
    let pointerRaf: number | null = null

    const applyImageTransform = () => {
      scrollRaf = null
      pointerRaf = null
      const el = imageRef.current
      const txt = textRef.current
      const scrollY = window.scrollY
      if (scrollY > heroHeight * 1.15) return

      const progress = Math.min(1, Math.max(0, scrollY / heroHeight))
      if (el) {
        const yOffset = progress * 85 + pointerY
        const scale = 1.04 + progress * 0.08
        el.style.transform = `translate3d(${pointerX.toFixed(1)}px, ${yOffset.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
      }
      if (txt) {
        const txtY = progress * 64
        const txtOpacity = Math.max(0, 1 - progress * 1.35)
        txt.style.transform = `translate3d(0, ${txtY.toFixed(1)}px, 0)`
        txt.style.opacity = txtOpacity.toFixed(3)
      }
    }

    const onScroll = () => {
      if (scrollRaf === null) {
        scrollRaf = requestAnimationFrame(applyImageTransform)
      }
    }

    const onResize = () => {
      heroHeight = containerRef.current?.offsetHeight || window.innerHeight
    }

    const onPointerMove = (e: PointerEvent) => {
      if (window.scrollY > heroHeight) return
      pointerX = (e.clientX / window.innerWidth - 0.5) * 14
      pointerY = (e.clientY / window.innerHeight - 0.5) * 10
      if (pointerRaf === null) {
        pointerRaf = requestAnimationFrame(applyImageTransform)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    if (finePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
    }

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      if (finePointer) {
        window.removeEventListener('pointermove', onPointerMove)
      }
      if (scrollRaf !== null) cancelAnimationFrame(scrollRaf)
      if (pointerRaf !== null) cancelAnimationFrame(pointerRaf)
    }
  }, [])

  return (
    <section
      ref={containerRef}
      aria-label="GTA VI Hub Hero"
      className="relative h-[88vh] min-h-[540px] max-h-[920px] w-full overflow-hidden border-b border-deep-teal/80 bg-[#07090E] select-none"
    >
      {/* 1. Official 4K Cover Artwork with GPU-only parallax */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div
          ref={imageRef}
          className="absolute inset-0 w-full h-full will-change-transform"
          style={{ transform: 'translate3d(0, 0, 0) scale(1.04)' }}
        >
          <Image
            src="/images/gta6-cover.jpg"
            alt="Grand Theft Auto VI — Lucia & Jason Vice City Artwork"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_30%]"
          />
        </div>

        {/* Cinematic Atmospheric Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090E] via-[#07090E]/40 to-black/60 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090E]/85 via-transparent to-[#07090E]/85 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(7,9,14,0.7)_100%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,42,133,0.12)_0%,rgba(0,229,255,0.06)_50%,transparent_100%)] pointer-events-none" />
      </div>

      {/* 2. Pure-CSS Starfield (zero WebGL / Three.js overhead) */}
      <div aria-hidden="true" className="absolute inset-0 z-10 pointer-events-none starfield-layer" />

      {/* 3. Hero Content Overlay */}
      <div
        ref={textRef}
        className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center space-y-6 pt-8"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#07090E]/90 border border-neon-flamingo/40 text-neon-flamingo text-xs font-mono uppercase tracking-widest shadow-[0_0_20px_rgba(255,42,133,0.25)]">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>State of Leonida • Vice City Intelligence</span>
        </div>

        <h1 className="text-6xl sm:text-8xl md:text-9xl font-display uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-off-white via-off-white to-off-white/75 drop-shadow-[0_6px_24px_rgba(255,42,133,0.35)] leading-none">
          LEONIDA CALLS
        </h1>

        <p className="max-w-2xl text-sm sm:text-base md:text-lg text-off-white/85 font-mono tracking-wide uppercase">
          Everything GTA 6. Interactive Radar Atlas, AI Schematic Search, &amp; Biometric Criminal Dossiers.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href={`/${locale}/library/gta6-official-trailer-1`}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-neon-flamingo to-sunset-orange text-white font-mono text-xs uppercase font-bold tracking-wider shadow-[0_0_24px_rgba(255,42,133,0.35)] hover:scale-[1.03] active:scale-[0.98] transition-transform duration-150"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Official 4K Trailer</span>
          </Link>

          <Link
            href={`/${locale}/wiki`}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#101724]/95 border border-palm-teal/40 hover:border-palm-teal text-palm-teal hover:text-white font-mono text-xs uppercase font-bold tracking-wider hover:scale-[1.03] active:scale-[0.98] transition-[transform,border-color,color] duration-150 shadow-lg"
          >
            <Map className="w-4 h-4" aria-hidden="true" />
            <span>Satellite Radar Map</span>
          </Link>

          <Link
            href={`/${locale}/characters`}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#101724]/95 border border-deep-teal hover:border-neon-flamingo/50 text-off-white/85 hover:text-white font-mono text-xs uppercase font-bold tracking-wider hover:scale-[1.03] active:scale-[0.98] transition-[transform,border-color,color] duration-150"
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>Syndicate Dossiers</span>
          </Link>
        </div>

        <div aria-hidden="true" className="hidden lg:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center opacity-70 pointer-events-none">
          <span className="text-[10px] font-mono uppercase tracking-widest text-off-white/60 mb-2">Scroll Down</span>
          <div className="w-5 h-8 border border-off-white/40 rounded-full flex justify-center p-1">
            <div className="w-1 h-2 bg-neon-flamingo rounded-full" />
          </div>
        </div>
      </div>
    </section>
  )
}
