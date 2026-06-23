'use client'

import { PoemAnimation } from '@/components/landing/PoemAnimation'

const headlines = [
  { year: '2021', title: "La vaccination mondiale débute : une course contre la montre pour l'humanité" },
  { year: '2021', title: "Les Talibans reprennent Kaboul — l'Occident sous le choc après 20 ans de guerre" },
  { year: '2022', title: "La Russie envahit l'Ukraine : le retour de la guerre en Europe" },
  { year: '2022', title: "Elizabeth II s'éteint après 70 ans de règne — une ère prend fin" },
  { year: '2022', title: "Réchauffement : le seuil de +1,5°C franchi pour la première fois" },
  { year: '2023', title: "ChatGPT atteint 100 millions d'utilisateurs en 2 mois — l'IA change tout" },
  { year: '2023', title: "Gaza : la crise humanitaire la plus grave du XXIe siècle" },
  { year: '2024', title: "Trump de retour à la Maison-Blanche : l'Amérique se divise" },
  { year: '2025', title: "L'IA générative transforme 40 % des emplois de bureau selon l'OCDE" },
  { year: '2026', title: "Le règlement européen sur l'IA entre en vigueur — une première mondiale" },
]

function buildHeadlineHTML(): string {
  const items = headlines
    .map(
      h => `<div class="hero-hl-item">
        <div class="hero-hl-year">${h.year}</div>
        <div class="hero-hl-title">${h.title}</div>
      </div>`
    )
    .join('')
  // Duplicate for seamless infinite scroll
  return `<div class="hero-headlines">${items}${items}</div>`
}

export function LandingHero() {
  return <PoemAnimation poemHTML={buildHeadlineHTML()} />
}
