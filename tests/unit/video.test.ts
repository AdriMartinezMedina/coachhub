import { describe, expect, it } from 'vitest'
import { youtubeEmbedUrl } from '../../app/utils/video'

describe('youtubeEmbedUrl', () => {
  it('solo acepta ids de 11 caracteres', () => {
    expect(youtubeEmbedUrl('dQw4w9WgXcQ')).toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ')
    expect(youtubeEmbedUrl('javascript:alert(1)')).toBeNull()
    expect(youtubeEmbedUrl('')).toBeNull()
  })
})
