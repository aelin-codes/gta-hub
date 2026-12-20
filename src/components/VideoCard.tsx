'use client'

import { useState, useEffect } from 'react'
import { Heart, Play, ExternalLink, Clock } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useParams } from 'next/navigation'
import { formatExactDate, formatRelativeDate } from '@/utils/date'
import AgeBypassPlayer from '@/components/AgeBypassPlayer'

interface Timestamp {
  label: string
  seconds: number
}

export interface Video {
  id: string
  platform: 'youtube' | 'twitch'
  external_id: string
  title: string
  description: string
  channel_name: string
  channel_url: string
  thumbnail_url: string
  published_at: string
  video_timestamps?: Timestamp[]
}

interface VideoCardProps {
  video: Video
  isFavorited: boolean
  isPremium: boolean
  isFollowingCreator?: boolean
  onToggleFollowCreator?: () => void
  onToggleFavorite: () => void
  onOpenVideo: (seconds?: number) => void
  priority?: boolean
  activePlayId?: string | null
  activeTimestamp?: number
}

const decodeHtml = (text: string) =>
  text
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')

export default function VideoCard({
  video,
  isFavorited,
  isPremium,
  isFollowingCreator = false,
  onToggleFollowCreator,
  onToggleFavorite,
  onOpenVideo,
  priority = false,
  activePlayId = null,
  activeTimestamp: activeTimestampProp
}: VideoCardProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [activeTimestamp, setActiveTimestamp] = useState<number | null>(null)
  const [isNew, setIsNew] = useState(false)

  const params = useParams()
  const locale = (params?.locale as string) || 'en'

  useEffect(() => {
    if (activePlayId === video.id) {
      setIsPlaying(true)
      if (activeTimestampProp !== undefined) {
        setActiveTimestamp(activeTimestampProp)
      }
    }
  }, [activePlayId, video.id, activeTimestampProp])

  useEffect(() => {
    if (video.published_at) {
      setIsNew(Date.now() - new Date(video.published_at).getTime() < 72 * 3600000)
    }
  }, [video.published_at])

  const handlePlayClick = (seconds?: number) => {
    if (isPremium) {
      setIsPlaying(true)
      if (seconds !== undefined) {
        setActiveTimestamp(seconds)
      }
    } else {
      onOpenVideo(seconds)
    }
  }

  const exactUploadDate = formatExactDate(video.published_at)
  const relativeUploadDate = formatRelativeDate(video.published_at)
  const cleanTitle = decodeHtml(video.title)
  const cleanChannel = decodeHtml(video.channel_name)

  return (
    <article className="performance-card relative flex flex-col h-full bg-[#0c1421] rounded-xl overflow-hidden border border-white/10 hover:border-palm-teal/80 shadow-md hover:-translate-y-1 transition-[transform,border-color] duration-200 ease-out group">
      {/* 1. Thumbnail / Embedded Player */}
      <div className="relative aspect-video w-full bg-black overflow-hidden flex items-center justify-center shrink-0">
        {isPlaying ? (
          <AgeBypassPlayer
            videoId={video.external_id}
            title={cleanTitle}
            timestamp={activeTimestamp || 0}
            platform={video.platform}
            autoplay={true}
          />
        ) : (
          <>
            <Image
              src={video.thumbnail_url || 'https://img.youtube.com/vi/mock/maxresdefault.jpg'}
              alt={cleanTitle}
              width={480}
              height={270}
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
              loading={priority ? undefined : 'lazy'}
            />
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition-colors duration-200 pointer-events-none" />

            <button
              type="button"
              onClick={() => handlePlayClick()}
              aria-label={`Play ${cleanTitle}`}
              className="relative z-10 p-3 bg-neon-flamingo hover:bg-sunset-orange text-white rounded-full transition-[transform,background-color] duration-150 hover:scale-105 active:scale-95 shadow-lg focus-visible:ring-2 focus-visible:ring-palm-teal focus-visible:ring-offset-2 focus-visible:ring-offset-deep-teal"
            >
              <Play className="w-5 h-5 fill-current translate-x-0.5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Platform & Recency Pill */}
        <div className="absolute top-2 left-2 z-10 flex items-center gap-1.5 pointer-events-none">
          <span
            className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider shadow ${
              video.platform === 'twitch'
                ? 'bg-purple-950/95 text-purple-300 border border-purple-500/50'
                : 'bg-red-950/95 text-red-300 border border-red-500/50'
            }`}
          >
            {video.platform === 'twitch' ? 'Twitch' : 'YouTube'}
          </span>
          {isNew && (
            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider bg-neon-flamingo text-white border border-white/40">
              NEW
            </span>
          )}
        </div>

        {/* Favorite heart toggle */}
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={isFavorited ? `Remove ${cleanTitle} from favorites` : `Add ${cleanTitle} to favorites`}
          aria-pressed={isFavorited}
          className="absolute top-2 right-2 z-10 p-1.5 bg-midnight-teal/90 hover:bg-midnight-teal text-white rounded-full transition-[transform,background-color] duration-150 hover:scale-105 active:scale-95 border border-deep-teal/60"
        >
          <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'text-neon-flamingo fill-current' : 'text-off-white/85'}`} aria-hidden="true" />
        </button>
      </div>

      {/* 2. Card Content — stable height, zero max-height reflow on hover */}
      <div className="p-2.5 sm:p-3 flex-grow flex flex-col justify-between gap-2 min-w-0">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-1 text-[10px] font-mono uppercase tracking-wider text-palm-teal min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <a
                href={video.channel_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline flex items-center gap-1 hover:text-sunset-orange truncate min-w-0"
              >
                <span className="truncate">{cleanChannel}</span>
                <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
              </a>
              {onToggleFollowCreator && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    onToggleFollowCreator()
                  }}
                  aria-label={isFollowingCreator ? `Unfollow ${cleanChannel}` : `Follow ${cleanChannel}`}
                  aria-pressed={isFollowingCreator}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono tracking-wider transition-colors shrink-0 ${
                    isFollowingCreator
                      ? 'bg-palm-teal/20 text-palm-teal border border-palm-teal/40 font-bold'
                      : 'bg-deep-teal/80 hover:bg-palm-teal/20 text-off-white/75 hover:text-palm-teal border border-deep-teal'
                  }`}
                >
                  {isFollowingCreator ? '✓' : '+'}
                </button>
              )}
            </div>
            <span title={exactUploadDate} className="shrink-0 text-off-white/60 flex items-center gap-1 text-[10px] tabular-nums">
              <Clock className="w-2.5 h-2.5 text-sunset-orange/80" aria-hidden="true" />
              <span>{relativeUploadDate}</span>
            </span>
          </div>

          <h3 className="text-xs sm:text-sm font-bold text-off-white leading-snug line-clamp-2 group-hover:text-sunset-orange transition-colors duration-150">
            <Link href={`/${locale}/library/${video.id}`}>
              {cleanTitle}
            </Link>
          </h3>
        </div>

        {/* Always-accessible timestamps & quick link (works on touch devices too, zero hover reflow) */}
        <div className="space-y-1.5 pt-1.5 border-t border-deep-teal/70">
          {video.video_timestamps && video.video_timestamps.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {video.video_timestamps.slice(0, 2).map((ts, idx) => (
                <button
                  key={`${ts.label}-${idx}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    handlePlayClick(ts.seconds)
                  }}
                  className="flex items-center gap-1 px-1.5 py-0.5 text-[9px] bg-midnight-teal hover:bg-palm-teal/20 text-off-white/85 hover:text-palm-teal rounded border border-deep-teal hover:border-palm-teal/40 transition-colors duration-150 min-w-0"
                >
                  <span className="truncate max-w-[82px]">{ts.label}</span>
                  <span className="font-mono opacity-60 tabular-nums shrink-0">
                    {Math.floor(ts.seconds / 60)}:{(ts.seconds % 60).toString().padStart(2, '0')}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between text-[10px] font-mono">
            <Link
              href={`/${locale}/library/${video.id}`}
              className="text-sunset-orange hover:text-neon-flamingo flex items-center gap-1 font-bold transition-colors"
            >
              <span>Full Intel</span>
              <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
            </Link>
            <span className="text-off-white/40 truncate ml-2">{exactUploadDate}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
