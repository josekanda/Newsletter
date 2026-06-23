export interface Source {
  id: string
  label: string
  url: string
  category: string | null
  tags: string[]
  active: boolean
  scrape_frequency: string
  last_scraped_at: string | null
  created_at: string
}

export interface Article {
  id: string
  source_id: string | null
  title: string
  url: string
  author: string | null
  published_at: string | null
  raw_content: string | null
  summary: string | null
  image_url: string | null
  status: 'pending' | 'scored' | 'needs_review' | 'error'
  created_at: string
}

export interface ArticleScore {
  id: string
  article_id: string
  relevance_score: number
  freshness_score: number
  quality_score: number
  final_score: number
  reasoning: string
  model: string
  scored_at: string
}

export interface ArticleWithScore extends Article {
  article_scores: ArticleScore | null
  sources: Pick<Source, 'label' | 'url'> | null
}

export interface Newsletter {
  id: string
  title: string
  subject: string | null
  preheader: string | null
  html_body: string | null
  text_body: string | null
  status: 'draft' | 'ready' | 'sent' | 'error'
  scheduled_at: string | null
  sent_at: string | null
  created_by: string | null
  created_at: string
}

export interface Contact {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  tags: string[]
  consent_status: 'pending' | 'granted' | 'revoked'
  brevo_contact_id: number | null
  created_at: string
}

export interface Tag {
  id: string
  name: string
  color: string
  created_at: string
}

export interface EmailLog {
  id: string
  newsletter_id: string | null
  brevo_message_id: string | null
  recipient_count: number
  delivered: number
  opened: number
  clicked: number
  bounced: number
  error_message: string | null
  created_at: string
}

export interface AutomationSettings {
  id: string
  active: boolean
  min_score: number
  frequency: string
  send_time: string | null
  target_list_id: string | null
  source_filters: string[]
  updated_at: string
}

export interface DashboardKpis {
  total_articles: number
  scored_articles: number
  avg_score: number
  total_newsletters: number
  sent_newsletters: number
  total_contacts: number
  recent_errors: number
  score_distribution?: { name: string; value: number; fill: string }[]
  articles_by_source?: { name: string; articles: number }[]
  articles_trend?: { date: string; articles: number }[]
}
