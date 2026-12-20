// Native compositor scrolling is active via CSS scroll-behavior: smooth in globals.css.
// Kept as a no-op export so existing imports remain safe without running an idle rAF loop.
export default function SmoothScroll() {
  return null
}
