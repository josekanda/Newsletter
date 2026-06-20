export interface ApifyArticle {
  title: string
  url: string
  author: string | null
  published_at: string | null
  content: string | null
  image_url: string | null
}

export async function scrapeUrl(url: string): Promise<ApifyArticle[]> {
  const token = process.env.APIFY_API_TOKEN
  if (!token) throw new Error('APIFY_API_TOKEN non configuré')

  const actorId = 'apify~website-content-crawler'
  const runUrl = `https://api.apify.com/v2/acts/${actorId}/run-sync-get-dataset-items?token=${token}`

  const response = await fetch(runUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      startUrls: [{ url }],
      maxCrawlPages: 10,
      crawlerType: 'playwright:firefox',
    }),
    signal: AbortSignal.timeout(120_000),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Apify error ${response.status}: ${text}`)
  }

  const items = await response.json() as Record<string, unknown>[]

  return items
    .filter(item => item.url && item.text)
    .map(item => ({
      title: String(item.title ?? item.url ?? ''),
      url: String(item.url),
      author: item.author ? String(item.author) : null,
      published_at: item.publishedAt ? String(item.publishedAt) : null,
      content: item.text ? String(item.text).slice(0, 10000) : null,
      image_url: item.screenshotUrl ? String(item.screenshotUrl) : null,
    }))
}
