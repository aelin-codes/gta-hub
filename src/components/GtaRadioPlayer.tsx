'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Radio, Volume2, VolumeX, Play, Pause, ChevronDown, Music } from 'lucide-react'
import { soundFx } from './GtaSoundEffects'

interface Station {
  id: string
  name: string
  freq: string
  dj: string
  nowPlaying: string
  genre: string
  color: string
  tempo: number
  leadWave: OscillatorType
  bassWave: OscillatorType
  cutoff: number
  kick: number[]
  snare: number[]
  hihat: number[]
  bass: number[]
  lead: number[]
}

const N = {
  REST: 0,
  C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.00,
}

const STATIONS: Station[] = [
  {
    id: 'flash-fm',
    name: 'Flash FM',
    freq: '102.9 MHz',
    dj: 'Toni',
    nowPlaying: 'Laura Branigan - Self Control (Vice Night Remaster)',
    genre: '80s Synth Pop & Sunshine Disco',
    color: 'from-neon-flamingo to-pink-400',
    tempo: 122,
    leadWave: 'sawtooth',
    bassWave: 'sawtooth',
    cutoff: 2400,
    kick:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hihat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    bass:  [N.A2, N.A2, N.A2, N.C3, N.D3, N.D3, N.D3, N.F2, N.G2, N.G2, N.G2, N.E2, N.A2, N.A2, N.C3, N.E3],
    lead:  [N.E4, N.REST, N.A4, N.C5, N.B4, N.REST, N.G4, N.REST, N.A4, N.E4, N.REST, N.C4, N.D4, N.E4, N.G4, N.E4],
  },
  {
    id: 'wave-103',
    name: 'Wave 103',
    freq: '103.2 MHz',
    dj: 'Adam First',
    nowPlaying: 'New Order - Blue Monday (Leonida Cyber Mix)',
    genre: 'Darkwave, Post-Punk & Cyber Electro',
    color: 'from-palm-teal to-cyan-400',
    tempo: 128,
    leadWave: 'square',
    bassWave: 'square',
    cutoff: 1800,
    kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hihat: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1],
    bass:  [N.D2, N.D2, N.D3, N.D2, N.F2, N.F2, N.C3, N.C2, N.G2, N.G2, N.D3, N.G2, N.A2, N.A2, N.C3, N.D2],
    lead:  [N.D4, N.F4, N.A4, N.D5, N.C5, N.A4, N.F4, N.REST, N.G4, N.A4, N.C5, N.REST, N.A4, N.F4, N.E4, N.D4],
  },
  {
    id: 'v-rock',
    name: 'V-Rock',
    freq: '98.7 MHz',
    dj: 'Couzin Ed',
    nowPlaying: "Judas Priest - You've Got Another Thing Comin'",
    genre: 'Hard Rock, Glam & Heavy Metal Riffs',
    color: 'from-sunset-orange to-rose-600',
    tempo: 136,
    leadWave: 'sawtooth',
    bassWave: 'sawtooth',
    cutoff: 3200,
    kick:  [1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hihat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    bass:  [N.E2, N.E2, N.E2, N.G2, N.E2, N.E2, N.A2, N.B2, N.E2, N.E2, N.D3, N.B2, N.A2, N.G2, N.E2, N.G2],
    lead:  [N.E4, N.G4, N.E4, N.B4, N.D5, N.B4, N.A4, N.G4, N.E4, N.REST, N.G4, N.A4, N.B4, N.D5, N.E5, N.REST],
  },
  {
    id: 'wild-94',
    name: 'Wild 94.1',
    freq: '94.1 MHz',
    dj: 'DJ Pooh',
    nowPlaying: 'Metro Boomin x Denzel Curry - Leonida Heatwave 808',
    genre: 'Leonida Trap & Deep Sub-Bass Hip-Hop',
    color: 'from-purple-500 to-indigo-500',
    tempo: 132,
    leadWave: 'triangle',
    bassWave: 'sine',
    cutoff: 1200,
    kick:  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    hihat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    bass:  [N.C2, N.REST, N.REST, N.C2, N.REST, N.REST, N.F2, N.REST, N.G2, N.REST, N.REST, N.G2, N.REST, N.E2, N.REST, N.C2],
    lead:  [N.C4, N.REST, 311.13, N.REST, N.G4, N.REST, N.C5, N.REST, 466.16, N.REST, N.G4, N.REST, N.F4, N.REST, 311.13, N.REST],
  },
  {
    id: 'radio-espantoso',
    name: 'Radio Espantoso',
    freq: '96.4 MHz',
    dj: 'Pepe',
    nowPlaying: 'Tito Puente - Oye Como Va (Havana Rework)',
    genre: 'Cuban Salsa, Mambo & Latin Jazz',
    color: 'from-amber-400 to-sunset-orange',
    tempo: 118,
    leadWave: 'sine',
    bassWave: 'triangle',
    cutoff: 2800,
    kick:  [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0],
    snare: [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0],
    hihat: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
    bass:  [N.C3, N.REST, N.G2, N.C3, N.REST, N.E3, N.F3, N.REST, N.G3, N.REST, N.D3, N.G3, N.REST, N.B2, N.C3, N.REST],
    lead:  [N.E4, N.G4, N.C5, N.E4, N.G4, N.C5, N.F4, N.A4, N.D5, N.F4, N.A4, N.D5, N.G4, N.B4, N.D5, N.C5],
  },
]

const EQ_BAR_COUNT = 10

export default function GtaRadioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentStationIdx, setCurrentStationIdx] = useState(0)
  const [minimized, setMinimized] = useState(true)
  const volume = 0.25
  const [isMuted, setIsMuted] = useState(false)
  const [isTuning, setIsTuning] = useState(false)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const noiseBufferRef = useRef<AudioBuffer | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tuningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stepRef = useRef<number>(0)
  const eqRefs = useRef<(HTMLSpanElement | null)[]>([])

  const station = STATIONS[currentStationIdx]

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      audioCtxRef.current = new AudioCtx()
      masterGainRef.current = audioCtxRef.current.createGain()
      masterGainRef.current.gain.value = isMuted ? 0 : volume
      masterGainRef.current.connect(audioCtxRef.current.destination)

      const sampleRate = audioCtxRef.current.sampleRate
      const buffer = audioCtxRef.current.createBuffer(1, sampleRate, sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < sampleRate; i++) {
        data[i] = Math.random() * 2 - 1
      }
      noiseBufferRef.current = buffer
    }

    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {})
    }
    return { ctx: audioCtxRef.current, masterGain: masterGainRef.current }
  }, [isMuted, volume])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      if (tuningTimerRef.current) clearTimeout(tuningTimerRef.current)
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {})
        audioCtxRef.current = null
      }
    }
  }, [])

  const playTuningStatic = useCallback(() => {
    const { ctx, masterGain } = getAudioContext()
    if (!ctx || !masterGain || !noiseBufferRef.current) return

    setIsTuning(true)
    const now = ctx.currentTime
    const noiseSource = ctx.createBufferSource()
    noiseSource.buffer = noiseBufferRef.current

    const bandpass = ctx.createBiquadFilter()
    bandpass.type = 'bandpass'
    bandpass.frequency.setValueAtTime(1400, now)
    bandpass.frequency.linearRampToValueAtTime(800, now + 0.22)
    bandpass.Q.setValueAtTime(3.0, now)

    const staticGain = ctx.createGain()
    staticGain.gain.setValueAtTime(0.18, now)
    staticGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25)

    noiseSource.connect(bandpass)
    bandpass.connect(staticGain)
    staticGain.connect(masterGain)

    noiseSource.start(now)
    noiseSource.stop(now + 0.25)

    if (tuningTimerRef.current) clearTimeout(tuningTimerRef.current)
    tuningTimerRef.current = setTimeout(() => setIsTuning(false), 260)
  }, [getAudioContext])

  const tickStep = useCallback(() => {
    if (!isPlaying) return
    const { ctx, masterGain } = getAudioContext()
    if (!ctx || !masterGain) return

    const now = ctx.currentTime
    const step = stepRef.current % 16
    stepRef.current++

    const isTrap = station.id === 'wild-94'

    if (station.kick[step]) {
      const kickOsc = ctx.createOscillator()
      const kickGain = ctx.createGain()
      kickOsc.type = 'sine'
      const dur = isTrap ? 0.35 : 0.18
      kickOsc.frequency.setValueAtTime(isTrap ? 110 : 150, now)
      kickOsc.frequency.exponentialRampToValueAtTime(isTrap ? 32 : 0.01, now + dur)
      kickGain.gain.setValueAtTime(0.28, now)
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + dur)
      kickOsc.connect(kickGain)
      kickGain.connect(masterGain)
      kickOsc.start(now)
      kickOsc.stop(now + dur)
    }

    if (station.snare[step] && noiseBufferRef.current) {
      const snareNoise = ctx.createBufferSource()
      snareNoise.buffer = noiseBufferRef.current
      const snareFilter = ctx.createBiquadFilter()
      snareFilter.type = 'bandpass'
      snareFilter.frequency.setValueAtTime(1200, now)
      const snareGain = ctx.createGain()
      snareGain.gain.setValueAtTime(0.15, now)
      snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)
      snareNoise.connect(snareFilter)
      snareFilter.connect(snareGain)
      snareGain.connect(masterGain)
      snareNoise.start(now)
      snareNoise.stop(now + 0.16)
    }

    if (station.hihat[step] && noiseBufferRef.current) {
      const hatNoise = ctx.createBufferSource()
      hatNoise.buffer = noiseBufferRef.current
      const hatFilter = ctx.createBiquadFilter()
      hatFilter.type = 'highpass'
      hatFilter.frequency.setValueAtTime(7500, now)
      const hatGain = ctx.createGain()
      hatGain.gain.setValueAtTime(step % 4 === 0 ? 0.07 : 0.035, now)
      hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05)
      hatNoise.connect(hatFilter)
      hatFilter.connect(hatGain)
      hatGain.connect(masterGain)
      hatNoise.start(now)
      hatNoise.stop(now + 0.05)
    }

    const bassFreq = station.bass[step]
    if (bassFreq > 0) {
      const bassOsc = ctx.createOscillator()
      const bassFilter = ctx.createBiquadFilter()
      const bassGain = ctx.createGain()
      bassOsc.type = station.bassWave
      bassOsc.frequency.setValueAtTime(bassFreq, now)
      bassFilter.type = 'lowpass'
      bassFilter.frequency.setValueAtTime(800, now)
      bassGain.gain.setValueAtTime(0.16, now)
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22)
      bassOsc.connect(bassFilter)
      bassFilter.connect(bassGain)
      bassGain.connect(masterGain)
      bassOsc.start(now)
      bassOsc.stop(now + 0.22)
    }

    const leadFreq = station.lead[step]
    if (leadFreq > 0) {
      const leadOsc = ctx.createOscillator()
      const leadFilter = ctx.createBiquadFilter()
      const leadGain = ctx.createGain()
      leadOsc.type = station.leadWave
      leadOsc.frequency.setValueAtTime(leadFreq, now)
      leadFilter.type = 'lowpass'
      leadFilter.frequency.setValueAtTime(station.cutoff, now)
      leadFilter.frequency.exponentialRampToValueAtTime(station.cutoff * 0.4, now + 0.24)
      leadGain.gain.setValueAtTime(0.11, now)
      leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26)
      leadOsc.connect(leadFilter)
      leadFilter.connect(leadGain)
      leadGain.connect(masterGain)
      leadOsc.start(now)
      leadOsc.stop(now + 0.26)
    }

    // Drive equalizer bars via direct GPU scaleY — zero React re-renders during playback
    const hasKick = Boolean(station.kick[step])
    const hasSnare = Boolean(station.snare[step])
    const hasLead = Boolean(station.lead[step])
    const scales = [
      hasKick ? 0.95 : 0.3,
      hasKick ? 0.85 : 0.4,
      bassFreq > 0 ? 0.9 : 0.35,
      bassFreq > 0 ? 0.8 : 0.45,
      hasSnare ? 0.85 : 0.3,
      hasLead ? 0.92 : 0.4,
      hasLead ? 0.88 : 0.35,
      hasSnare ? 0.75 : 0.4,
      0.6,
      0.7,
    ]
    for (let i = 0; i < EQ_BAR_COUNT; i++) {
      const bar = eqRefs.current[i]
      if (bar) bar.style.transform = `scaleY(${scales[i]})`
    }

    const stepDuration = (60 / station.tempo) * 1000 * 0.25
    timerRef.current = setTimeout(tickStep, stepDuration)
  }, [getAudioContext, isPlaying, station])

  useEffect(() => {
    if (isPlaying) {
      stepRef.current = 0
      tickStep()
    } else {
      if (timerRef.current) clearTimeout(timerRef.current)
      for (let i = 0; i < EQ_BAR_COUNT; i++) {
        const bar = eqRefs.current[i]
        if (bar) bar.style.transform = 'scaleY(0.15)'
      }
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [isPlaying, currentStationIdx, tickStep])

  const togglePlay = () => {
    soundFx.playClick()
    if (!isPlaying) playTuningStatic()
    setIsPlaying((prev) => !prev)
  }

  const nextStation = () => {
    soundFx.playClick()
    playTuningStatic()
    setCurrentStationIdx((prev) => (prev + 1) % STATIONS.length)
  }

  const prevStation = () => {
    soundFx.playClick()
    playTuningStatic()
    setCurrentStationIdx((prev) => (prev - 1 + STATIONS.length) % STATIONS.length)
  }

  const toggleMute = () => {
    soundFx.playClick()
    const newMute = !isMuted
    setIsMuted(newMute)
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = newMute ? 0 : volume
    }
  }

  return (
    <div className="fixed bottom-[74px] right-3 lg:bottom-6 lg:right-6 z-40 select-none">
      {minimized ? (
        <button
          type="button"
          onClick={() => {
            soundFx.playClick()
            setMinimized(false)
          }}
          aria-label="Open Vice City Radio Tuner"
          aria-expanded={false}
          className={`flex items-center gap-2 px-3 py-2 rounded-full bg-midnight-teal/95 border shadow-xl transition-[transform,border-color] duration-150 hover:scale-[1.03] active:scale-95 ${
            isPlaying
              ? 'border-neon-flamingo shadow-[0_0_20px_rgba(255,61,129,0.4)]'
              : 'border-deep-teal hover:border-palm-teal/50'
          }`}
        >
          <Radio className={`w-4 h-4 ${isPlaying ? 'text-neon-flamingo' : 'text-off-white/70'}`} aria-hidden="true" />
          <span className="text-xs font-mono font-bold text-off-white">
            {isPlaying ? station.name : 'VC Radio'}
          </span>
        </button>
      ) : (
        <div
          role="region"
          aria-label="Vice City Radio Tuner"
          className="w-[calc(100vw-1.5rem)] max-w-[20rem] sm:w-96 rounded-3xl bg-[#080E14]/98 border border-deep-teal shadow-2xl p-5 space-y-4 overscroll-contain"
        >
          <div className="flex items-center justify-between border-b border-deep-teal/60 pb-2">
            <div className="flex items-center gap-2">
              <Radio className={`w-4 h-4 ${isTuning ? 'text-sunset-orange' : 'text-neon-flamingo'}`} aria-hidden="true" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-off-white tabular-nums">
                LEONIDA AIRWAVES {station.freq}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMinimized(true)}
              aria-label="Minimize radio tuner"
              className="p-1 rounded-full text-off-white/50 hover:text-off-white hover:bg-white/10 transition-colors"
            >
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-2xl bg-black/85 border border-deep-teal/90 p-4 space-y-2.5 relative overflow-hidden">
            {isTuning && (
              <div className="absolute inset-0 bg-black/85 flex items-center justify-center z-10">
                <span className="text-xs font-mono uppercase text-sunset-orange tracking-widest">
                  SEARCHING FREQUENCY…
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-[10px] font-mono">
              <span className="text-palm-teal uppercase font-bold tracking-wider tabular-nums">{station.freq}</span>
              <span className="text-sunset-orange uppercase tracking-wider bg-sunset-orange/10 px-2 py-0.5 rounded border border-sunset-orange/20">
                LIVE STEREO
              </span>
            </div>

            <div className="text-center py-1 min-w-0">
              <h4 className="text-2xl font-display uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-flamingo via-sunset-orange to-palm-teal">
                {station.name}
              </h4>
              <p className="text-[11px] font-mono text-off-white/60 truncate mt-0.5">
                {station.genre}
              </p>
              <div className="mt-1 flex items-center justify-center gap-1.5 text-[10px] font-mono text-neon-flamingo/90 bg-neon-flamingo/10 py-1 px-2.5 rounded-full mx-auto max-w-[95%] min-w-0">
                <Music className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{station.nowPlaying}</span>
              </div>
            </div>

            <div className="flex items-end justify-center gap-1.5 h-6 pt-1" aria-hidden="true">
              {Array.from({ length: EQ_BAR_COUNT }).map((_, i) => (
                <span
                  key={i}
                  ref={(el) => {
                    eqRefs.current[i] = el
                  }}
                  className="w-1.5 h-full origin-bottom rounded-t-sm bg-gradient-to-t from-palm-teal via-sunset-orange to-neon-flamingo transition-transform duration-100 will-change-transform"
                  style={{ transform: 'scaleY(0.15)' }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={prevStation}
              aria-label="Previous radio station"
              className="px-3 py-2 rounded-xl bg-deep-teal/70 hover:bg-deep-teal text-off-white text-xs font-mono font-bold tracking-wider transition-colors hover:text-palm-teal border border-deep-teal"
            >
              ◀ PREV
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause radio' : 'Play radio'}
              aria-pressed={isPlaying}
              className="w-14 h-14 rounded-full bg-gradient-to-r from-neon-flamingo to-sunset-orange text-white flex items-center justify-center shadow-[0_0_20px_rgba(255,61,129,0.35)] hover:scale-105 active:scale-95 transition-transform"
            >
              {isPlaying ? <Pause className="w-6 h-6 fill-current" aria-hidden="true" /> : <Play className="w-6 h-6 fill-current ml-0.5" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={nextStation}
              aria-label="Next radio station"
              className="px-3 py-2 rounded-xl bg-deep-teal/70 hover:bg-deep-teal text-off-white text-xs font-mono font-bold tracking-wider transition-colors hover:text-palm-teal border border-deep-teal"
            >
              NEXT ▶
            </button>
          </div>

          <div className="grid grid-cols-5 gap-1 pt-1">
            {STATIONS.map((stn, idx) => (
              <button
                key={stn.id}
                type="button"
                onClick={() => {
                  soundFx.playClick()
                  playTuningStatic()
                  setCurrentStationIdx(idx)
                  if (!isPlaying) setIsPlaying(true)
                }}
                aria-pressed={currentStationIdx === idx}
                className={`text-[9px] font-mono py-1.5 rounded border transition-colors text-center truncate ${
                  currentStationIdx === idx
                    ? 'border-neon-flamingo bg-neon-flamingo/20 text-white font-bold'
                    : 'border-deep-teal/70 text-off-white/60 hover:text-off-white hover:border-palm-teal/40'
                }`}
                title={stn.name}
              >
                {stn.name.split(' ')[0]}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-off-white/60 pt-2 border-t border-deep-teal/40">
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={isMuted}
              className="flex items-center gap-1.5 hover:text-off-white transition-colors text-[11px] font-mono"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" /> : <Volume2 className="w-3.5 h-3.5 text-palm-teal" aria-hidden="true" />}
              <span>{isMuted ? 'Muted' : 'Volume Active'}</span>
            </button>
            <span className="text-[10px] font-mono text-off-white/40">DJ: {station.dj}</span>
          </div>
        </div>
      )}
    </div>
  )
}
