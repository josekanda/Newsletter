import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export interface ArticleScoreResult {
  relevance_score: number
  freshness_score: number
  quality_score: number
  final_score: number
  reasoning: string
}

export async function scoreArticle(
  title: string,
  content: string,
  publishedAt: string | null
): Promise<ArticleScoreResult> {
  const daysSincePublish = publishedAt
    ? Math.floor((Date.now() - new Date(publishedAt).getTime()) / 86400000)
    : null

  const prompt = `Tu es un expert en curation de contenu B2B. Évalue cet article selon 3 critères, chacun noté de 0 à 100.

Article :
- Titre : ${title}
- Date : ${publishedAt ?? 'inconnue'}${daysSincePublish !== null ? ` (il y a ${daysSincePublish} jours)` : ''}
- Contenu (extrait) : ${content.slice(0, 2000)}

Critères :
1. relevance_score : Pertinence pour une audience B2B professionnelle (0=hors sujet, 100=très pertinent)
2. freshness_score : Fraîcheur de l'information (100=moins de 7 jours, 0=plus de 90 jours ou date inconnue)
3. quality_score : Qualité rédactionnelle et profondeur (0=superficiel, 100=expert approfondi)
4. final_score : Note globale (moyenne pondérée : 40% relevance + 30% freshness + 30% quality)
5. reasoning : 2 phrases expliquant la note principale

Réponds UNIQUEMENT avec un JSON valide, sans markdown :
{"relevance_score":0,"freshness_score":0,"quality_score":0,"final_score":0,"reasoning":"..."}`

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    messages: [{ role: 'user', content: prompt }],
  })

  const raw = response.content[0].type === 'text' ? response.content[0].text : '{}'
  const text = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim()
  return JSON.parse(text) as ArticleScoreResult
}

export interface NewsletterContent {
  subject: string
  preheader: string
  html_body: string
  text_body: string
}

export async function generateNewsletter(
  articles: Array<{ title: string; url: string; summary: string | null; raw_content: string | null }>,
  brandVoice: { tone: string; audience: string; language: string }
): Promise<NewsletterContent> {
  const articlesText = articles
    .map((a, i) => `${i + 1}. ${a.title}\nURL: ${a.url}\n${a.summary ?? a.raw_content?.slice(0, 500) ?? ''}`)
    .join('\n\n')

  const prompt = `Tu es un rédacteur expert en newsletters B2B. Génère une newsletter professionnelle à partir de ces articles.

Ton : ${brandVoice.tone}
Audience : ${brandVoice.audience}
Langue : ${brandVoice.language}

Articles sélectionnés :
${articlesText}

Génère une newsletter avec :
- Un sujet d'email accrocheur (max 60 caractères)
- Un preheader (max 100 caractères)
- Un corps HTML complet (compatible email : tableaux, pas de CSS externe, couleurs inline)
- Une version texte plain

Règles :
- Ne pas inventer d'informations non présentes dans les articles
- Rester fidèle aux sources
- Inclure les URLs des articles

Réponds UNIQUEMENT avec un JSON valide, sans markdown :
{"subject":"...","preheader":"...","html_body":"<html>...</html>","text_body":"..."}`

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 4000,
    messages: [{ role: 'user', content: prompt }],
  })

  const raw = response.content[0].type === 'text' ? response.content[0].text : '{}'
  const text = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim()
  return JSON.parse(text) as NewsletterContent
}
