import { SEARCH_ENGINES, type SearchEngine } from '../../store/useBrowserStore'

export const isWebUrl = (url: string) => /^https?:\/\//i.test(url)

export function toUrl(input: string, engine: SearchEngine): string {
  const text = input.trim()
  if (isWebUrl(text)) return text
  if (/^[^\s/]+\.[a-z]{2,}(:\d+)?([/?#]\S*)?$/i.test(text)) return `https://${text}`
  return SEARCH_ENGINES[engine].url + encodeURIComponent(text)
}

export const hostOf = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').split(/[/?#]/)[0]
