import Hero from '../components/landing/Hero'
import CelebrityMatch from '../components/landing/Bachelor'
import Testimonials from '../components/landing/Testimonials'
import HowItWorks from '../components/landing/HowItWorks'
import Pricing from '../components/landing/Pricing'
import FAQ from '../components/landing/FAQ'
import CTABanner from '../components/landing/CTABanner'
import Footer from '../components/layout/Footer'
import Header from '../components/layout/Header'

export default function LandingPage() {
  return (
    <div className="aura-page">
      <Header />
      <main>
        <Hero />
        <CelebrityMatch />
        <Testimonials />
        <HowItWorks />
        <Pricing />
        <FAQ />
        <CTABanner />
      </main>
      <Footer />
    </div>
  )
}
