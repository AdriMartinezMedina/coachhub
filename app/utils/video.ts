const YOUTUBE_ID = /^[\w-]{11}$/

/** Embed sin cookies de terceros hasta que el usuario pulsa reproducir. */
export function youtubeEmbedUrl(id: string): string | null {
  return YOUTUBE_ID.test(id)
    ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`
    : null
}
