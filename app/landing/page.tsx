import Link from 'next/link'
import { LandingHero } from './LandingHero'

export default function LandingPage() {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      <LandingHero />

      <div className="hero-overlay">
        <h1>La veille IA.<br />La newsletter, automatisée.</h1>
        <p>
          Vos sources, scorées et résumées par l&apos;IA chaque semaine.
          Une newsletter professionnelle, sans rédacteur.
        </p>
        <Link href="/auth/login" className="hero-overlay-btn">
          Accéder au dashboard →
        </Link>
      </div>

      <div className="hero-ticker">
        <span>AI Newsletter</span>
        <span>·</span>
        <span>Powered by Anthropic</span>
        <span>·</span>
        <span>Brevo</span>
        <span>·</span>
        <span>Supabase</span>
      </div>
    </div>
  )
}
