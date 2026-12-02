import { useEffect } from 'react'
import { LandingNav } from './LandingNav'
import { Hero } from './Hero'
import { ProductPreview } from './ProductPreview'
import { FeatureGrid } from './FeatureGrid'
import { AnalyticsBand } from './AnalyticsBand'
import { HowItWorks } from './HowItWorks'
import { FinalCta } from './FinalCta'
import { LandingFooter } from './LandingFooter'

export function LandingPage() {
  useEffect(() => {
    document.title = 'EDGELOG — A trading journal built on R-multiples'
  }, [])

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-ink-950">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-acid focus:px-4 focus:py-2 focus:text-[12px] focus:font-semibold focus:text-ink-950"
      >
        Skip to content
      </a>

      <LandingNav />

      <main id="main">
        <Hero />
        <ProductPreview />
        <FeatureGrid />
        <AnalyticsBand />
        <HowItWorks />
        <FinalCta />
      </main>

      <LandingFooter />
    </div>
  )
}
